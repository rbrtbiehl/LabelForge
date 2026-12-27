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
 assert E('starters.length===1631 && borders.length>=500 && comicKeys.length>=10000 && Object.keys(faces).length>=497')
 assert E("groups().slice(1).every(g=>validateDesigns(packDesigns(g)).length>0)")
 E("workspaces()")
 page.select_option("#desk","Cannabis")
 E("terpeneStrip();$('#term0').value='Sample';$('#pct0').value='2.5';makeStrip()")
 assert E("d.layers.length===2&&d.layers[0].text==='Sample 2.5%'&&!clipped")
 E("workspaces()")
 page.select_option("#desk","General")
 assert E("!$('#body').textContent.includes('Strains & records')&&d.layers.length===2")
 assert not errors,errors
 print('Workspace switching, portable packs, and terpene chart passed')
