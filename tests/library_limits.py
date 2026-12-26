"""Run from project root. Local assets only, no Bluetooth bridge."""
from pathlib import Path
import os,json,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 page=b.new_page(viewport={'width':1050,'height':850})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://forge.invalid/**',lambda r:r.fulfill(path=Path('assets')/r.request.url.split('/')[-1]))
 page.add_init_script('window.Forge={save:s=>window.data=s}')
 page.goto('https://forge.invalid/index.html')
 page.wait_for_function('fontsReady')
 E=page.evaluate
 E("shelf=Array.from({length:499},(_,i)=>({...d,name:'Item '+i}));load({headline:'Backup draft'});backup()")
 page.wait_for_function('()=>Boolean(window.data)')
 raw=base64.b64decode(E("window.data"))
 assert len(json.loads(raw))==500
 E("shelf=[];load({headline:'Keep this'});$('#file').click=()=>{};restore()")
 def upload(raw):
  page.set_input_files('#file',dict(name='backup.json',mimeType='application/json',buffer=raw))
 upload(raw)
 page.wait_for_function("()=>shelf.length===499",timeout=3000)
 assert E("new Set(shelf.map(v=>v.name)).size===499&&d.headline==='Keep this'")
 page.reload()
 E("library()")
 page.get_by_text("Open recovered backup draft").click()
 assert E("d.headline==='Backup draft'&&shelf.length===499")
 E("restore()")
 upload(raw)
 page.wait_for_function("()=>document.querySelector('#toast').textContent.includes('exceed')",timeout=3000)
 assert E("shelf.length===499")
 assert not errors, errors
 print("Full library backup, reload, draft recovery and overflow passed")
