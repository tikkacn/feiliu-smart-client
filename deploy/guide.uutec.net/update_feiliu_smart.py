#!/usr/bin/env python3
import hashlib
import json
import re
import sqlite3
import tempfile
from datetime import datetime
from pathlib import Path
from urllib.request import Request, urlopen

from software_sync_common import (
    DB_PATH,
    R2_BUCKET,
    create_r2_client,
    download_file,
    ensure_base_dirs,
    fetch_json,
    finish_permissions,
    head_r2_object,
    normalize_sha256_digest,
    public_download_url,
    sha256_file,
    to_local_time,
    write_meta,
)

API_URL = 'https://api.github.com/repos/tikkacn/feiliu-smart-client/releases/latest'
GITHUB_REPO = 'tikkacn/feiliu-smart-client'
SYNC_DIR = Path('/www/wwwroot/guide.uutec.net/data/software-sync')
META_PATH = SYNC_DIR / 'feiliu-smart.json'
MANIFEST_PATH = SYNC_DIR / 'feiliu-smart-latest.json'
MANIFEST_OBJECT = 'feiliu-smart/latest.json'

ASSET_SPECS = {
    'windows-x86_64': {
        'suffix': 'x64-setup.exe',
        'slug': 'feiliu-smart-windows-x64',
        'title': '飞流 Smart 客户端（Windows 备选）',
        'summary': '功能较多，作为 Windows 64 位备选客户端下载。',
        'platform': 'Windows 64 位',
        'content': '仅建议具备一定学习能力和软件配置经验的老手使用。客户端不会自动升级，请在软件内手动检查更新。',
        'sort_order': 5,
    },
    'darwin-x86_64': {
        'suffix': 'x64.dmg',
        'slug': 'feiliu-smart-macos-x64',
        'title': '飞流 Smart 客户端（macOS Intel 备选）',
        'summary': '适用于 Intel 芯片 Mac 的备选客户端。',
        'platform': 'macOS 11+（Intel 芯片）',
        'content': '该版本未测试，请谨慎下载使用。macOS 可能显示开发者验证或安全提示，请先核实下载来源。客户端不会自动升级，请在软件内手动检查更新。',
        'sort_order': 6,
    },
    'darwin-aarch64': {
        'suffix': 'aarch64.dmg',
        'slug': 'feiliu-smart-macos-arm64',
        'title': '飞流 Smart 客户端（macOS Apple 芯片备选）',
        'summary': '适用于 M 系列 Apple 芯片 Mac 的备选客户端。',
        'platform': 'macOS 11+（Apple 芯片）',
        'content': '该版本未测试，请谨慎下载使用。macOS 可能显示开发者验证或安全提示，请先核实下载来源。客户端不会自动升级，请在软件内手动检查更新。',
        'sort_order': 7,
    },
}


