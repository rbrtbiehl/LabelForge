"""Run from project root. Local assets only, no Bluetooth bridge."""
from pathlib import Path
import os,json,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 page=b.new_page(viewport={'width':1050,'height':850})
 errors=[]
 page.set_default_timeout(3000)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://forge.invalid/**',lambda r:r.fulfill(path=Path('assets')/r.request.url.split('/')[-1]))
 page.add_init_script('window.Forge={save:s=>window.data=s}')
 page.goto('https://forge.invalid/index.html')
 page.wait_for_function('fontsReady')
 E=page.evaluate
 E("native.print=()=>{throw Error('unexpected print')};native.connect=()=>{throw Error('unexpected connection')};void 0")
 for width in [320,390,1050]:
  page.set_viewport_size(dict(width=width,height=720))
  page.get_by_role("button",name="Tools",exact=True).click()
  page.get_by_text("Help & how-to · 1.5.1").click()
  assert E("document.querySelectorAll('#helpResults details').length===20")
  for q,expected in [('fading','Faded'),('lid','Connect'),('backup','Backups'),('CSV','Copies'),('Ollama','Local AI'),('unknown query','No results')]:
   page.fill('#helpQuery',q)
   assert expected in E("$('#body').textContent"),q
   assert E("modal.scrollWidth<=modal.clientWidth+1")
  page.fill('#helpQuery','')
  page.get_by_text("Back to Studio tools").click()
  E("modal.close()")
 assert E("d.headline==='TRAIL MIX'&&!busy")
 assert not errors,errors
 print("PASS • help, search, narrow screens and draft preservation")
