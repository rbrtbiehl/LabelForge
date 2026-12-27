"""Simulate startup and installation. No printer, installer or network access."""
import os,sys,tempfile,hashlib,importlib.util
from pathlib import Path
from unittest.mock import patch
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('updater',Path('linux/updates.py'))
u=importlib.util.module_from_spec(spec)
spec.loader.exec_module(u)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 page=b.new_page(viewport={'width':360,'height':740})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://forge.invalid/**',lambda r:r.fulfill(path=Path('assets')/r.request.url.split('/')[-1]))
 page.add_init_script('window.requests=[];window.installs=[];window.Forge={updates:i=>requests.push(i),installUpdate:t=>installs.push(t)}')
 page.goto('https://forge.invalid/index.html')
 E=page.evaluate
 for tag in ('','v1.5.0','v1.0.0','v2.0.0-beta'):
  assert E("requests.length===1")
  E("v=>updateResult(requests[0],v)",tag)
  assert E("!modal.open")
  page.reload()
 E("updateResult(requests[0],'v1.5.1')")
 page.get_by_text("Later",exact=True).click()
 assert E("!modal.open && !installs.length")
 page.reload()
 E("updateResult(requests[0],'v1.5.1')")
 E("busy=true;installUpdate()")
 assert E("!installs.length")
 E("busy=false;$('#installUpdate').click();installUpdate()")
 page.wait_for_function("()=>installs.length===1",timeout=5000)
 assert E("installs.join()==='v1.5.1'")
 E("installerResult('Try again')")
 page.uncheck('#checkAtLaunch')
 page.reload()
 assert E("!requests.length")
 E("checkUpdates();updateResult(requests[0],'v1.5.1')")
 assert E("!!$('#installUpdate') && !$('#checkAtLaunch').checked")
 assert not errors,errors
 b.close()
print('Startup, offline, later, install, opt-out, busy and duplicate checks passed')
with tempfile.TemporaryDirectory() as home, patch.object(Path,'home',return_value=Path(home)):
 u.CURRENT=(1,0,0)
 deb=Path('dist/LabelForge-1.5.0.deb').read_bytes()
 asset=dict(name='LabelForge-1.5.0.deb',digest='sha256:'+hashlib.sha256(deb).hexdigest())
 u.release=lambda:dict(tag_name='v1.5.0',assets=[asset])
 u.fetch=lambda *args:deb
 assert u.download('v1.5.0').endswith(asset['name'])
 u.fetch=lambda *args:deb+b'bad'
 for tag in ('v1.0.0','v1.5.0','v1.5.1','../'):
  try:u.download(tag)
  except ValueError:pass
  else:raise AssertionError(tag)
print('Linux package identity, digest, stale and invalid release checks passed')
