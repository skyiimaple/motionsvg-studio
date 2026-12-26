#!/usr/bin/python3
"""Install a verified MotionSVG Studio release from stdin, run it in Docker, and roll back on failure."""
import datetime
import fcntl
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time

ROOTS = {'output', 'REVISION', 'MANIFEST.json'}
HOST = 'svg.vorkweb.cn'
IMAGE_NAME = 'motionsvg-studio'
KEEP_RELEASES = 5
MAX_BYTES = 200_000_000
MAX_ENTRIES = 20000


def validate_member(member):
    path = PurePosixPath(member.name)
    if path.is_absolute() or '..' in path.parts or not path.parts or path.parts[0] not in ROOTS:
        raise ValueError('Invalid archive path: ' + member.name)
    # The process only needs regular files. Links and devices are refused.
    if not (member.isfile() or member.isdir()):
        raise ValueError('Unsupported archive entry: ' + member.name)
    member.mode = 0o755 if member.isdir() else 0o644
    member.uid = member.gid = 0
    member.uname = member.gname = 'root'


def validate_destination(root, member):
    if not (root / member.name).resolve().is_relative_to(root.resolve()):
        raise ValueError('Archive escapes release')


def extract(stream, release):
    total = 0
    seen = set()
    with tarfile.open(fileobj=stream, mode='r|gz') as archive:
        for member in archive:
            validate_member(member)
            if member.name in seen:
                raise ValueError('Duplicate archive entry')
            seen.add(member.name)
            total += member.size
            if total > MAX_BYTES or len(seen) > MAX_ENTRIES:
                raise ValueError('Archive too large')
            validate_destination(release, member)
            kwargs = {'set_attrs': True}
            if sys.version_info >= (3, 12):
                kwargs['filter'] = 'data'
            archive.extract(member, release, **kwargs)


def verify_files(root, sha):
    if (root / 'REVISION').read_text().strip() != sha:
        raise ValueError('Commit does not match release')
    manifest = json.loads((root / 'MANIFEST.json').read_text())['files']
    actual = {str(p.relative_to(root)) for p in root.rglob('*') if p.is_file() and p != root / 'MANIFEST.json'}
    if actual != set(manifest):
        raise ValueError('Manifest file list mismatch')
    for name, digest in manifest.items():
        if hashlib.sha256((root / name).read_bytes()).hexdigest() != digest:
            raise ValueError('Checksum mismatch: ' + name)
    if not (root / 'output/server/index.mjs').is_file():
        raise ValueError('Missing server entry')
    if (root / 'output/public/revision.txt').read_text().strip() != sha:
        raise ValueError('Release revision is missing')


def verify_running(release):
    """Nginx must proxy this release's revision file over HTTPS."""
    expected = (release / 'REVISION').read_text().strip()
    deadline = time.monotonic() + 30
    detail = 'no response'
    while time.monotonic() < deadline:
        result = subprocess.run(
            ['curl', '-fsS', '--max-time', '5', '--resolve', HOST + ':443:127.0.0.1', 'https://' + HOST + '/revision.txt'],
            capture_output=True,
        )
        if result.returncode == 0 and result.stdout.decode().strip() == expected:
            return
        detail = result.stderr.decode(errors='replace').strip() or result.stdout.decode(errors='replace').strip()
        time.sleep(1)
    raise RuntimeError('Website does not serve the new release: ' + detail)


def image_ref(sha):
    return f'{IMAGE_NAME}:{sha}'


