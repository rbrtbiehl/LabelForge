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
 E("""()=>{native.ai=(id,body)=>aiReply(id,JSON.stringify(body?{response:JSON.stringify({headline:"NEW",detail:"",face:"Studio",size:87,symbol:"star",border:"Round"})}:{models:[{name:"local",size:12345}]}),"");aiMenu();$("#idea").value="rename to NEW";editAI()}""")
 assert E("$('#choices button')!==null&&d.headline==='TRAIL MIX'")
 E("$('#choices button').click()")
 assert E("d.headline==='NEW'&&d.size===87")
 E("load({layers:[layer('Text'),layer('Icon')]});repairLayout();$('#choices button').click()")
 assert E("d.layers[0].x!==d.layers[1].x")
 E("""()=>{native.ai=(id,body)=>aiReply(id,JSON.stringify({models:[{name:"local",size:3000000000,size_vram:1000000000}]}),"");aiMenu();modelManager()}""")
 assert E("$('#modelStats').textContent.includes('1.00 GB GPU')")
 assert not errors,errors
 print('Model edit and repair passed')
