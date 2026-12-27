"use strict";
function proMenu(){
  dialog("Design studio",'<p>12 mm continuous tape · '+esc(d.name||d.headline||"Untitled")+'</p>'+
    grid(btn("Smart layout","smartLayout()","primary"),btn("Inspect print","inspectDraft()"),
         btn("Brand kits","brandKits()"),btn("Actual size","actualSize()"),
         btn("Confirmed reprints","reprints()"),btn("Matching sets","matchingSets()"),
         btn("Arrange layers",d.layers.length?"arrange()":"modal.close();switchTab(4)"),
         btn("Image studio",d.layers.length?"modal.close();switchTab(4)":"imageStudio(false)"))+
    '<details class="proCard"><summary>Keyboard shortcuts</summary><p>Ctrl / ⌘ + S saves, O opens Designs, P opens review, Z undoes and Shift + Z redoes. In Layers use Ctrl + D to duplicate and arrows to nudge by one dot. Hold Shift for eight dots.</p></details>'+btn("Workspaces & packs","workspaces()")+btn("Help & how-to","helpMenu()"));
}
function trial(obj,fn){
  const original=d,flag=clipped;
  try{d=obj;return fn()}finally{d=original;clipped=flag}
}
function proofs(obj){
  return trial(obj,()=>{
    if(total()>50)throw Error("Choose up to 50 labels");
    return Array.from({length:total()/d.repeat},(_,i)=>{
      const c=render(i*d.repeat);
      if(clipped)throw Error("Check edges on label "+(i+1));
      return c;
    });
  });
}
function layoutProposal(title,obj,canvases){
  const card=document.createElement("button");
  card.className="wide proCard";
  const sizes=canvases.map(c=>c.width/8);
  card.append(title+" · "+Math.max(...sizes)+" mm"+(sizes.length>1?" max":""),canvases[0]);
  card.onclick=()=>load(obj);
  $("#choices").append(card);
}
function smartLayout(){
  dialog("Smart layout",'<p>Choose a preview to apply. Changes can be undone. Lengths exclude printer feed. All batch rows are checked for fit.</p><div id="choices"></div>');
  const add=(label,obj)=>{try{layoutProposal(label,obj,proofs(obj))}catch{}};
  if(d.layers.length){
    const items=d.layers.filter(l=>!l.hidden&&!l.locked);
    if(items.length){
      const boxes=items.map(bounds),left=Math.min(...boxes.map(b=>b.x-b.w/2)),right=Math.max(...boxes.map(b=>b.x+b.w/2));
      const shift=(d.length*8-left-right)/2;
      add("Center unlocked artwork",{...d,layers:d.layers.map(l=>items.includes(l)?{...l,x:l.x+shift*100/(8*d.length)}:l)});
      const pad=ornamental(d.border)?24:12;
      const length=Math.max(12,Math.ceil((right-left+2*pad)/8));
      if(length<=300&&items.length===d.layers.length)add("Trim empty ends",{...d,length,layers:d.layers.map(l=>({...l,x:(l.x*d.length*8/100-left+pad)*100/(length*8)}))});
    }
  }else{
    const balanced={...d,align:"Center",offset:0,lift:0,margin:3,sub:23,size:96,tracking:0,scale:85,auto:"Fit content"};
    add("Balanced",balanced);
    add("Large print",{...balanced,border:"None",size:100,sub:30,scale:100});
    add("Framed",{...balanced,border:"Double",side:"Right",margin:4});
    const compact={...balanced,margin:2,sub:18,size:70,scale:68,auto:"Fixed"};
    // Find the shortest integral mm length that keeps text at least 14 dots high.
    let lo=12,hi=300,best;
    while(lo<=hi){
      const length=Math.floor((lo+hi)/2),v={...compact,length};
      try{
        trial(v,()=>{for(let i=0;i<total();i+=d.repeat){
          if(total()>50)throw Error();
          const c=render(i);if(clipped||c.minText<14)throw Error();
        }});
        best=v;hi=length-1;
      }catch{lo=length+1}
    }
    if(best)add("Shortest · 14 dot minimum",best);
  }
  if(!$("#choices").children.length)$("#choices").textContent="No safe fit. Check locked layers, codes, text length and artwork.";
}
function inspectTape(c){
  const w=c.width,p=c.getContext("2d").getImageData(0,0,w,88).data;
  let ink=0,fine=0,edge=0;
  const black=i=>p[i*4]<128;
  for(let i=0;i<w*88;i++)if(black(i)){
    ink++;
    const x=i%w;
    if(x<2||x>=w-2||i<w*2||i>=w*86)edge++;
    else if((!black(i-1)&&!black(i+1))||(!black(i-w)&&!black(i+w)))fine++;
  }
  const warnings=[];
  if(!ink||ink===w*88)warnings.push("No visible contrast");
  if(ink>w*88*.65)warnings.push("Heavy black coverage");
  if(fine>Math.max(12,ink*.06))warnings.push("Fine one-dot details may break up");
  if(edge&&d.tone==="Black on white")warnings.push("Ink close to tape edge");
  if(c.minText<14)warnings.push("Small lettering below 14 dots");
  const visible=d.layers.filter(l=>!l.hidden);
  if((!d.layers.length&&["QR","Barcode"].includes(d.type))||visible.some(l=>["QR","Barcode"].includes(l.kind)))
    warnings.push("Scan one sample first. Check code margins and contrast");
  const boxes=visible.filter(l=>!["Box","Line","Oval"].includes(l.kind)).map(bounds);
  if(boxes.some((a,i)=>boxes.slice(i+1).some(b=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2)))
    warnings.push("Layer bounds overlap. Check readability");
  return warnings;
}
function qualityReport(items){
  const lines=items.flatMap((v,i)=>(v.issues||[]).map(w=>"Label "+(i+1)+" · "+esc(w)));
  $("#quality").innerHTML='<details '+(lines.length?"open":"")+'><summary>'+ (lines.length?lines.length+" print checks":items.every(v=>v.issues)?"No obvious print issues":"Archived artwork · inspect visually")+'</summary><p>'+lines.join("<br>")+'</p>Inspect one strip before a batch.</details>';
}
function inspectDraft(){
  try{
    const items=proofs(d).map(c=>({issues:inspectTape(c)}));
    dialog("Print inspection",'<div id="quality"></div>'+btn("Smart layout","smartLayout()"));
    qualityReport(items);
  }catch(e){notice(e.message)}
}
function actualSize(){
  try{
    const c=render(idx),scale=read("screenMM",3.78);
    dialog("Actual size",'<p>Match the bar to 20 mm on a ruler. Recalibrate after changing screen or zoom. Scroll to see long labels.</p><div style="overflow:auto"><div id="reference"></div></div><label>Pixels per mm<input type="range" min="1" max="12" step=".01" id="dpi" value="'+scale+'"></label><div id="actual"></div><p>'+c.width/8+' × 12 mm</p>'+btn("Save calibration","store(\'screenMM\',+$(\'#dpi\').value);modal.close()"));
    $("#actual").append(c);
    const slider=$("#dpi");
    slider.oninput=()=>{$("#reference").style.width=20*slider.value+"px";c.style.width=c.width/8*slider.value+"px"};
    slider.oninput();
  }catch(e){notice(e.message)}
}

