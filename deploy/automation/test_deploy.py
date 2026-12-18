import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest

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

        def activate():
            activated.append((self.root / 'current').resolve())

        def check(_release):
            raise RuntimeError('unhealthy')

        with self.assertRaises(RuntimeError):
            release.publish(self.root, new, check, activate, lambda: None)
        self.assertEqual((self.root / 'current').resolve(), old)
        self.assertEqual(activated, [new, old])

    def test_failed_first_release_publishes_nothing(self):
        new = self.root / 'new'
        write_release(new, {'output/server/index.mjs': b'new'})
        stopped = []

        def check(_release):
            raise RuntimeError('unhealthy')

        with self.assertRaises(RuntimeError):
            release.publish(self.root, new, check, lambda: None, lambda: stopped.append('stop'))
        self.assertFalse((self.root / 'current').exists())
        self.assertEqual(stopped, ['stop'])

    def test_successful_release_switches_and_records_previous(self):
        first = self.root / 'first'
        second = self.root / 'second'
        write_release(first, {'output/server/index.mjs': b'one'})
        write_release(second, {'output/server/index.mjs': b'two'})
        checked = []
        for target in (first, second):
            release.publish(self.root, target, checked.append, lambda: None, lambda: None)
        self.assertEqual(checked, [first, second])
        self.assertEqual((self.root / 'current').resolve(), second)
        self.assertEqual((second / 'PREVIOUS').read_text().strip(), str(first))


if __name__ == '__main__':
    unittest.main()
