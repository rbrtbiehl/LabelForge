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
 E("""()=>{
  window.batches=[];
  native.print=s=>{batches.push(JSON.parse(s));stateBLE("Done",true,false,"")};
  native.connect=()=>stateBLE("Ready",true,false,"");
  native.updates=i=>window.req=i;
  review();
 }""")
 assert E("$('#quantity').value==='1'")
 page.fill('#quantity','4')
 E("$('#reviewConnect').click()")
 assert E("!batches.length && $('#send').textContent==='Send 4 labels to P12'")
 page.click('#plus')
 assert E("$('#estimate').textContent.includes('300 mm')")
 page.click('#minus')
 page.screenshot(path='out/print-review.png')
 E("(()=>{let b=$('#send');b.click();b.click()})()")
 assert E("batches.length===1 && batches[0].length===4 && d.repeat===1")
 E("load({headline:'{name}',detail:'{n}',rows:'First\\nSecond',repeat:2});review()")
 assert E("$('#quantity').value==='2'")
 for value in ['0','1.5','26','']:
  page.fill('#quantity',value)
  assert E("$('#send').disabled && batches.length===1")
 page.fill('#quantity','3')
 E("stateBLE('Disconnected',false,false,'')")
 assert E("!$('#send') && batches.length===1")
 E("$('#reviewConnect').click();$('#send').click()")
 assert E("batches[1].length===6&&batches[1][0]===batches[1][2]&&batches[1][2]!==batches[1][3]&&batches[1][3]===batches[1][5]")
 E("review();modal.close();checkUpdates()")
 for v,msg in [('v1.0.0','latest stable'),('v1.10.2','Update available'),('v0.9.0','newer'),('','Could not'),('v2.1.0-beta','Could not')]:
  assert msg in E("v=>{updateResult(req,v);return $('#updateStatus').textContent}",v)
 assert E("batches.length===2")
 assert not errors,errors
 print("Print quantity, reconnection, double-click protection and update checks passed")
