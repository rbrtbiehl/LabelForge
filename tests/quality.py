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
 page.set_default_timeout(4000)
 E("""()=>{window.jobs=[];native.printPaced=(s,ms)=>jobs.push([JSON.parse(s),ms]);stateBLE("Online",true,false,"");}""")
 assert E("profile().quality==='Maximum Black'&&profile().density===192&&profile().fine&&profile().pace===6")
 assert E("store('printerProfile',{name:'Old',density:142});profile().density===142&&!profile().fine")
 E("localStorage.removeItem('printerProfile');load({type:'None',headline:'Fine 8B',detail:'Small 012',border:'None'})")
 original=E("JSON.stringify(d)")
 for width in [320,390,1050]:
  page.set_viewport_size(dict(width=width,height=820))
  E("printerSettings();compareWeights()")
  assert E("!jobs.length&&modal.clientWidth>=modal.scrollWidth-2")
  assert E("$('#comparison canvas').width===512")
 data=E("$('#comparison canvas').toDataURL()")
 Path('out/Print-quality-64mm.png').write_bytes(base64.b64decode(data.split(',')[1]))
 E("$('#pace').value='8';reviewWeights()")
 assert E("!jobs.length&&$('#quantity').disabled&&$('#plus').disabled&&$('#send').textContent.includes('1 label')")
 E("(()=>{let b=$('#send');b.click();b.click()})()")
 assert E("jobs.length===1&&jobs[0][0].length===1&&jobs[0][1]===8&&atob(jobs[0][0][0]).length===6144")
 assert E("JSON.stringify(d)")==original
 E("stateBLE('Sent',true,false,'');printerSettings()")
 page.fill("#profileName","Blue roll")
 page.fill("#cartridge","Blue")
 page.select_option('#weightMode','High Quality')
 page.select_option('#pace','7')
 E("saveProfile()")
 assert E("profile().density===160&&profile().fine&&profile().cartridge==='Blue'&&profile().pace===7")
 page.reload()
 page.wait_for_function("fontsReady")
 assert E("profile().quality==='High Quality'&&profile().pace===7")
 values=E("""()=>Object.entries(printWeights).map(([quality,p])=>{
   store("printerProfile",{...profile(),...p,quality});
   return atob(raster(render(0))).split("").reduce((n,b)=>n+b.charCodeAt(0).toString(2).split("1").length-1,0)
 })""")
 assert all(a<b for a,b in zip(values,values[1:])),values
 for obj in ["{type:'QR',code:'A12'}","{type:'Barcode',code:'12345',length:100}","{layers:[layer('QR',{text:'ABC',w:80,h:80})]}"]:
  E("load("+obj+")")
  assert E("""new Set(Object.entries(printWeights).map(([quality,p])=>{store("printerProfile",{...p,quality});return raster(render(0))})).size===1""")
 assert not errors,errors
 print('PASS • preset coverage',values,'QR, barcode, old profiles, reload and one explicit simulated send')
