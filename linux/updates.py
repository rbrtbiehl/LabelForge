"""Check only the public stable release. Download after explicit consent."""
import hashlib
import json
import re
import subprocess
import tempfile
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

REPOSITORY = 'rbrtbiehl/LabelForge'
RELEASES = 'https://github.com/'+REPOSITORY+'/releases'
CURRENT = (1,5,0)
LIMIT = 64*1024*1024

class Redirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        url=urlsplit(newurl)
        if url.scheme!='https' or url.hostname not in ('github.com','release-assets.githubusercontent.com'):
            raise ValueError('Unexpected redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def fetch(url,limit):
    req=urllib.request.Request(url,headers={'User-Agent':'LabelForge'})
    with urllib.request.build_opener(Redirect).open(req,timeout=20) as reply:
        data=reply.read(limit+1)
        if len(data)>limit:
            raise ValueError('Too large')
        return data

def release():
    data=json.loads(fetch('https://api.github.com/repos/'+REPOSITORY+'/releases/latest',524288))
    if data.get('draft') or data.get('prerelease'):
        raise ValueError('Unstable')
    return data

def latest():
    try:
        return release()['tag_name']
    except Exception:
        return ''

def download(tag):
    if not re.fullmatch(r'v[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}',tag):
        raise ValueError('Invalid tag')
    version=tag[1:]
    if tuple(map(int,version.split('.')))<=CURRENT:
        raise ValueError('Old release')
    data=release()
    if data['tag_name']!=tag:
        raise ValueError('Release changed')
    name='LabelForge-'+version+'.deb'
    asset=next(a for a in data['assets'] if a['name']==name)
    content=fetch(RELEASES+'/download/'+tag+'/'+name,LIMIT)
    if asset['digest']!='sha256:'+hashlib.sha256(content).hexdigest():
        raise ValueError('Checksum failed')
    cache=Path.home()/'.cache/labelforge/updates'
    cache.mkdir(parents=True,exist_ok=True,mode=0o700)
    with tempfile.NamedTemporaryFile(dir=cache,suffix='.deb',delete=False) as file:
        file.write(content)
    path=Path(file.name)
    try:
        for field,expected in [('Package','labelforge'),('Version',version)]:
            if subprocess.check_output(['dpkg-deb','-f',path,field],text=True,timeout=10).strip()!=expected:
                raise ValueError('Unexpected package')
        target=cache/name
        path.replace(target)
        return target.as_uri()
    finally:
        path.unlink(missing_ok=True)

def beta():
    try:
        items=json.loads(fetch('https://api.github.com/repos/'+REPOSITORY+'/releases?per_page=20',1048576))
        return next((r['tag_name'] for r in items if r.get('prerelease') and not r.get('draft') and re.fullmatch(r'v\d+\.\d+\.\d+-beta\.\d+',r['tag_name'])),'')
    except Exception:
        return 'error'
