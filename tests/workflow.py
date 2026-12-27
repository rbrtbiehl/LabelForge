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
 page.set_default_timeout(5000)
 E("""()=>{native.linux=true;native.camera=()=>{};native.beta=id=>betaResult(id,'v1.6.0-beta.1');native.updates=id=>updateResult(id,'v1.5.0');checkUpdates()}""")
 page.select_option('#channel','Beta')
 assert E("$('#updateStatus').textContent.includes('beta.1')&&!$('#installUpdate')")
 E("modal.close();tapeInventory();saveRoll();window.fakeJob={time:Date.now()+1,profile:profile().name,mm:60};deductRoll(fakeJob,true);deductRoll(fakeJob,true)")
 assert E("read('rolls',[])[0].mm===3940")
 E("deductRoll(fakeJob,false)")
 assert E("read('rolls',[])[0].mm===4000")
 E("modal.close();native.exportFile=(s,fmt)=>window.raw=atob(s);thermalFile('zpl')")
 assert E("raw.startsWith('^XA')&&raw.endsWith('^XZ')")
 E("thermalFile('bin')")
 assert E("raw.length===480*12+8")
 E("linkMenu();native.recognize=(id,action,data)=>pairedReply(id,JSON.stringify({text:'Example'}),'');void 0")
 E("recognize('ocr',tape.toDataURL())")
 assert E("$('#recognized').value==='Example'")
 E("usePhoto(false);store('pair',{host:'127.0.0.1'});native.paired=(id,pair,action,data)=>pairedReply(id,JSON.stringify({products:[{name:'One'}],saved:[{...base,name:'Shared'}]}),'');linkMenu()")
 E("networkMerge(true)")
 E("networkMerge(true)")
 assert E("shelf.length===1&&read('products',[]).length===1&&d.headline==='Example'")
 E("forgetDesktop();modal.close();switchTab(3);mappedCSV()")
 page.set_input_files('#file',{'name':'test.csv','mimeType':'text/csv','buffer':b'Lot,Price,Item\nA,5,Test'})
 page.select_option('#csvName','2')
 page.select_option('#csvNote','0')
 E("useColumns()")
 assert E("expand('{name}-{note}',0)==='Test-A'")
 E("tutorial(0);$('#body button').click()")
 assert E("!!$('#cards')")
 assert not errors,errors
 print("PASS · update channels, inventory, thermal exports, photo review, sync, CSV and lessons")
