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
 page.set_default_timeout(3000)
 for width in [320,390,1100]:
  page.set_viewport_size(dict(width=width,height=750))
  for fn in ["proMenu","smartLayout","matchingSets","brandKits","inspectDraft","actualSize","reprints","chooseFace"]:
   E(fn+"()")
   assert E("modal.open&&modal.scrollWidth<=modal.clientWidth+2"),(fn,width)
   if fn=="smartLayout":assert E("$('#choices').children.length===4")
   if fn=="matchingSets":assert E("$('#choices').children.length===3")
   if fn=="chooseFace":
    page.fill('[aria-label="Preview wording"]','My wording')
    assert E("$('.samples span').textContent==='My wording'")
   E("modal.close()")
 E("brandKits();$('#kitTitle').value='Shop';$('#business').value='Test';saveKit();applyKit(0)")
 assert E("d.brand==='Test'")
 E("load({...base,layers:[20,38,80].map(x=>layer('Text',{x,w:45}))});arrange([0,1,2]);arrangeAction('sx')")
 assert E("Math.abs(d.layers[1].x-50)<.01")
 E("arrange([0,1,2]);arrangeAction('group');duplicateLayer()")
 assert E("d.layers.length===6&&d.layers[0].group!==d.layers[4].group&&validateDesigns([d])[0].layers[4].group===2")
 E("document.activeElement.blur()")
 x=E("d.layers[4].x")
 page.keyboard.press("ArrowLeft")
 assert E("d.layers[4].x")<x
 page.keyboard.press("Control+z")
 assert E("d.layers[4].x")==x
 E("load({...base,type:'Logo',art:tape.toDataURL()})")
 E("imageStudio(false)")
 for mode in ['Dither','Silhouette','Edge detection','Threshold']:
  page.select_option('#effect',mode)
  assert E("$('#artSample').width>0")
 E("applyImage();load(base);window.requests=[];native.print=s=>requests.push(s);stateBLE('Ready',true,false,'');review();$('#send').click();stateBLE('Sent',true,false,'');reprints()")
 assert E("requests.length===1&&!$('#proofList').children.length")
 E("confirmOutput(0,true);reprints();$('#proofList button').click()")
 assert E("requests.length===1&&$('#quantity').value==='1'&&$('#send')!==null")
 E("$('#send').click()")
 assert E("requests.length===1")
 page.once('dialog',lambda dlg:dlg.accept())
 E("$('#send').click()")
 assert E("requests.length===2&&requests[0]===requests[1]")
 assert not errors,errors
 print("PASS • studio, smart sizes, preview, kits, images, layer groups, keyboard and confirmed raster reprint")
