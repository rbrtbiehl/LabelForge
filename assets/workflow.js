"use strict";
let syncing=false,lastLink="Waiting for first sync";
function linkOptions(){
 const pair=read("pair",null);
 $("#linkOptions").innerHTML=(pair?'<p>Merge saved designs and products with all paired devices. Copies remain on the host. Removing a local item will not remove it elsewhere. Updated records appear as new copies.</p>'+btn("Merge now","networkMerge(true)")+
 '<label><input type="checkbox" class="tick" id="autoLink" '+(read("networkSync",false)?"checked":"")+'> Merge every five minutes while open</label>':"")+
 ((pair||native?.linux)&&native?.camera?grid(btn("Camera · text","camera('ocr')"),btn("Camera · code","camera('scan')")):"")+
 (pair||native?.linux?grid(btn("Read label photo","readPhoto('ocr')"),btn("Scan QR or barcode","readPhoto('scan')"))+"<p>Choose a photo. Recognition runs on "+(pair?"the paired desktop.":"this desktop.")+"</p>":"");
 if($("#autoLink")){
   $("#linkState").textContent=lastLink;
   $("#autoLink").onchange=e=>{if(store("networkSync",e.target.checked)&&e.target.checked)networkMerge(true)};
 }
}
async function networkMerge(manual=false){
 if(!read("pair",null)||syncing||(!manual&&!read("networkSync",false)))return;
 syncing=true;
 try{
   const data=JSON.parse(await linked("sync",JSON.stringify({saved:shelf.map(v=>({...base,...v})),products:read("products",[])})));
   if(!manual&&!read("networkSync",false))return;
   const old=read("products",[]),designs=union(shelf.map(v=>({...base,...v})),validateDesigns(data.saved)),products=union(old,data.products.map(cleanProduct));
   if(designs.length>499||products.length>200)throw Error("Library full");
   if(!store("products",products))throw Error("Storage full");
   if(!store("designs",designs)){store("products",old);throw Error("Storage full")}
   shelf=designs;lastLink="Merged "+designs.length+" designs and "+products.length+" profiles · "+new Date().toLocaleTimeString();
 }catch(e){lastLink=e.message}finally{syncing=false;if($("#linkState"))$("#linkState").textContent=lastLink}
}
window.addEventListener("DOMContentLoaded",()=>{
 networkMerge();setInterval(()=>networkMerge(),300000);
 setInterval(()=>{if(read("autoBackup",true)&&read("scheduled",false))snapshot()},900000);
});
async function recognize(action,src){
 const img=new Image();img.src=src;await img.decode();
 const s=Math.min(1,1600/Math.max(img.width,img.height)),c=bitmap(Math.max(1,Math.round(s*img.width)),Math.max(1,Math.round(s*img.height)));
 const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
 const data=c.toDataURL().split(",")[1];
 if(data.length>6100000)throw Error("Crop the photo before importing");
 if(read("pair",null)&&!confirm("Send this photo to your paired desktop for recognition?"))return;
 const reply=read("pair",null)?linked(action,data):new Promise((resolve,reject)=>{
   const id=++linkSerial;pendingLinks.set(id,{resolve,reject});native.recognize(id,action,data);
 });
 const text=JSON.parse(await reply).text.trim();
 if(!text)throw Error("No result. Crop the image or improve lighting.");
 if(!modal.open||!$("#linkOptions"))return;
 dialog("Check recognized text",'<p>Correct errors before applying. Links stay plain text.</p><textarea maxlength="600" id="recognized"></textarea>'+grid(btn("Use as text","usePhoto(false)"),btn("Use as QR","usePhoto(true)")));
 $("#recognized").value=text;
}
function usePhoto(qr){
 const t=$("#recognized").value.trim(),[first,...rest]=t.split(/\r?\n/);
 if(!t||t.length>600)return notice("Check the recognized text");
 if(qr)load({headline:"",detail:"",type:"QR",code:t,border:"None"});
 else load({headline:first.slice(0,300),detail:rest.join(" ").slice(0,300),type:"None",auto:"Fit content"});
}
function readPhoto(action){
 pick("image/*",async f=>{
   const url=URL.createObjectURL(f);
   try{await recognize(action,url)}finally{URL.revokeObjectURL(url)}
 });
}
function cameraResult(base64){
 if(!base64||!$("#linkOptions")||!modal.open)return;
 recognize(cameraMode,"data:image/jpeg;base64,"+base64).catch(e=>notice(e.message));
}
let cameraMode="";
function camera(action){cameraMode=action;native.camera()}
function mappedCSV(){
 pick(".csv,text/csv",async file=>{
   const table=Papa.parse(await file.text(),{skipEmptyLines:"greedy",delimiter:","});
   const [header,...rows]=table.data;
   if(table.errors.length||!rows.length||rows.length>50||header.length>100)throw Error("Use headers and 1–50 rows, up to 100 columns");
   const options=header.map((name,i)=>'<option value="'+i+'">'+esc(name)+'</option>').join("");
   dialog("Map spreadsheet columns",'<p>Import '+rows.length+' rows. Use {name} and {note} in your label.</p><label>Name<select id="csvName">'+options+'</select></label><label>Note<select id="csvNote"><option value="-1">None</option>'+options+'</select></label>'+btn("Apply columns","useColumns()"));
   window.useColumns=()=>{
     const text=rows.map(r=>[+$("#csvName").value,+$("#csvNote").value].map(i=>(r[i]||"").replace(/[\r\n\t]/g," ").trim()));
     if(text.some(([n])=>!n))return notice("Name column contains empty values");
     modal.close();edit("rows",text.map(r=>r.join("\t")).join("\n"),true);
   };
 });
}
function tapeInventory(){
 const p=profile(),rolls=read("rolls",[]),current=rolls.find(v=>v.name===p.name);
 dialog("Tape inventory",'<p>Current profile · '+esc(p.name)+'. Estimates deduct confirmed jobs only, including configured feed. Adjust after partial prints or manual cuts.</p>'+
 rolls.map(r=>'<div class="proCard">'+esc(r.name)+" · "+Math.round(r.mm)+" mm remaining · "+r.spares+" spare rolls</div>").join("")+
 '<label>Remaining mm<input type="number" id="remain" min="0" max="1000000" value="'+(current?.mm??p.metres*1000)+'"></label><label>Spare rolls<input type="number" id="spares" min="0" max="999" value="'+(current?.spares||0)+'"></label>'+btn("Save inventory","saveRoll()"));
}
function saveRoll(){
 const name=profile().name,mm=+$("#remain").value,spares=+$("#spares").value;
 if(!Number.isFinite(mm)||mm<0||mm>1000000||!Number.isInteger(spares)||spares<0||spares>999)return notice("Check remaining tape and spares");
 if(store("rolls",[{name,mm,spares,start:Date.now()},...read("rolls",[]).filter(v=>v.name!==name)]))tapeInventory();
}
function deductRoll(record,ok){
 const rolls=read("rolls",[]),roll=rolls.find(v=>v.name===record.profile);
 if(!roll||!record.mm||record.time<roll.start)return;
 roll.debits=roll.debits||{};
 if(ok&&!roll.debits[record.time]){
   const used=Math.min(record.mm,roll.mm);roll.mm-=used;roll.debits[record.time]=used;
 }else if(!ok&&roll.debits[record.time]){
   roll.mm+=roll.debits[record.time];delete roll.debits[record.time];
 }
 store("rolls",rolls);
}
const lessons=[
 ["Start with a template","Select a collection and choose a preview.","openTemplates()"],
 ["Try your wording","Compare fonts without changing the saved label.","chooseFace()"],
 ["Balance the design","Compare alternatives and choose one to apply.","smartLayout()"],
 ["Check before printing","Inspect the raster. This lesson never sends a print.","inspectDraft()"],
 ["Save a copy","Name the design or create a reusable template.","saveDesign()"]
];
function tutorial(i=read("lesson",0)){
 const [title,text,action]=lessons[i];store("lesson",i);
 dialog("Learn · "+(i+1)+" of "+lessons.length,"<h3>"+title+"</h3><p>"+text+" Return to Learn for the next step.</p>"+btn("Try it",action,"primary")+grid(btn("Previous","tutorial("+Math.max(0,i-1)+")"),btn(i===lessons.length-1?"Start over":"Next","tutorial("+((i+1)%lessons.length)+")")));
}
function thermalFile(format){
 try{
   if(productKeys(d).some(k=>!d[k]?.trim()))throw Error("Complete the product fields first");
   const c=proofs(d)[Math.floor(idx/d.repeat)],a=c.getContext("2d").getImageData(0,0,c.width,96).data;
   const bytes=new Uint8Array(12*c.width);
   for(let y=0;y<c.width;y++)for(let x=0;x<96;x++){
     if(a[4*((95-x)*c.width+y)]<128)bytes[12*y+(x>>3)]|=128>>(x%8);
   }
   const raw=format==="zpl"?"^XA^PW96^LL"+c.width+"^FO0,0^GFA,"+bytes.length+","+bytes.length+",12,"+Array.from(bytes,n=>n.toString(16).padStart(2,"0")).join("").toUpperCase()+"^FS^XZ":
     String.fromCharCode(29,118,48,0,12,0,c.width%256,c.width>>8,...bytes);
   native.exportFile(btoa(raw),format);
 }catch(e){notice(e.message)}
}
helpTopics.push(
 ["Workspaces and template packs",["In Tools → Workspaces choose a group of shortcuts. General remains the default. Export a collection as JSON and import it on another device. Use Frames to combine top and bottom motifs.","Within Cannabis, save each batch as a separate product profile. Lot history lists saved records. Enter verified percentages in Terpene strip. Matching sets uses quick fields for lid, side and wrap strips."]],
 ["Pairing and network sync",["Start linux/companion.py on a trusted private network as described in the README. Import your private pair.json under Tools → Desktop link. Keep this file private. Disconnect to return to on-device AI.","Back up first. Merge now or enable a five-minute interval while open. The server keeps shared products and saved designs. Deletions stay local and old copies may return. Drafts and print jobs never sync."]],
 ["Camera, OCR and CSV",["Read a photo or scan a code under Desktop link. Linux uses Tesseract, Pillow and libzbar. Android needs a paired desktop. Import a larger photo if camera capture is too small. Check the recognition result before applying.","Use Batch → Map CSV columns to select the name and note columns from a file with headers."]],
 ["Inventory and scheduled backups",["Set the initial roll length in Tools → Tape inventory for your printer profile before printing. Confirm Tape checked to deduct estimated use once. Manually correct partial jobs.","Enable automatic backups and the optional 15-minute timer in Recovery & versions. They run while the editor is open. Export regular backups to another location."]]
);