function bounds(l){
  const a=l.angle*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  return {x:l.x*d.length*.08,y:l.y,w:l.w*c+l.h*s,h:l.h*c+l.w*s};
}
function shiftGroup(items,id,dx,dy){
  const group=items.filter(l=>l.group===id);
  if(group.some(l=>l.locked))return items;
  const boxes=group.map(bounds),factor=100/(d.length*8);
  dx=Math.max(...boxes.map(b=>(b.w/2-b.x)*factor),Math.min(dx,...boxes.map(b=>100-(b.x+b.w/2)*factor)));
  dy=Math.max(...boxes.map(b=>b.h/2-b.y),Math.min(dy,...boxes.map(b=>88-b.y-b.h/2)));
  return items.map(l=>l.group===id?{...l,x:l.x+dx,y:l.y+dy}:l);
}
function duplicateGroup(group){
  arrange(d.layers.map((l,i)=>l.group===group?i:-1));
  arrangeAction("copy");
}
function arrange(ids){
  const active=d.layers[selected];
  dialog("Arrange layers",'<p>Select unlocked objects. Grouped items move together when dragged. Alignment uses rotated bounds.</p>'+
    grid(...["Group","Ungroup","Duplicate","Left","Center X","Right","Top","Center Y","Bottom","Space X","Space Y"].map((name,i)=>btn(name,"arrangeAction('"+["group","ungroup","copy","left","x","right","top","y","bottom","sx","sy"][i]+"')")))+
    d.layers.map((l,i)=>'<label><input type="checkbox" class="tick targetLayer" value="'+i+'" '+(l.locked?"disabled":(ids?ids.includes(i):selected===i||active?.group&&active.group===l.group)?"checked":"")+'> '+(i+1)+" · "+l.kind+" "+esc(l.kind==="Text"?l.text.slice(0,25):"")+(l.group?" · G"+l.group:"")+(l.locked?" · locked":"")+'</label>').join(""));
}
function arrangeAction(action){
  const ids=Array.from(document.querySelectorAll(".targetLayer:checked"),el=>+el.value);
  if(ids.length<(action==="copy"||action==="ungroup"?1:action.startsWith("s")?3:2))return notice("Select more unlocked layers");
  const items=d.layers.map(l=>({...l})),members=ids.map(i=>items[i]);
  const group=1+Math.max(...items.map(l=>l.group||0));
  if(action==="copy"){
    if(items.length+members.length>40)return notice("Maximum 40 layers");
    const clones=members.map(l=>({...l,group}));
    items.push(...shiftGroup(clones,group,3,4).map(l=>({...l,group:clones.length>1?group:0})));
  }else if(action==="group"||action==="ungroup"){
    members.forEach(l=>l.group=action==="group"?group:0);
  }else{
    const axis=["left","right","x","sx"].includes(action)?"x":"y",size=axis==="x"?"w":"h";
    const sorted=members.sort((a,b)=>bounds(a)[axis]-bounds(b)[axis]);
    const boxes=sorted.map(bounds),lo=Math.min(...boxes.map(b=>b[axis]-b[size]/2)),hi=Math.max(...boxes.map(b=>b[axis]+b[size]/2));
    const gap=(hi-lo-boxes.reduce((n,b)=>n+b[size],0))/(boxes.length-1);
    if(action.startsWith("s")&&gap<-.01)return notice("Spread the outer layers farther apart first");
    let next=lo;
    sorted.forEach((l,i)=>{
      const half=boxes[i][size]/2;
      const pos=action.startsWith("s")?next+half:["left","top"].includes(action)?lo+half:["right","bottom"].includes(action)?hi-half:(lo+hi)/2;
      next+=2*half+gap;
      l[axis]=axis==="x"?pos*100/(d.length*8):pos;
    });
  }
  try{validateLayers(items)}catch(e){return notice(e.message)}
  modal.close();setLayers(items,action==="copy"?items.length-1:ids[0]);switchTab(4);
}
document.addEventListener("keydown",e=>{
  if(modal.open||e.isComposing||e.altKey||e.target.closest("input,textarea,select,[contenteditable]"))return;
  const key=e.key.toLowerCase(),l=d.layers[selected];
  if(e.ctrlKey||e.metaKey){
    const fn={s:saveDesign,o:library,p:()=>{if(!busy)review()},z:()=>e.shiftKey?travel(future,past):travel(past,future),y:()=>travel(future,past),d:()=>{if(tab===4&&l)duplicateLayer()}}[key];
    if(typeof fn==="function"){e.preventDefault();if(!e.repeat)fn()}
  }else if(tab===4&&l&&!l.locked&&key.startsWith("arrow")){
    e.preventDefault();
    const step=e.shiftKey?8:1,dx=((key==="arrowright")-(key==="arrowleft"))*step*100/(8*d.length),dy=((key==="arrowdown")-(key==="arrowup"))*step;
    if(l.group)setLayers(shiftGroup(d.layers,l.group,dx,dy));
    else updateLayer({x:Math.max(0,Math.min(100,l.x+dx)),y:Math.max(0,Math.min(88,l.y+dy))},true);
  }
});
function brandKits(){
  const brands=read("kits",[]);
  dialog("Brand kits",'<p>Save the quick layout font, frame, ink, optional logo and business details locally. Applying a kit replaces those settings. Codes are preserved.</p>'+
    '<label>Kit name<input id="kitTitle" maxlength="60"></label><label>Business name<input id="business" maxlength="80" value="'+esc(d.brand)+'"></label><label>Business details<input id="businessInfo" maxlength="180" value="'+esc(d.info)+'"></label>'+
    btn("Save current style","saveKit()","primary")+brands.map((b,i)=>'<div class="proCard"><strong>'+esc(b.title)+'</strong><p>'+esc(b.style.brand)+" · "+esc(faces[b.style.face]||b.style.face)+" · "+esc(b.style.border)+'</p>'+grid(btn("Apply","applyKit("+i+")"),btn("Delete","deleteKit("+i+")"))+'</div>').join(""));
}
function saveKit(){
  const title=$("#kitTitle").value.trim(),kits=read("kits",[]);
  if(!title||kits.length>=24)return notice("Name the kit · 24 kits maximum");
  const {face,custom,border,tone,side,align}=d;
  const style={face,custom:face==="Imported"?custom:"",border,tone,side,align,brand:$("#business").value.trim(),info:$("#businessInfo").value.trim()};
  if(d.type==="Logo"&&d.art)style.art=d.art;
  if(store("kits",[{title,style},...kits]))brandKits();
}
function applyKit(i){
  applyKitStyle({...read("kits",[])[i].style});
}
function applyKitStyle(style){
  if(style.art&&!["QR","Barcode"].includes(d.type))style.type="Logo";
  else delete style.art;
  const layers=d.layers.map(l=>l.locked?l:l.kind==="Text"?{...l,face:style.face}:l.kind==="Logo"&&style.art?{...l,art:style.art}:l);
  if(layers.some(l=>l.locked&&l.face==="Imported"&&style.custom!==d.custom))return notice("Unlock imported text before changing fonts");
  load({...d,...style,layers});
}
function deleteKit(i){
  if(!confirm("Delete this saved kit?"))return;
  if(store("kits",read("kits",[]).filter((_,j)=>i!==j)))brandKits();
}
function cacheOutput(record,items,source){
  // Optional cache. Never make another request or evict the duplicate protection log.
  try{
    const entry={time:record.time,key:record.key,items,title:source.name||source.headline||"Label"};
    let list=[entry,...read("proofCache",[])].slice(0,10);
    while(list.length&&JSON.stringify(list).length>600000)list.pop();
    if(list.length)localStorage.setItem("proofCache",JSON.stringify(list));
  }catch{}
}
function reprints(){
  const list=read("proofCache",[]),log=read("receipts",[]);
  dialog("Confirmed reprints",'<p>Up to ten recent jobs are cached locally. Choose Tape checked in the output log first. Dates, lots and codes stay exactly as printed.</p>'+btn("Output log","queueMenu()")+'<div id="proofList"></div>'+btn("Clear artwork history","store(\'proofCache\',[]);reprints()"));
  list.forEach(v=>{
    if(!log.some(r=>r.time===v.time&&r.key===v.key&&r.state==="Confirmed by operator"))return;
    const el=document.createElement("button"),img=document.createElement("img");
    el.className="wide proCard";img.src=v.items[0].image;
    el.append(v.title+" · "+new Date(v.time).toLocaleString(),img,"Review "+v.items.length+" original label(s)");
    el.onclick=()=>{if(!busy&&jobKey(v.items)===v.key)reviewItems(v.items,null,1,undefined)};
    $("#proofList").append(el);
  });
}

