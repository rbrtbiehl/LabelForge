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
 report=E("""()=>{
  const c=bitmap(70,70),x=c.getContext("2d",{willReadFrequently:true});
  const seen=new Set(),leaves=new Set(),empty=[];
  for(const key of Object.keys(icons)){
    x.fillStyle="white";x.fillRect(0,0,70,70);x.fillStyle="black";paintSymbol(x,key,70);
    const data=x.getImageData(0,0,70,70).data;
    let bits=0,byte=0,bytes=[];
    for(let i=0;i<data.length;i+=4){
      byte=byte*2+(data[i]<128?1:0);
      if(++bits===8){bytes.push(byte);bits=byte=0}
    }
    bytes.push(byte);
    if(!bytes.some(Boolean))empty.push(key);
    const mark=String.fromCharCode(...bytes);
    seen.add(mark);
    if(botanical.includes(key))leaves.add(mark)
  }
  const counts={};
  for(const [name,v,g="Essentials"] of starters)counts[g]=(counts[g]||0)+1;
  return {distinct:seen.size,botanical:leaves.size,empty,counts,fonts:Object.keys(faces).length+3,icons:Object.keys(icons).length}
 }""")
 print(report,flush=True)
 Path('out/catalog.json').write_text(json.dumps(report,indent=2))
 assert not report['empty'] and report['distinct']>=10000 and report['botanical']>=70 and report['fonts']>=150
 E("switchTab(1);themeIcons([...document.querySelectorAll('.chips button')].find(b=>b.textContent==='Cannabis'));more()")
 page.screenshot(path='out/marks.png',full_page=True)
 E("load({headline:'GEAR',detail:'CAMERA 01',symbol:'camera'});convertLayers()")
 assert E('d.layers.length===3&&!clipped')
 assert E('''(()=>{const c=bitmap(450,80),ctx=c.getContext('2d',{willReadFrequently:true});
    const all=['Studio','Lora','Oswald',...Object.keys(faces)];
    const prints=new Set();
    for(const face of all){
       ctx.clearRect(0,0,450,80);ctx.font='700 40px '+face;
       ctx.fillText('Abcd 123',1,53);
       if(!ctx.getImageData(0,0,450,80).data.some(Boolean))return false;
       prints.add(c.toDataURL());
    }
    return prints.size===all.length;})()''')
 x,y=E("(()=>{const box=$('#selection').getBoundingClientRect();return [box.right,box.bottom]})()")
 width=E('d.layers[selected].w')
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+8,y+2,steps=4);page.mouse.up()
 assert E('d.layers[selected].w')>width
 E('travel(past,future)')
 E("addLayer('Line');updateLayer({x:70,w:70,y:78,h:2});addLayer('Icon');updateLayer({symbol:'star',x:89,y:44,w:44,h:44},true)")
 page.screenshot(path='out/stack.png')
 assert E("!clipped")
 x,y=E("(()=>{let f=tapeFrame();return [f.left+f.s*480*.89,f.top+f.s*44]})()")
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-35,y+5,steps=5);page.mouse.up()
 assert E("selected===4 && d.layers[4].x<89")
 E("travel(past,future)")
 assert E('d.layers[4].x===89')
 E("travel(future,past);moveLayer(-1);updateLayer({locked:true});updateLayer({symbol:'heart'})")
 assert E("d.layers[3].symbol==='star'")
 E("updateLayer({locked:false});duplicateLayer();removeLayer();review()")
 assert E("modal.open"),E("$('#toast').textContent")
 E("modal.close();backup()")
 page.wait_for_function('()=>!!window.data')
 data=base64.b64decode(E('window.data'))
 E("load({});$('#file').click=()=>{};restore()")
 page.set_input_files('#file',{'name':'saved.json','mimeType':'application/json','buffer':data})
 page.wait_for_function("()=>shelf.length===1")
 E("load(shelf[0])")
 assert E("d.layers.length===5&&tab===4")
 for w in [320,390,768,1100]:
  page.set_viewport_size({'width':w,'height':900})
  for t in [0,2,3,4]:
   E(f'switchTab({t})')
   assert E('document.documentElement.scrollWidth')<=w,(w,t)
 E("addLayer('Text');updateLayer({text:'{strain}',x:5,w:250});review()")
 assert not E("modal.open")
 E("edit('strain','Sample');review()")
 assert not E("modal.open")
 E("updateLayer({x:50});review()")
 assert E("modal.open")
 E("modal.close();openTemplates('Kitchen');$('#query').value='Spice jar';gallery();$('#cards button').click()")
 assert E("!d.layers.length && !productKeys(d).length")
 E("travel(past,future)")
 assert E("d.layers.length===6")
 E("load({headline:'A',detail:'',type:'None'});convertLayers();addLayer('QR');review()")
 assert E("modal.open")
 E("modal.close();removeLayer();addLayer('Barcode');review()")
 assert E("modal.open"),E("$('#toast').textContent")
 E("modal.close();removeLayer();addLayer('Box');addLayer('Oval');updateLayer({angle:30,w:40,h:20});review()")
 assert E("modal.open")
 E("modal.close();openTemplates()")
 assert E("new Set([...document.querySelectorAll('.card')].map(b=>starters.find(t=>t[0]===b.textContent)[2]||'Essentials')).size")>=12
 page.screenshot(path="out/categories.png")
 assert not errors,errors
 print('EDITOR PASS')
