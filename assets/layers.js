"use strict";
let selected=0, moving=null;
const imageCache=new Map();
const layerKinds=["Text","Icon","Logo","QR","Barcode","Box","Line","Oval"];
function layer(kind,props={}){
  return {group:0,curve:"Straight",kind,x:50,y:44,w:kind==="Text"?160:60,h:kind==="Text"?30:kind==="Line"?4:60,
    angle:0,hidden:false,locked:false,text:kind==="Text"?"Text":"1234",face:"Studio",symbol:"star",art:"",...props};
}
function validateLayers(items){
  if(!Array.isArray(items)||items.length>40)throw Error("Invalid layers");
  return items.map(v=>{
    v={group:0,curve:"Straight",...v};if(!Number.isSafeInteger(v.group)||v.group<0)throw Error("Invalid group");
    if(!["Straight","Top","Bottom","Circle"].includes(v.curve))throw Error("Invalid text curve");
    if(!layerKinds.includes(v.kind)||!Object.hasOwn(icons,v.symbol)||
      !["Studio","Oswald","Lora","serif","sans-serif","monospace","Imported",...Object.keys(faces)].includes(v.face)
      ||typeof v.text!=="string"||v.text.length>1000||typeof v.hidden!=="boolean"||typeof v.locked!=="boolean"||
      typeof v.art!=="string"||(v.art&&!/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(v.art)))
      throw Error("Invalid layer content");
    for(const [k,min,max] of [["x",0,100],["y",0,88],["w",1,2400],["h",1,88],["angle",-180,180]]){
      if(!Number.isFinite(v[k])||v[k]<min||v[k]>max)throw Error("Invalid layer dimensions");
    }
    return Object.fromEntries(Object.keys(layer(v.kind)).map(k=>[k,v[k]]));
  });
}
function setLayers(items,index=selected,rebuild=true){
  selected=Math.max(0,Math.min(index,items.length-1));
  edit("layers",items,rebuild);
}
function updateLayer(patch,rebuild=false){
  const v=d.layers[selected];
  if(!v || (v.locked && !("locked" in patch)))return;
  setLayers(d.layers.map((l,i)=>i===selected?{...l,...patch}:l),selected,rebuild);
  if(!rebuild && $(".stack .picked") && ("symbol" in patch || "text" in patch)){
    const active=d.layers[selected];
    $(".stack .picked").textContent=(selected+1)+" · "+active.kind+" "+(active.kind==="Icon"?active.symbol:active.text.slice(0,24));
  }
}
function convertLayers(){
  if(d.layers.length)return;
  try{
    const c=render(idx),w=c.width,pic=graphic(idx),pad=sidePad();
    const band=ornamental(d.border)?54:70,both=d.headline&&d.detail,sub=both?Math.min(d.sub,band-16):0;
    const slot=pic?pic.width+(d.headline||d.detail?10:0):0;
    const avail=w-2*pad-slot;
    const items=[];
    if(pic)items.push(layer(d.type,{symbol:d.symbol,art:d.art,text:d.code,w:pic.width,h:pic.height,
      x:100*(d.side==="Left"?pad+pic.width/2:w-pad-pic.width/2)/w}));
    const clamp=(a,x,b)=>Math.max(a,Math.min(b,x));
    function addText(text,h,y){
      const font=c.getContext("2d");font.font="700 "+h+"px "+d.face;
      const width=Math.max(12,Math.min(avail,Math.ceil(font.measureText(expand(text,idx)).width)+5));
      const left=pad+(d.side==="Left"?slot:0);
      const x=left+(d.align==="Left"?width/2:d.align==="Right"?avail-width/2:avail/2);
      items.push(layer("Text",{text,face:d.face,w:width,h:Math.round(h),x:clamp(0,(x+8*d.offset)*100/w,100),y:clamp(0,y+8*d.lift,88)}));
    }
    if(d.headline||d.detail)addText(d.headline||d.detail,(band-sub)*d.size/100,44-sub/2);
    if(both)addText(d.detail,sub,44+(band-sub)/2);
    remember();
    d={...d,layers:items,auto:"Fixed",length:Math.ceil(w/8)};
    selected=items.length-1;switchTab(4);refresh();
  }catch(e){notice(e.message)}
}
function addLayer(kind,props={}){
  if(d.layers.length>=40)return notice("Maximum 40 layers");
  const item=layer(kind,props);
  if(kind==="Barcode"&&!props.kind){item.w=220;item.h=70}
  item.w=Math.min(item.w,d.length*8-18);
  if(kind==="Text"&&!props.kind)item.y=22+(d.layers.length%3)*21;
  setLayers([...d.layers,item],d.layers.length);
}
function moveLayer(step){
  const items=d.layers.slice(),pos=selected+step;
  if(pos<0||pos>=items.length)return;
  items.splice(pos,0,...items.splice(selected,1));setLayers(items,pos);
}
function duplicateLayer(){
  const v=d.layers[selected];if(v.group)return duplicateGroup(v.group);addLayer(v.kind,{...v,x:Math.min(97,v.x+3),y:Math.min(80,v.y+6),locked:false});
}
function removeLayer(){
  if(d.layers.length===1)return notice("Keep one layer or return to Quick edit");
  setLayers(d.layers.filter((_,i)=>i!==selected),selected-1);
}
function exitLayers(){
  dialog("Return to the original layout?",'<p>This restores the quick layout and removes layer edits. Save a copy first to keep both versions.</p>'+btn("Return to quick layout","modal.close();edit('layers',[],true);switchTab(0)"));
}
function numberControl(k,title,min,max,step=1){
  return '<label>'+title+'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+Number(d.layers[selected][k].toFixed(2))+'" onchange="this.value=Math.max('+min+',Math.min('+max+',Number(this.value)));updateLayer({'+k+':+this.value})"></label>';
}
function layerPanel(){
  if(!d.layers.length){
    panel.innerHTML='<h2>Free layout</h2><p>Separate your text and artwork into layers. Move, resize, rotate and stack up to 40 items. Tape length becomes fixed. Check spacing after conversion.</p>'+btn("Edit as layers","convertLayers()","primary");
    return;
  }
  selected=Math.max(0,Math.min(selected,d.layers.length-1));
  const v=d.layers[selected];
  panel.innerHTML='<div class="layerTools">'+layerKinds.map(kind=>btn("+ "+kind,kind==="Logo"?"picture(true)":"addLayer(\'"+kind+"\')")).join("")+'</div>'+
    '<label><input type="checkbox" class="tick" '+(read("snap",false)?"checked":"")+' onchange="store(&quot;snap&quot;,this.checked);guides()"> Snap to mm grid & centers</label>'+
    '<p>Drag an item to move it. Drag its blue corner to resize.</p>'+btn("Select multiple · Group · Align","arrange()")+'<h3>Layers • front to back</h3><div class="stack">'+d.layers.map((l,i)=>
    btn((i+1)+" · "+l.kind+" "+esc(l.kind==="Icon"?l.symbol:l.kind==="Text"?l.text.slice(0,24):"")+(l.hidden?" · hidden":"")+(l.locked?" · locked":""),"selected="+i+";layerPanel();selectionBox()",selected===i?"picked":"")).reverse().join("")+'</div>'+
    grid(btn(v.locked?"Unlock":"Lock","updateLayer({locked:!d.layers[selected].locked},true)"),btn("Duplicate","duplicateLayer()"))+
    (v.locked?"":grid(btn(v.hidden?"Show":"Hide","updateLayer({hidden:!d.layers[selected].hidden},true)"),btn("Remove","removeLayer()"),btn("Bring forward","moveLayer(1)"),btn("Send backward","moveLayer(-1)"))+
    (["Text","QR","Barcode"].includes(v.kind)?'<label>'+v.kind+' content<input maxlength="300" value="'+esc(v.text)+'" oninput="updateLayer({text:this.value})" ></label>':"")+
    (v.kind==="Logo"?btn("Image studio","imageStudio(true)")+btn("Remove background","cleanImage(true)"):"")+
    (v.kind==="Text"?'<label>Text path<select onchange="updateLayer({curve:this.value},true)">'+["Straight","Top","Bottom","Circle"].map(k=>'<option '+(k===v.curve?"selected":"")+'>'+k+'</option>').join("")+'</select></label>':"")+
    (v.kind==="Text"?btn("Font · "+esc(faces[v.face]||v.face),"chooseFace(true)"):"")+
    grid(numberControl("x","Center X (%)",0,100,.25),numberControl("y","Center Y (dots)",0,88),numberControl("w","Width (dots)",1,2400),numberControl("h","Height (dots)",1,88),numberControl("angle","Rotation (°)",-180,180),btn("Center","updateLayer({x:50,y:44},true)"))+
    (v.kind==="Icon"?artPicker(true):""))+
    btn("Return to quick layout","exitLayers()");
  if(v.kind==="Icon"&&!v.locked)searchIcons("");
  const list=$(".stack"),active=list.querySelector(".picked");
  list.scrollTop=Math.max(0,active.offsetTop-list.offsetTop-list.clientHeight/2);
}
function drawLayers(x,w,n){
  for(const l of d.layers){
    if(l.hidden)continue;
    const cx=w*l.x/100,cy=l.y,r=l.angle*Math.PI/180;
    const dx=(Math.abs(Math.cos(r))*l.w+Math.abs(Math.sin(r))*l.h)/2;
    const dy=(Math.abs(Math.sin(r))*l.w+Math.abs(Math.cos(r))*l.h)/2;
    if(cx-dx<-.01||cx+dx>w+.01||cy-dy<-.01||cy+dy>88.01)clipped=true;
    x.save();
    try{
      x.translate(cx,cy);x.rotate(r);x.fillStyle=x.strokeStyle="black";x.lineWidth=2;
      const a=-l.w/2,b=-l.h/2;
      if(l.kind==="Text"){
        const t=expand(l.text,n);
        if(!t.trim())continue;
        if(l.face==="Imported"&&(!d.custom||fontLoading||fontSource!==d.custom))throw Error("Load your imported typeface");
        x.font="700 "+l.h+"px "+l.face;
        x.letterSpacing=d.tracking+"px";
        if(l.curve&&l.curve!=="Straight"){bendText(x,l,t);continue}
        const m=x.measureText(t),mw=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,mh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
        const s=Math.min(1,l.w/Math.max(mw,1),l.h/Math.max(mh,1));
        x.canvas.minText=Math.min(x.canvas.minText,s*l.h);
        if(s*l.h<9)clipped=true;
        x.scale(s,s);x.fillText(t,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
      }else if(l.kind==="Line")x.fillRect(a,b,l.w,l.h);
      else if(l.kind==="Box")x.strokeRect(a+1,b+1,l.w-2,l.h-2);
      else if(l.kind==="Oval"){x.beginPath();x.ellipse(0,0,Math.max(.5,-a-1),Math.max(.5,-b-1),0,0,7);x.stroke()}
      else if(l.kind==="Icon"){
        const size=Math.min(l.h,l.w);x.translate(-size/2,-size/2);paintSymbol(x,l.symbol,size);
      }else if(l.kind==="Logo"){
        if(!imageCache.has(l.art)){
          const img=new Image();img.onload=refresh;img.onerror=refresh;img.src=l.art;
          if(imageCache.size>60)imageCache.delete(imageCache.keys().next().value);
          imageCache.set(l.art,img);
        }
        const img=imageCache.get(l.art);
        if(!img.naturalWidth)throw Error("Waiting for image");
        const c=bitmap(Math.round(l.w)||1,Math.round(l.h)||1),g=c.getContext("2d");
        g.fillStyle="white";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);mono(c,d.threshold,d.dither==="On");
        const mask=g.getImageData(0,0,c.width,c.height);
        for(let i=0;i<mask.data.length;i+=4)if(mask.data[i]===255)mask.data[i+3]=0;
        g.putImageData(mask,0,0);x.drawImage(c,a,b,l.w,l.h);
      }else{
        const old=d;
        let img;
        try{d={...old,type:l.kind,code:l.text,scale:100};img=graphic(n)}finally{d=old}
        const scale=Math.min(l.w/img.width,l.h/img.height);
        if(scale<.99||l.angle%90)clipped=true;
        const iw=l.kind==="QR"?img.width:img.width*Math.max(1,Math.floor(l.w/img.width)),ih=l.kind==="QR"?img.height:l.h;
        x.imageSmoothingEnabled=false;x.drawImage(img,Math.round(-iw/2),Math.round(-ih/2),iw,ih);
      }
    }finally{x.restore()}
  }
}
function tapeFrame(){
  const box=tape.getBoundingClientRect(),s=Math.min(box.width/tape.width,box.height/96);
  return {s,left:box.left+(box.width-s*tape.width)/2,top:box.top+(box.height-s*96)/2};
}
function selectionBox(){
  guides();
  const el=$("#selection"),l=d.layers[selected];
  el.hidden=tab!==4||!l||l.hidden||tape.style.visibility==="hidden";
  if(el.hidden)return;
  const r=tapeFrame(),m=$(".mat").getBoundingClientRect();
  el.classList.toggle("mirrored",d.flip==="On");el.classList.toggle("turned",d.rotate==="On");el.classList.toggle("locked",l.locked);
  const fx=(d.flip==="On")!==(d.rotate==="On"),fy=d.rotate==="On";
  Object.assign(el.style,{left:(r.left-m.left+r.s*profile().shift+r.s*tape.width*(fx?100-l.x:l.x)/100)+"px",top:(r.top-m.top+r.s*(fy?88-l.y:l.y))+"px",width:l.w*r.s+"px",height:l.h*r.s+"px",transform:"translate(-50%,-50%) rotate("+(fx!==fy?-l.angle:l.angle)+"deg)"});
}
function tapePoint(e){
  const r=tapeFrame(),x=(e.clientX-r.left)/r.s-profile().shift,y=(e.clientY-r.top)/r.s;
  return [(d.flip==="On")!==(d.rotate==="On")?tape.width-x:x,d.rotate==="On"?88-y:y];
}
function beginMove(e){
  const [x,y]=tapePoint(e);
  const order=d.layers.map((_,i)=>i).reverse();
  if(tab===4)order.unshift(selected);
  for(const i of order){
    const l=d.layers[i],dx=x-l.x*tape.width/100,dy=y-l.y,r=l.angle*Math.PI/180;
    if(l.hidden||l.locked)continue;
    const u=dx*Math.cos(r)+dy*Math.sin(r),v=-dx*Math.sin(r)+dy*Math.cos(r);
    if(tab===4 && i===selected && Math.abs(u-l.w/2)<8 && Math.abs(v-l.h/2)<8){
      moving={x,y,l,resize:true};remember();tape.setPointerCapture(e.pointerId);return;
    }
    if(Math.abs(u)>l.w/2+2||Math.abs(v)>l.h/2+2)continue;
    selected=i;moving={x,y,l,original:d.layers};remember();tape.setPointerCapture(e.pointerId);switchTab(4);return;
  }
}
function doMove(e){
  const [x,y]=tapePoint(e),l=moving.l;
  const item={...l,x:Math.max(0,Math.min(100,l.x+100*(x-moving.x)/tape.width)),y:Math.max(0,Math.min(88,Math.round(l.y+y-moving.y)))};
  if(!moving.resize&&read("snap",false))snapItem(item);
  if(moving.resize){
    const a=l.angle*Math.PI/180,dx=x-moving.x,dy=y-moving.y;
    item.x=l.x;item.y=l.y;
    item.w=Math.min(2400,Math.max(2,Math.round(l.w+2*(dx*Math.cos(a)+dy*Math.sin(a)))));
    item.h=Math.min(88,Math.max(2,Math.round(l.h+2*(dy*Math.cos(a)-dx*Math.sin(a)))));
  }
  if(l.group&&!moving.resize){d={...d,layers:shiftGroup(moving.original,l.group,item.x-l.x,item.y-l.y)}}else d={...d,layers:d.layers.map((v,i)=>i===selected?item:v)};refresh();
}
