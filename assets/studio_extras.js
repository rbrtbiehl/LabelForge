"use strict";
function fullPreview(){
  try{
    const c=render(idx);
    dialog("Preview · "+(c.width/8)+" × 12 mm",'<div id="fullPreview"><div></div></div>'+btn("Actual size · Calibrate","actualSize()")+grid(btn("Fit","zoomPreview(0)"),btn("2×","zoomPreview(2)"),btn("4×","zoomPreview(4)")));
    $("#fullPreview div").append(c);
  }catch(e){notice(e.message)}
}
function zoomPreview(n){
  const c=$("#fullPreview canvas");
  c.style.maxWidth=n?"none":"100%";c.style.width=n?n*c.width+"px":"100%";
}
function guides(){
  const box=tapeFrame(),mat=$(".mat").getBoundingClientRect(),r=$(".ruler");
  const mm=box.s*8,w=box.s*tape.width;
  r.style.width=w+"px";r.style.setProperty("--mm",mm+"px");
  const gap=Math.max(5,Math.ceil(32/mm/5)*5);
  r.replaceChildren();
  if(mm>0)for(let n=0;n*mm<w-16;n+=gap){
    const i=document.createElement("span");i.style.left=n*mm+"px";i.textContent=n;r.append(i);
  }
  const grid=$("#guides");
  grid.hidden=tab!==4||!read("snap",false)||!d.layers.length;
  if(!grid.hidden)Object.assign(grid.style,{left:box.left-mat.left+"px",top:box.top-mat.top+"px",width:w+"px",height:88*box.s+"px",backgroundSize:mm+"px "+mm+"px"});
}
function snapItem(v){
  const nearest=(p,others)=>others.sort((a,b)=>Math.abs(a-p)-Math.abs(b-p)).find(x=>Math.abs(x-p)<=3)??Math.round(p/8)*8;
  const items=d.layers.filter((l,i)=>i!==selected&&!l.hidden);
  const w=tape.width;
  v.x=Math.max(0,Math.min(100,100*nearest(v.x*w/100,[w/2,v.w/2,w-v.w/2,...items.map(l=>l.x*w/100)])/w));
  v.y=Math.max(0,Math.min(88,nearest(v.y,[44,v.h/2,88-v.h/2,...items.map(l=>l.y)])));
}
function bendText(x,l,t){
  const span=(l.curve==="Circle"?2:1)*Math.PI,sign=l.curve==="Bottom"?-1:1;
  const letters=Array.from(t);
  let size=Math.min(32,l.h/(span>4?3.2:2.2)),radius;
  for(;size>=8;size--){
    x.font="700 "+size+"px "+l.face;
    radius=Math.min(l.w/2,l.h/(span>4?2:1))-size*.78;
    if(radius*span>=letters.reduce((sum,c)=>sum+x.measureText(c).width,0))break;
  }
  if(size<8)throw Error("Curve too small. Enlarge the layer or shorten text.");
  const step=c=>x.measureText(c).width/radius;
  let angle=-letters.reduce((sum,c)=>sum+step(c),0)/2;
  x.textAlign="center";x.textBaseline="middle";
  for(const c of letters){
    const arc=step(c),a=sign*(angle+arc/2);
    x.save();x.translate(radius*Math.sin(a)*sign,sign*((span>4?0:radius/2)-radius*Math.cos(a)));
    x.rotate(a);x.fillText(c,0,0);x.restore();angle+=arc;
  }
}
function cleanImage(layerMode){
  const source=layerMode?d.layers[selected].art:d.art;
  if(!source)return notice("Choose a logo first");
  const img=new Image();
  dialog("Remove background",'<p>Removes connected edge pixels similar to the upper-left corner. Adjust tolerance to protect the subject.</p><label>Tolerance<input id="tolerance" type="range" min="0" max="255" value="45"></label><div id="cutout"></div>'+btn("Apply","applyCutout()","primary"));
  img.onload=()=>{
    if(!$("#cutout"))return;
    const c=bitmap(img.width,img.height),ctx=c.getContext("2d");
    $("#cutout").append(c);
    const draw=()=>{
      ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(img,0,0);
      const p=ctx.getImageData(0,0,c.width,c.height),a=p.data,w=c.width,N=a.length/4;
      const pending=[0],seen=new Uint8Array(N),tol=Number($("#tolerance").value);
      while(pending.length){
        const n=pending.pop(),i=4*n;
        if(seen[n])continue;
        seen[n]=1;
        if(a[i+3]&&Math.max(...[0,1,2].map(k=>Math.abs(a[i+k]-a[k])))>tol)continue;
        a[i+3]=0;
        if(n%w)pending.push(n-1);
        if(n%w<w-1)pending.push(n+1);
        if(n>=w)pending.push(n-w);
        if(n+w<N)pending.push(n+w);
      }
      ctx.putImageData(p,0,0);
    };
    $("#tolerance").oninput=draw;draw();
  };
  img.src=source;
  window.applyCutout=()=>{
    const c=$("#cutout canvas");if(!c)return;
    modal.close();
    if(layerMode)updateLayer({art:c.toDataURL()},true);else edit("art",c.toDataURL(),true);
  };
}
function exportMenu(){
  dialog("Export & system printers",'<p>Full resolution. PDF and SVG preserve the dot pattern. Scale proportionally for other tape widths and use the printer’s own driver.</p><label>Output width<select id="mediaWidth">'+[12,6,9,14,15,18,24,30,40,50].map(n=>'<option value="'+n+'">'+n+' mm</option>').join("")+'</select></label>'+
    grid(btn("PDF","vectorFile('pdf')"),btn("SVG","vectorFile('svg')"))+btn("PNG · original pixels","png()")+
    (native?.exportFile?"<p>Raw thermal files · 96 dots across, 203 dpi, current label only. Verify media and driver before use.</p>"+grid(btn("Zebra ZPL","thermalFile(\x27zpl\x27)"),btn("ESC/POS raster","thermalFile(\x27bin\x27)")):"")+
    (native?.systemPrint?'<h3>System printer · current label only</h3><p>Use a driver installed on this device. Check the paper size and copies in the system dialog. This bypasses the Bluetooth queue.</p><div id="systemPreview"></div>'+btn("Review system print","systemReview()"):""));
}
function vectorFile(fmt){
  try{
    const c=render(idx),w=c.width,h=c.height,mm=Number($("#mediaWidth").value),length=w*mm/h;
    const a=c.getContext("2d").getImageData(0,0,w,h).data;
    let path="";
    for(let y=0;y<h;y++)for(let x=0;x<w;){
      if(a[(y*w+x)*4]){x++;continue}
      const left=x;
      while(x<w&&!a[(y*w+x)*4])x++;
      path+="M"+left+" "+y+"h"+(x-left)+"v1H"+left+"Z";
    }
    const text=fmt==="svg"?'<svg xmlns="http://www.w3.org/2000/svg" width="'+length+'mm" height="'+mm+'mm" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'"/></svg>':labelPDF(a,w,h,mm);
    native.exportFile(btoa(text),fmt);
  }catch(e){notice(e.message)}
}
function labelPDF(p,w,h,mm){
  const scale=mm*72/25.4/h,W=(w*scale).toFixed(5),H=(h*scale).toFixed(5);
  let hex="";
  for(let y=0;y<h;y++)for(let x=0;x<w;x+=8){
    let n=0;for(let i=0;i<8;i++)n=n*2+Number(x+i>=w||p[4*(y*w+x+i)]>0);
    hex+=n.toString(16).padStart(2,"0");
  }
  const body='q '+W+' 0 0 '+H+' 0 0 cm /Label Do Q\n';
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Label 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceGray /BitsPerComponent 1 /Filter /ASCIIHexDecode /Length '+(hex.length+1)+' >>\nstream\n'+hex+'>\nendstream',
    '<< /Length '+body.length+' >>\nstream\n'+body+'endstream'];
  let file='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
  objects.forEach((obj,i)=>{xref+=String(file.length).padStart(10,"0")+' 00000 n \n';file+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});
  return file+xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+file.length+'\n%%EOF\n';
}