def image_exists(sha):
    result = subprocess.run(
        ['docker', 'image', 'inspect', image_ref(sha)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return result.returncode == 0


def build_image(root, release, sha):
    dockerfile = root / 'Dockerfile'
    if not dockerfile.is_file():
        raise FileNotFoundError('Missing server Dockerfile: ' + str(dockerfile))
    subprocess.run(
        ['docker', 'build', '-f', str(dockerfile), '-t', image_ref(sha), str(release)],
        check=True,
    )


def remove_image(sha):
    subprocess.run(
        ['docker', 'image', 'rm', '-f', image_ref(sha)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def ensure_app_env(root):
    app_env = root / 'app.env'
    if not app_env.exists():
        fd = os.open(app_env, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        os.close(fd)


def write_compose_env(root, sha):
    temporary = root / '.env.next'
    temporary.write_text(f'IMAGE_TAG={sha}\n')
    temporary.chmod(0o600)
    temporary.replace(root / '.env')


def start_container(root, release):
    sha = (release / 'REVISION').read_text().strip()
    ensure_app_env(root)
    if not image_exists(sha):
        build_image(root, release, sha)
    write_compose_env(root, sha)
    env = os.environ.copy()
    env['IMAGE_TAG'] = sha
    subprocess.run(
        [
            'docker',
            'compose',
            '-f',
            str(root / 'compose.yaml'),
            '--env-file',
            str(root / '.env'),
            'up',
            '-d',
            '--no-build',
            '--force-recreate',
        ],
        check=True,
        env=env,
    )


def stop_container(root):
    (root / '.env').unlink(missing_ok=True)
    subprocess.run(
        ['docker', 'compose', '-f', str(root / 'compose.yaml'), 'down'],
        check=True,
    )


def switch(root, target):
    temporary = root / 'current.next'
    temporary.unlink(missing_ok=True)
    temporary.symlink_to(target)
    temporary.replace(root / 'current')


def read_revision(release):
    revision_file = release / 'REVISION'
    if not revision_file.is_file():
        return None
    sha = revision_file.read_text().strip()
    return sha if re.fullmatch('[a-f0-9]{40}', sha) else None


def prune_old_releases(root, keep=KEEP_RELEASES, remove_img=remove_image):
    releases_dir = root / 'releases'
    if not releases_dir.is_dir():
        return
    protected = set()
    current = root / 'current'
    if current.is_symlink():
        active = current.resolve(strict=False)
        protected.add(active)
        prev_file = active / 'PREVIOUS'
        if prev_file.is_file():
            protected.add(Path(prev_file.read_text().strip()).resolve(strict=False))

    candidates = [p.resolve(strict=False) for p in releases_dir.iterdir() if p.is_dir()]
    candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)

    kept = []
    for path in candidates:
        if path in protected or len(kept) < keep:
            kept.append(path)

    kept_set = set(kept)
    kept_shas = {sha for path in kept_set if (sha := read_revision(path))}

    for path in candidates:
        if path in kept_set:
            continue
        old_sha = read_revision(path)
        shutil.rmtree(path, ignore_errors=True)
        if old_sha and old_sha not in kept_shas:
            remove_img(old_sha)


def publish(root, release, check, activate, deactivate):
    current = root / 'current'
    previous = current.resolve(strict=True) if current.is_symlink() else None
    if previous:
        (release / 'PREVIOUS').write_text(str(previous) + '\n')
    switch(root, release)
    try:
        activate(release)
        check(release)
    except BaseException:
        if previous:
            switch(root, previous)
            try:
                activate(previous)
            except BaseException:
                print('Rollback restart failed', file=sys.stderr)
            print('Deployment failed; previous release restored', file=sys.stderr)
        else:
            current.unlink(missing_ok=True)
            try:
                deactivate()
            except BaseException:
                print('Failed to stop the new service', file=sys.stderr)
            print('First deployment failed; nothing is published', file=sys.stderr)
        raise


def main():
    if len(sys.argv) != 2 or not re.fullmatch('[a-f0-9]{40}', sys.argv[1]):
        raise ValueError('Expected a full commit SHA')
    sha = sys.argv[1]
    root = Path('/srv/motionsvg-studio')
    with open('/run/lock/motionsvg-studio-deploy.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        release = Path(tempfile.mkdtemp(prefix=sha[:12] + '-', dir=root / 'releases'))
        image_built = False
        try:
            extract(sys.stdin.buffer, release)
            verify_files(release, sha)
            release.chmod(0o755)
            build_image(root, release, sha)
            image_built = True
            publish(
                root,
                release,
                verify_running,
                lambda target: start_container(root, target),
                lambda: stop_container(root),
            )
        except BaseException:
            if image_built:
                remove_image(sha)
            shutil.rmtree(release, ignore_errors=True)
            raise
        (release / 'DEPLOYED_AT').write_text(datetime.datetime.now(datetime.timezone.utc).isoformat() + '\n')
        prune_old_releases(root)
        print('Deployed ' + sha + ' to ' + str(release) + ' (image ' + image_ref(sha) + ')')


if __name__ == '__main__':
    main()
