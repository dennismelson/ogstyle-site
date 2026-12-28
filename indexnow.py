#!/usr/bin/env python3
"""Tell Bing (IndexNow) which pages are new or changed. Run after the site is live.

  ./indexnow.py <commit that was live before>          show the list, send nothing
  ./indexnow.py <commit that was live before> --send   send it

Only a page whose title, description or <main> changed is sent, and only when
the live page already matches this commit. The key is public by design: it
proves ownership because the same file is served from the site.
"""
import json, re, subprocess, sys, urllib.request

HOST, KEY = 'ogstyle.app', '897eeca4729f48e7e0b886f044706bb5'
git = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True)

def words(html):
    parts = re.findall(r'<title>.*?</title>|<meta\s+name="description".*?/>|<main.*?</main>', html, re.S)
    return re.sub(r'\s+', ' ', ' '.join(parts))

def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'site-check'}), timeout=15).read().decode()

def main():
    args = [a for a in sys.argv[1:] if a != '--send']
    if len(args) != 1 or git('cat-file', '-e', args[0] + '^{commit}').returncode:
        sys.exit(__doc__)
    old, urls = args[0], []
    for f in git('ls-tree', '-r', '--name-only', 'HEAD', 'docs').stdout.split():
        if not f.endswith('/index.html'):
            continue
        now = git('show', f'HEAD:{f}').stdout
        if words(now) == words(git('show', f'{old}:{f}').stdout):
            continue
        url = f'https://{HOST}/' + f[len('docs/'):-len('index.html')]
        if words(fetch(url)) != words(now):
            sys.exit(f'{url} is not live yet. Wait for GitHub Pages and run again.')
        urls.append(url)
    print('\n'.join(urls) or 'Nothing changed.')
    if urls and '--send' in sys.argv:
        body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'https://{HOST}/{KEY}.txt', 'urlList': urls}).encode()
        r = urllib.request.urlopen(urllib.request.Request('https://api.indexnow.org/indexnow', body, {'Content-Type': 'application/json; charset=utf-8'}), timeout=20)
        print('IndexNow answered', r.status)

main()