def load_previous_meta():
    if not META_PATH.exists():
        return {}
    try:
        return json.loads(META_PATH.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return {}


def select_assets(release, version):
    selected = {}
    for platform, spec in ASSET_SPECS.items():
        name = 'Clash.Verge_{}_{}'.format(version, spec['suffix'])
        matches = [
            asset
            for asset in release.get('assets', [])
            if asset.get('name') == name and asset.get('state') == 'uploaded'
        ]
        if len(matches) != 1:
            raise RuntimeError('expected one published installer named {}'.format(name))
        selected[platform] = matches[0]
    return selected


def asset_identity(asset):
    return {
        'id': asset.get('id'),
        'name': asset.get('name', ''),
        'url': asset.get('browser_download_url', ''),
        'size': int(asset.get('size') or 0),
        'updated_at': asset.get('updated_at', ''),
        'digest': normalize_sha256_digest(asset.get('digest')),
    }


def validate_release_manifest(release, version, selected):
    meta = [a for a in release.get('assets', []) if a['name'] == 'feiliu-release.json']
    if not meta:
        # Releases already in use predate the explicit platform manifest.
        return
    if len(meta) != 1:
        raise RuntimeError('expected one release manifest')
    identity = asset_identity(meta[0])
    if not identity['digest']:
        raise RuntimeError('release manifest lacks a sha256 digest')
    with tempfile.TemporaryDirectory(dir=SYNC_DIR) as directory:
        path = Path(directory) / 'release.json'
        download_file(identity['url'], path, expected_size=identity['size'],
                      expected_digest=identity['digest'])
        manifest = json.loads(path.read_text(encoding='utf-8'))
    tag_url = 'https://api.github.com/repos/{}/commits/tags/v{}'.format(GITHUB_REPO, version)
    commit = fetch_json(tag_url).get('sha', '')
    if (not re.fullmatch(r'[a-f0-9]{40}', commit) or manifest.get('version') != version
            or manifest.get('commit') != commit):
        raise RuntimeError('release manifest does not match the published version and commit')
    for platform, asset in selected.items():
        identity = asset_identity(asset)
        entry = manifest.get('platforms', {}).get(platform, {})
        if (entry.get('name') != identity['name'] or entry.get('size') != identity['size']
                or 'sha256:' + entry.get('sha256', '') != identity['digest']):
            raise RuntimeError('release manifest digest mismatch for ' + platform)


def remote_digest(client, key, head):
    args = {'Bucket': R2_BUCKET, 'Key': key}
    if head.get('ETag'):
        args['IfMatch'] = head['ETag']
    result = client.get_object(**args)
    body = result['Body']
    digest = hashlib.sha256()
    try:
        for chunk in body.iter_chunks(chunk_size=1024 * 1024):
            digest.update(chunk)
    finally:
        body.close()
    return 'sha256:' + digest.hexdigest()


def sync_asset(client, platform, version, asset, previous):
    identity = asset_identity(asset)
    if not identity['url'] or not identity['size'] or not identity['digest']:
        raise RuntimeError('release asset is incomplete: {}'.format(identity['name']))

    sha256 = identity['digest'][len('sha256:'):]
    key = 'feiliu-smart/releases/v{}/{}/{}'.format(version, sha256, identity['name'])
    prior = previous.get('assets', {}).get(platform, {})
    head = head_r2_object(key, client=client)
    if not head:
        with tempfile.TemporaryDirectory(dir=SYNC_DIR) as directory:
            path = Path(directory) / identity['name']
            download_file(identity['url'], path, expected_size=identity['size'],
                          expected_digest=identity['digest'])
            if sha256_file(path) != sha256:
                raise RuntimeError('download digest mismatch for ' + identity['name'])
            with path.open('rb') as handle:
                client.put_object(
                    Bucket=R2_BUCKET, Key=key, Body=handle, ContentLength=identity['size'],
                    ContentType='application/octet-stream',
                    CacheControl='public, max-age=31536000, immutable',
                    IfNoneMatch='*',
                )
        head = head_r2_object(key, client=client)
    if not head or int(head.get('ContentLength', -1)) != identity['size']:
        raise RuntimeError('versioned R2 object has the wrong size: ' + key)
    already_verified = (prior.get('key') == key and prior.get('sha256') == sha256
                        and bool(head.get('ETag')) and prior.get('etag') == head['ETag'])
    url = public_download_url(key, sha256[:12])
    if not already_verified:
        if remote_digest(client, key, head) != identity['digest']:
            raise RuntimeError('versioned R2 object has an unexpected digest: ' + key)
        request = Request(url, method='HEAD', headers={'User-Agent': 'Feiliu guide sync'})
        with urlopen(request, timeout=20) as response:
            if response.status != 200 or int(response.headers.get('Content-Length', '-1')) != identity['size']:
                raise RuntimeError('public download verification failed: ' + url)
    return {
        'identity': identity,
        'key': key,
        'etag': head.get('ETag'),
        'sha256': sha256,
        'url': url,
    }


def upload_manifest(manifest):
    payload = json.dumps(manifest, ensure_ascii=False, indent=2).encode('utf-8')
    client = create_r2_client()
    client.put_object(
        Bucket=R2_BUCKET,
        Key=MANIFEST_OBJECT,
        Body=payload,
        ContentLength=len(payload),
        ContentType='application/json; charset=utf-8',
        CacheControl='no-cache, no-store, must-revalidate',
    )
    head = head_r2_object(MANIFEST_OBJECT, client=client)
    digest = 'sha256:' + hashlib.sha256(payload).hexdigest()
    if (not head or int(head.get('ContentLength', -1)) != len(payload)
            or remote_digest(client, MANIFEST_OBJECT, head) != digest):
        raise RuntimeError('R2 manifest upload verification failed')
    temporary = MANIFEST_PATH.with_name(MANIFEST_PATH.name + '.tmp')
    temporary.write_bytes(payload)
    temporary.replace(MANIFEST_PATH)
    finish_permissions(MANIFEST_PATH)


def update_software_records(release, synced_assets):
    now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    published_at = to_local_time(release.get('published_at', ''))
    connection = sqlite3.connect(DB_PATH, timeout=20)
    try:
        cursor = connection.cursor()
        for platform, spec in ASSET_SPECS.items():
            values = (
                spec['title'],
                spec['summary'],
                spec['platform'],
                GITHUB_REPO,
                release.get('tag_name', ''),
                release.get('html_url', ''),
                published_at,
                synced_assets[platform]['url'],
                spec['content'],
                spec['sort_order'],
                now,
            )
            cursor.execute('SELECT id FROM software WHERE slug=?', (spec['slug'],))
            row = cursor.fetchone()
            if row:
                cursor.execute(
                    'UPDATE software SET title=?, summary=?, platform=?, github_repo=?, '
                    'release_name=?, release_url=?, release_published_at=?, download_url=?, '
                    'content=?, sort_order=?, is_published=1, updated_at=? WHERE id=?',
                    values + (row[0],),
                )
            else:
                cursor.execute(
                    'INSERT INTO software (title, slug, summary, platform, github_repo, '
                    'release_name, release_url, release_published_at, download_url, content, '
                    'is_published, sort_order, created_at, updated_at) '
                    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)',
                    (
                        spec['title'],
                        spec['slug'],
                        spec['summary'],
                        spec['platform'],
                        GITHUB_REPO,
                        release.get('tag_name', ''),
                        release.get('html_url', ''),
                        published_at,
                        synced_assets[platform]['url'],
                        spec['content'],
                        spec['sort_order'],
                        now,
                        now,
                    ),
                )
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def main():
    ensure_base_dirs()
    release = fetch_json(API_URL)
    if release.get('draft') or release.get('prerelease'):
        raise SystemExit('latest release must be a published stable release')

    tag_name = release.get('tag_name', '')
    version = tag_name.lstrip('vV')
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
        raise SystemExit('unsupported release version: {}'.format(tag_name))

    previous = load_previous_meta()
    previous_version = (previous.get('stable_version') or previous.get('tag_name', '')).lstrip('vV')
    if (re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', previous_version)
            and tuple(map(int, previous_version.split('.'))) > tuple(map(int, version.split('.')))):
        raise RuntimeError('refusing to roll back published distribution from ' + previous_version)
    selected = select_assets(release, version)
    validate_release_manifest(release, version, selected)
    client = create_r2_client()
    synced_assets = {
        platform: sync_asset(client, platform, version, selected[platform], previous)
        for platform in ASSET_SPECS
    }

    manifest = {
        'schema_version': 1,
        'version': version,
        'notes': (release.get('body') or '飞流 Smart 客户端更新。').strip(),
        'pub_date': release.get('published_at', ''),
        'release_url': release.get('html_url', ''),
        'platforms': {
            platform: {
                'url': data['url'],
                'sha256': data['sha256'],
                'size': data['identity']['size'],
            }
            for platform, data in synced_assets.items()
        },
    }

    update_software_records(release, synced_assets)
    upload_manifest(manifest)
    meta = {
        'tag_name': tag_name,
        'stable_version': version,
        'html_url': release.get('html_url', ''),
        'published_at': release.get('published_at', ''),
        'synced_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'assets': synced_assets,
        'manifest_object': MANIFEST_OBJECT,
    }
    write_meta(META_PATH, meta)
    finish_permissions(META_PATH)
    print(json.dumps(meta, ensure_ascii=False))


if __name__ == '__main__':
    from fcntl import LOCK_EX, LOCK_NB, flock

    ensure_base_dirs()
    with (SYNC_DIR / 'feiliu-smart.lock').open('a') as lock:
        try:
            flock(lock, LOCK_EX | LOCK_NB)
        except BlockingIOError:
            print('Another Feiliu distribution sync is running.')
        else:
            main()