function systemReview(){
  if(busy||checkingDevice)return notice("Wait for printer");
  try{
    if(!fontsReady||productKeys(d).some(k=>!d[k]?.trim()))throw Error("Check fonts and product details");
    const c=render(idx),raw=raster(c);
    if(clipped||!atob(raw).split("").some(b=>b.charCodeAt(0)))throw Error("Check for clipping or a blank label");
    const mm=Number($("#mediaWidth").value),length=mm*c.width/96;
    dialog("Review current label",'<p>'+length.toFixed(1)+' × '+mm+' mm · Check the size in your printer driver.</p><div id="proof"></div><button id="sendSystem" class="wide primary">Open system print dialog</button>');
    $("#proof").append(c);
    $("#sendSystem").onclick=e=>{
      if(!modal.open||busy||checkingDevice||e.currentTarget.disabled)return;
      const record=[{raw}];
      const previous=read("lastSystem",null),key=jobKey(record);
      if(previous===key&&!confirm("You already opened this artwork for printing. Check the output before continuing."))return;
      if(!store("lastSystem",key))return;
      e.currentTarget.disabled=true;
      const data=native.linux?c.toDataURL().split(",")[1]:btoa(labelPDF(c.getContext("2d").getImageData(0,0,c.width,96).data,c.width,96,mm));
      modal.close();native.systemPrint(data,mm,c.width);
    };
  }catch(e){notice(e.message)}
}
