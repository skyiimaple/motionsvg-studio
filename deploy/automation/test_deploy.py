import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest import mock

spec = importlib.util.spec_from_file_location('release', Path(__file__).with_name('deploy-release.py'))
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)

SHA = 'a' * 40


def write_release(root, files, sha=SHA):
    """Lay out a release the way package-release.sh does."""
    for name, content in {**files, 'output/public/revision.txt': (sha + '\n').encode()}.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)
    (root / 'REVISION').write_text(sha + '\n')
    digests = {
        str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
        for p in root.rglob('*')
        if p.is_file()
    }
    (root / 'MANIFEST.json').write_text(json.dumps({'files': digests}) + '\n')


def archive_of(root):
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode='w:gz') as archive:
        for name in ('output', 'REVISION', 'MANIFEST.json'):
            archive.add(root / name, arcname=name)
    stream.seek(0)
    return stream


class DeploymentTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()

    def test_rejects_archive_traversal_and_unknown_roots(self):
        for name in ['../output', '/etc/passwd', 'output/../../nginx.conf', 'nginx.conf']:
            with self.assertRaises(ValueError):
                release.validate_member(tarfile.TarInfo(name))

    def test_rejects_links_and_devices(self):
        for kind in (tarfile.SYMTYPE, tarfile.LNKTYPE, tarfile.CHRTYPE, tarfile.FIFOTYPE):
            member = tarfile.TarInfo('output/entry')
            member.type = kind
            member.linkname = 'index.mjs'
            with self.assertRaises(ValueError):
                release.validate_member(member)

    def test_normalizes_archive_permissions(self):
        directory = tarfile.TarInfo('output')
        directory.type = tarfile.DIRTYPE
        directory.mode = 0o700
        release.validate_member(directory)
        self.assertEqual(directory.mode, 0o755)
        file = tarfile.TarInfo('output/server/index.mjs')
        file.mode = 0o777
        release.validate_member(file)
        self.assertEqual(file.mode, 0o644)

    def test_packaged_archive_extracts_and_verifies(self):
        source = self.root / 'source'
        write_release(source, {'output/server/index.mjs': b'entry'})
        target = self.root / 'target'
        target.mkdir()
        release.extract(archive_of(source), target)
        release.verify_files(target, SHA)
        self.assertEqual((target / 'output/server/index.mjs').read_bytes(), b'entry')

    def test_rejects_tampered_extra_and_mismatched_releases(self):
        files = {'output/server/index.mjs': b'entry'}
        tampered = self.root / 'tampered'
        write_release(tampered, files)
        (tampered / 'output/server/index.mjs').write_bytes(b'changed')
        extra = self.root / 'extra'
        write_release(extra, files)
        (extra / 'output/unlisted.txt').write_bytes(b'unlisted')
        incomplete = self.root / 'incomplete'
        write_release(incomplete, {'output/public/app.js': b'js'})
        (incomplete / 'output/server').mkdir(parents=True, exist_ok=True)
        for root in (tampered, extra, incomplete):
            with self.assertRaises(ValueError):
                release.verify_files(root, SHA)
        with self.assertRaises(ValueError):
            release.verify_files(tampered, 'b' * 40)

    def test_failed_health_check_restarts_the_previous_release(self):
        old = self.root / 'old'
        new = self.root / 'new'
        write_release(old, {'output/server/index.mjs': b'old'})
        write_release(new, {'output/server/index.mjs': b'new'})
        (self.root / 'current').symlink_to(old)
        activated = []

        def activate(target):
            activated.append((target.resolve(), (self.root / 'current').resolve()))

        def check(_release):
            raise RuntimeError('unhealthy')

        with self.assertRaises(RuntimeError):
            release.publish(self.root, new, check, activate, lambda: None)
        self.assertEqual((self.root / 'current').resolve(), old)
        self.assertEqual(activated, [(new, new), (old, old)])

    def test_failed_first_release_publishes_nothing(self):
        new = self.root / 'new'
        write_release(new, {'output/server/index.mjs': b'new'})
        stopped = []

        def check(_release):
            raise RuntimeError('unhealthy')

        with self.assertRaises(RuntimeError):
            release.publish(self.root, new, check, lambda _target: None, lambda: stopped.append('stop'))
        self.assertFalse((self.root / 'current').exists())
        self.assertEqual(stopped, ['stop'])

    def test_successful_release_switches_and_records_previous(self):
        first = self.root / 'first'
        second = self.root / 'second'
        write_release(first, {'output/server/index.mjs': b'one'})
        write_release(second, {'output/server/index.mjs': b'two'})
        checked = []
        for target in (first, second):
            release.publish(self.root, target, checked.append, lambda _target: None, lambda: None)
        self.assertEqual(checked, [first, second])
        self.assertEqual((self.root / 'current').resolve(), second)
        self.assertEqual((second / 'PREVIOUS').read_text().strip(), str(first))

    def test_start_container_builds_missing_image_and_writes_env(self):
        target = self.root / 'release'
        write_release(target, {'output/server/index.mjs': b'entry'}, sha=SHA)
        (self.root / 'Dockerfile').write_text('FROM node:26-alpine\n')
        (self.root / 'compose.yaml').write_text('services: {}\n')

        with mock.patch.object(release, 'image_exists', return_value=False) as inspect_mock, \
             mock.patch.object(release, 'build_image') as build_mock, \
             mock.patch.object(release.subprocess, 'run') as run_mock:
            release.start_container(self.root, target)

        inspect_mock.assert_called_once_with(SHA)
        build_mock.assert_called_once_with(self.root, target, SHA)
        self.assertTrue((self.root / 'app.env').is_file())
        self.assertEqual((self.root / '.env').read_text(), f'IMAGE_TAG={SHA}\n')
        args, kwargs = run_mock.call_args
        self.assertEqual(
            args[0],
            [
                'docker',
                'compose',
                '-f',
                str(self.root / 'compose.yaml'),
                '--env-file',
                str(self.root / '.env'),
                'up',
                '-d',
                '--no-build',
                '--force-recreate',
            ],
        )
        self.assertEqual(kwargs['env']['IMAGE_TAG'], SHA)

    def test_prune_old_releases_keeps_recent_and_protected(self):
        releases_dir = self.root / 'releases'
        releases_dir.mkdir()
        dirs = []
        shas = [f'{i:040x}' for i in range(1, 5)]
        for index, sha in enumerate(shas):
            path = releases_dir / f'r{index}'
            write_release(path, {'output/server/index.mjs': b'entry'}, sha=sha)
            ts = 1_700_000_000 + index * 10
            os.utime(path, (ts, ts))
            dirs.append(path)
        (dirs[-1] / 'PREVIOUS').write_text(str(dirs[0]) + '\n')
        (self.root / 'current').symlink_to(dirs[-1])

        removed_images = []
        release.prune_old_releases(self.root, keep=2, remove_img=removed_images.append)

        # dirs[-1] (current) and dirs[0] (PREVIOUS) are protected; dirs[2] is kept by recency; dirs[1] is pruned.
        self.assertTrue(dirs[0].exists())
        self.assertFalse(dirs[1].exists())
        self.assertTrue(dirs[2].exists())
        self.assertTrue(dirs[3].exists())
        self.assertEqual(removed_images, [shas[1]])


if __name__ == '__main__':
    unittest.main()
