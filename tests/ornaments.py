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
 E('frameGallery()')
 E("$('#body button').click()")
 assert E("$('#group').value==='Ornate' && $('#matches').textContent==='28 matches'")
 E("$('#moreCards').click()")
 assert E("$('#cards').children.length===28")
 E("modal.close();frameGallery()")
 assert E("$('.frames').children.length===29")
 page.screenshot(path='out/frames.png')
 E("$('.frames button:nth-child(6)').click()")
 assert E("d.border==='Art Deco'")
 E("travel(past,future)")
 assert E("d.border==='Round'")
 for n in [12,60,300]:
  assert E("""(n)=>new Set(borders.map(border=>{d={...base,length:n,headline:'A',detail:'',type:'None',border};return raster(render(0))})).size""",n)>=500
 for n in [48,54,70]:
  assert E("""(n)=>new Set(woodcuts.map(symbol=>{load({headline:'',detail:'',symbol,border:'None',scale:Math.round(n/70*100)});return raster(render(0))})).size""",n)==30
 E("""()=>{
 window.samples=[];
 for(const [name,v] of starters.slice(0,editions.length)){
   load({...v,strain:'Blue Dream',kind:'Hybrid',brand:'Sample Brand',terps:'Citrus • Pine',weight:'Net weight',lot:'A-12',harvest:'Oct 2026'});
   const c=render(0);
   if(clipped)throw Error(name);
   samples.push(c);
 }
 }""")
 for name,expr in [('editions','samples'),('art','woodcuts'),('borders','borders')]:
  url=E("""(expr)=>{const items={samples,woodcuts,borders}[expr];
  const art=typeof items[0]==='string'&&items[0].startsWith('cannabis-');
  const frame=typeof items[0]==='string'&&!art;
  const cols=art?6:frame?3:2,sw=art?136:frame?330:634,sh=art?134:frame?112:105;
  const sheet=bitmap(cols*sw,Math.ceil(items.length/cols)*sh),g=sheet.getContext('2d');
  g.fillStyle='#f2f1e9';g.fillRect(0,0,sheet.width,sheet.height);g.imageSmoothingEnabled=false;
  items.forEach((v,i)=>{
    let c=v;
    if(art){c=bitmap(100,100);let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,100,100);paintSymbol(ctx,v,100);mono(c,128,false)}
    if(frame){d={...base,length:38,headline:'',detail:'',type:'None',layers:[layer('Line',{hidden:true})],border:v};c=render(0)}
    let x=(i%cols+.5)*sw,y=Math.floor(i/cols)*sh;
    g.drawImage(c,x-c.width/2,y+4);
    if(art||frame){g.fillStyle='#142d28';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(v.replace('cannabis-engraved-',''),x,y+sh-9)}
  });
  return sheet.toDataURL()
 }""",expr)
  Path("out/"+name+".png").write_bytes(base64.b64decode(url.split(",")[1]))
 assert not errors,errors
 print("Ornament tests passed")
