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
 E("switchTab(1);themeIcons([...document.querySelectorAll('.chips button')].find(b=>b.textContent==='Comedy'))")
 print(E("$('#foundArt').textContent"))
 page.select_option('#family','Animals')
 page.select_option('#actor','cat')
 page.select_option('#look','sleepy')
 assert E("$('.tiles').childElementCount===8")
 E("$('.tiles button').click()")
 assert E("d.symbol.startsWith('comic-cat-sleepy-')")
 E("convertLayers();selected=0;layerPanel();themeIcons([...document.querySelectorAll('.chips button')].find(b=>b.textContent==='Comedy'))")
 page.select_option('#actor','coffee')
 page.select_option('#look','shocked')
 E("$('.tiles button').click()")
 assert E("d.layers[0].symbol.startsWith('comic-coffee-shocked-')")
 report=E("""()=>{
 const sheet=bitmap(8*110,8*108),ctx=sheet.getContext('2d');
 ctx.fillStyle='#f3f3ef';ctx.fillRect(0,0,sheet.width,sheet.height);
 const unique=new Set(),tile=bitmap(70,70),g=tile.getContext('2d',{willReadFrequently:true});
 for(const [i,key] of comicKeys.entries()){
 g.fillStyle='white';g.fillRect(0,0,70,70);paintSymbol(g,key,70);mono(tile,128,false);
 const raw=g.getImageData(0,0,70,70).data;
 let bits='';
 for(let j=0;j<raw.length;j+=4)bits+=raw[j]?'0':'1';
 unique.add(bits);
 if(i<64){
  const x=(i%8)*110,y=Math.floor(i/8)*108;
  ctx.drawImage(tile,x+20,y+8);
  ctx.fillStyle='#142d28';ctx.textAlign='center';ctx.font='bold 13px sans-serif';
  ctx.fillText(key.split('-')[1],x+55,y+96);
 }
 }
 return [unique.size,sheet.toDataURL()];
 }""")
 print(report[0],"distinct comics")
 Path("out/comedy.png").write_bytes(base64.b64decode(report[1].split(',')[1]))
 assert report[0]>=10000
 assert not errors,errors
