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
 for group in ["Psychedelic","Edibles","Rosin jars"]:
  E("group=>openTemplates(group)",group)
  assert E("$('#matches').textContent==='12 matches'")
  E("modal.close()")
  data=E("""group=>{
    const rows=starters.filter(s=>s[2]===group),sheet=bitmap(1400,660),ctx=sheet.getContext('2d');
    ctx.fillStyle="#eceee7";ctx.fillRect(0,0,1400,660);
    for(const [i,[name,v]] of rows.entries()){
      validateLayers(v.layers);
      load(v);
      if(productKeys(d).length){review();if(modal.open)throw Error('Missing fields accepted')}
      load({...v,brand:"Sample Brand",strain:"Blue Dream",weight:"Net wt.",lot:"A12",flavor:"Citrus",pressed:"Oct 2026",terps:"Citrus • Pine",piece:"— mg",total:"— mg"});
      const c=render(0);if(clipped)throw Error(name);
      raster(c);ctx.drawImage(c,Math.round((i%2+.5)*700-c.width/2),Math.floor(i/2)*110+7);
    }
    return sheet.toDataURL();
  }""",group)
  Path('out/'+group.lower().replace(' ','-')+'.png').write_bytes(base64.b64decode(data.split(',')[1]))
 assert not errors,errors
 print('Collections passed')
