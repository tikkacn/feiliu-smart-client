import hashlib
import importlib.util
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import Mock, patch


common = types.ModuleType('software_sync_common')
for name in ('DB_PATH', 'R2_BUCKET', 'create_r2_client', 'download_file',
             'ensure_base_dirs', 'fetch_json', 'finish_permissions',
             'head_r2_object', 'normalize_sha256_digest', 'public_download_url',
             'sha256_file', 'to_local_time', 'write_meta'):
    setattr(common, name, Mock())
sys.modules[common.__name__] = common
script = Path(__file__).with_name('update_feiliu_smart.py')
spec = importlib.util.spec_from_file_location('feiliu_sync', script)
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


class DistributionTest(unittest.TestCase):
    def test_interrupted_upload_keeps_existing_manifest_until_all_objects_are_verified(self):
        version = '2.5.11'
        assets = [{
            'name': 'Clash.Verge_{}_{}'.format(version, spec['suffix']),
            'state': 'uploaded',
        } for spec in sync.ASSET_SPECS.values()]
        candidates = [{
            'url': 'https://soft.uutec.net/verified/' + asset['name'],
            'identity': {'size': 8},
            'sha256': '0' * 64,
        } for asset in assets]
        release = {'tag_name': 'v' + version, 'assets': assets}
        with (patch.object(sync, 'load_previous_meta', return_value={'stable_version': '2.5.10'}),
              patch.object(sync, 'fetch_json', return_value=release),
              patch.object(sync, 'sync_asset') as upload,
              patch.object(sync, 'update_software_records') as guide,
              patch.object(sync, 'upload_manifest') as manifest,
              patch.object(sync, 'write_meta') as mark_complete,
              patch('builtins.print')):
            upload.side_effect = [candidates[0], IOError('interrupted')]
            with self.assertRaisesRegex(IOError, 'interrupted'):
                sync.main()
            guide.assert_not_called()
            manifest.assert_not_called()
            mark_complete.assert_not_called()

            upload.side_effect = candidates
            sync.main()
            guide.assert_called_once()
            manifest.assert_called_once()
            self.assertEqual(manifest.call_args.args[0]['version'], version)
            self.assertEqual(len(manifest.call_args.args[0]['platforms']), 3)
            mark_complete.assert_called_once()

    def test_r2_readback_hashes_bytes_and_checks_object_identity(self):
        body = Mock()
        body.iter_chunks.return_value = [b'first', b'second']
        client = Mock()
        client.get_object.return_value = {'Body': body}
        actual = sync.remote_digest(client, 'installer.dmg', {'ETag': 'object-etag'})
        self.assertEqual(actual, 'sha256:' + hashlib.sha256(b'firstsecond').hexdigest())
        self.assertEqual(client.get_object.call_args.kwargs['IfMatch'], 'object-etag')
        body.close.assert_called_once()


if __name__ == '__main__':
    unittest.main()