async function imageStudio(inLayer){
  const original=d,pos=selected,src=inLayer?d.layers[pos].art:d.art;
  if(!src||(!inLayer&&d.type!=="Logo")){
    dialog("Image studio",'<p>Import an image to adjust its edges, threshold or shading. Select Image studio again after importing.</p>'+btn("Import logo","modal.close();edit('type','Logo',true);switchTab(1);picture()"));
    return;
  }
  const img=new Image();img.src=src;
  try{await img.decode()}catch{return notice("Unreadable artwork")}
  if(d!==original||Math.max(img.width,img.height)>4096)return notice("Choose a smaller image or reopen the editor");
  dialog("Image studio",'<canvas id="artSample"></canvas><label>Effect<select id="effect"><option>Threshold</option><option>Dither</option><option>Silhouette</option><option>Edge detection</option></select></label><label>Threshold<input id="level" type="range" min="1" max="254" value="'+d.threshold+'"></label><p>Apply replaces this logo. Undo restores its original pixels.</p>'+btn("Apply image","applyImage()","primary"));
  const c=$("#artSample"),x=c.getContext("2d",{willReadFrequently:true});
  c.width=img.width;c.height=img.height;
  function preview(){
    x.fillStyle="white";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0);
    const level=+$("#level").value,effect=$("#effect").value;
    if(effect==="Threshold"||effect==="Dither")return mono(c,level,effect==="Dither");
    const p=x.getImageData(0,0,c.width,c.height),a=p.data,w=c.width,h=c.height;
    const gray=Uint8Array.from({length:w*h},(_,i)=>(a[4*i]*3+a[4*i+1]*6+a[4*i+2])/10);
    const outside=new Uint8Array(w*h),stack=[];
    function visit(i){if(gray[i]>=level&&!outside[i]){outside[i]=1;stack.push(i)}}
    if(effect==="Silhouette"){
      for(let i=0;i<w;i++){visit(i);visit((h-1)*w+i)}
      for(let i=0;i<h;i++){visit(i*w);visit(i*w+w-1)}
      while(stack.length){
        const i=stack.pop();
        if(i%w)visit(i-1);if(i%w<w-1)visit(i+1);
        if(i>=w)visit(i-w);if(i<w*(h-1))visit(i+w);
      }
    }
    for(let i=0;i<gray.length;i++){
      const dx=i%w&&i%w<w-1?gray[i-1]-gray[i+1]:0,dy=i>=w&&i<w*(h-1)?gray[i-w]-gray[i+w]:0;
      const white=effect==="Silhouette"?outside[i]:Math.hypot(dx,dy)<level;
      a[i*4]=a[i*4+1]=a[i*4+2]=white?255:0;
    }
    x.putImageData(p,0,0);
  }
  $("#effect").onchange=$("#level").oninput=preview;preview();
  window.applyImage=()=>{
    if(d!==original||selected!==pos)return notice("Reopen Image studio");
    modal.close();
    if(inLayer)updateLayer({art:c.toDataURL()},true);
    else load({...d,art:c.toDataURL(),threshold:128,dither:"Off"});
  };
}
function matchingSets(){
  dialog("Matching sets",'<p>Create matching strips for a lid, side and wrap using the quick layout. Measure the straight part of the container. Check feed allowance before trimming.</p><label>Diameter in mm<input type="number" id="diameter" min="12" max="300" value="45"></label><p id="circumference"></p><div id="choices"></div>');
  const input=$("#diameter");
  input.oninput=()=>{
    $("#choices").replaceChildren();
    if(!input.value||!input.validity.valid){$("#circumference").textContent="Enter 12–300 mm";return}
    const wrap=Math.floor(Math.PI*input.value);
    $("#circumference").textContent="Circumference ≈ "+wrap+" mm"+(wrap>300?" · exceeds a single strip":"");
    for(const [title,length] of [["Lid",+input.value],["Side",Math.floor(wrap/2)],["Wrap",wrap]]){
      if(length>300)continue;
      const obj={...d,layers:[],auto:"Fixed",length,detail:title==="Lid"?"":d.detail,offset:0,lift:0};
      try{layoutProposal(title,obj,proofs(obj))}catch{$("#choices").append(title+" needs more space. ")}
    }
  };
  input.oninput();
}
helpTopics.push(
  ["Design studio and print inspection",["Open Studio beside Expand. Smart layout checks all batch rows and previews the first. Choose a card to apply it or Undo to restore your draft. Shortest searches whole millimeters with a 14-dot minimum for quick text.","Match the Actual size bar to a ruler. Recalibrate after changing zoom or displays. Inspection flags possible risks. Scan a sample before printing more codes."]],
  ["Groups, images and keyboard controls",["Open Layers → Select multiple. Choose objects, then Group and drag any member. Locked members prevent a group move. Alignment and spacing operate on the selected objects individually.","Select a logo and open Image studio for edges, threshold, silhouette or dithering. Undo restores the source.","Use Ctrl or Command with S, O, Z, Shift-Z, D or P for save, open, undo, redo, duplicate layer or review. Arrows nudge layers."]],
  ["Brand kits, sets and confirmed reprints",["Brand kits store quick styles and business details locally. Insert {brand} and {info} into text. Matching sets use the quick layout. Save your layered original before applying a strip.","Choose Tape checked in the output log before opening Confirmed reprints. Cached jobs use original dates and codes. Review quantity and check the tape before sending. Kits and cached artwork stay on this device and are outside design backups."]]
);
