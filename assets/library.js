"use strict";
// Recovery stays on this device. Snapshots never include pending jobs or Bluetooth IDs.
let recoveryTimer,previousSnapshot="",recoveryError="";
function recoveryDB(){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open("LabelForgeRecovery",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("versions",{autoIncrement:true});
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>resolve(open.result);
  });
}
async function versions(change){
  const db=await recoveryDB();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction("versions",change?"readwrite":"readonly"),table=tx.objectStore("versions");
      if(change)change(table);
      const result=table.getAll();
      tx.oncomplete=()=>resolve(result.result.reverse());
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close()}
}
function scheduleBackup(){
  clearTimeout(recoveryTimer);
  if(read("autoBackup",true))recoveryTimer=setTimeout(snapshot,1800);
}
async function snapshot(){
  const state={draft:d,saved:shelf,products:read("products",[]),recovered:read("recoveredDraft",null)};
  const json=JSON.stringify(state);
  if(json===previousSnapshot)return;
  try{
    await versions(table=>{
      table.add({time:Date.now(),...state});
      const keys=table.getAllKeys();
      keys.onsuccess=()=>keys.result.slice(0,-15).forEach(key=>table.delete(key));
    });
    previousSnapshot=json;recoveryError="";
  }catch{recoveryError="Automatic backup unavailable. Export a JSON backup.";notice(recoveryError)}
}
let timeline=[];
async function recovery(){
  dialog("Recovery & versions",'<p>Reading local versions…</p>');
  try{timeline=await versions()}catch{notice("Local recovery unavailable. Use a JSON backup.");return}
  if(!modal.open||$("#title").textContent!=="Recovery & versions")return;
  $("#body").innerHTML='<p>Last 15 snapshots on this device. Open a draft or recover individual items. Clearing app data removes these copies.</p>'+
    '<label><input class="tick" type="checkbox" '+(read("autoBackup",true)?"checked":"")+' onchange="store(\'autoBackup\',this.checked);scheduleBackup()"> Automatic local backups</label>'+
    '<label><input class="tick" type="checkbox" '+(read("scheduled",false)?"checked":"")+' onchange="store(&quot;scheduled&quot;,this.checked)"> Also check every 15 minutes while open (automatic backups required)</label>'+
    btn("Save snapshot now" ,"previousSnapshot='';snapshot().then(recovery)")+
    '<p>'+esc(recoveryError)+'</p>'+timeline.map((v,i)=>'<details><summary>'+esc(new Date(v.time).toLocaleString())+' · '+esc(v.draft.headline||"Draft")+' · '+v.saved.length+' saved</summary>'+
      btn("Open draft","load(timeline["+i+"].draft)")+
      (v.recovered?btn("Open recovered draft","load(timeline["+i+"].recovered)"):"")+
      v.products.map((p,j)=>btn("Product · "+esc(p.name),"applyProduct(timeline["+i+"].products["+j+"])")).join("")+
      v.saved.map((s,j)=>btn(esc(s.name),"load(timeline["+i+"].saved["+j+"])")).join("")+'</details>').join("")+
    btn("Clear local version history","clearVersions()");
}
async function clearVersions(){
  if(!confirm("Remove local recovery snapshots? Saved designs and exported files stay intact."))return;
  clearTimeout(recoveryTimer);
  await versions(t=>t.clear());previousSnapshot="";recovery();
}
function clearRecovered(){
  if(confirm("Clear the extra recovered draft? Export it first if you need it.")){
    localStorage.removeItem("recoveredDraft");library();
  }
}
function favorites(kind){return read("favorite-"+kind,[])}
function star(kind,key){
  const list=favorites(kind),added=!list.includes(key);
  if(store("favorite-"+kind,added?[key,...list]:list.filter(x=>x!==key)))notice(added?"Added to favorites":"Removed from favorites");
}
function favoritesMenu(){
  const buttons=(kind,action)=>favorites(kind).map((key,i)=>btn(esc(key),action(i))).join("")||"<p>No favorites yet.</p>";
  dialog("Favorites",'<p>Save the current font, artwork or template. Select the same item again to remove it.</p>'+
    grid(btn("★ Font","star('font',d.layers[selected]?.face||d.face);favoritesMenu()"),btn("★ Artwork","star('art',d.layers[selected]?.symbol||d.symbol);favoritesMenu()"))+
    (starters.some(([name])=>name===d.name)?btn("★ "+esc(d.name),"star('template',d.name);favoritesMenu()"):"")+
    "<h3>Templates</h3>"+buttons("template",i=>"useStar("+i+")")+
    "<h3>Fonts</h3>"+buttons("font",i=>"applyStar('font',"+i+")")+
    "<h3>Artwork</h3>"+buttons("art",i=>"applyStar('art',"+i+")"));
}
function useStar(i){
  const item=starters.find(([name])=>name===favorites("template")[i]);
  if(item)load({...item[1],name:item[0]});
}
function applyStar(kind,i){
  const value=favorites(kind)[i];
  if(kind==="font"&&value==="Imported"&&!d.custom)return notice("Import the custom font first");
  if(d.layers.length){
    if(d.layers[selected]?.kind!==(kind==="font"?"Text":"Icon"))return notice("Select a matching layer first");
    modal.close();updateLayer(kind==="font"?{face:value}:{symbol:value},true);
  }else load({...d,...(kind==="font"?{face:value}:{symbol:value,type:"Icon"})});
}
function syncMenu(){
  dialog("Library sync",'<p>Sync saved designs and product profiles between Linux and Android with a shared JSON file. Export on one device, merge on the other, then export the combined library back. Identical items are skipped. Changes become separate copies and deletions stay local.</p><p>Includes product details and imported art. Use a private location. Drafts, print requests and printer settings stay on this device.</p>'+
    btn("Export library","exportLibrary()","primary")+btn("Merge library file","mergeLibrary()"));
}
function exportLibrary(){
  const data=JSON.stringify({format:"LabelForge-library-1",saved:shelf.map(s=>({...base,...s})),products:read("products",[])});
  const r=new FileReader();r.onload=()=>download(r.result.split(",")[1],false);r.readAsDataURL(new Blob([data]));
}
function union(a,b){
  const known=new Set(a.map(v=>JSON.stringify(v)));
  return a.concat(b.filter(v=>{const id=JSON.stringify(v);if(known.has(id))return false;known.add(id);return true}));
}
function mergeLibrary(){
  pick(".json",async file=>{
    const data=JSON.parse(await file.text());
    if(data.format!=="LabelForge-library-1"||!Array.isArray(data.products))throw Error("Choose a library sync file");
    const additions=validateDesigns(data.saved);
    const products=data.products.map(cleanProduct),old=read("products",[]);
    const merged=union(shelf.map(s=>({...base,...s})),additions),profiles=union(old,products);
    if(merged.length>499||profiles.length>200)throw Error("Insufficient library space");
    if(!store("products",profiles))return;
    if(!store("designs",merged)){store("products",old);return}
    const count=merged.length-shelf.length;
    shelf=merged;modal.close();notice(count+" designs and "+(profiles.length-old.length)+" products added");
  });
}
function cleanProduct(obj){
  const p={name:obj.name};
  for(const key of Object.keys(productFields))p[key]=obj[key]??"";
  if(!p.name||!Object.values(p).every(x=>typeof x==="string"&&x.length<=300))throw Error("Invalid profile");
  return p;
}
function productMenu(){
  const items=read("products",[]);
  dialog("Product library",'<p>Choose a profile or enter details. Apply fills matching placeholders. Templates stay unchanged.</p>'+
    items.map((p,i)=>'<div class="row">'+btn(esc(p.name),"applyProduct(read('products',[])["+i+"])")+btn("Remove","removeProduct("+i+")")+'</div>').join("")+
    '<label>Profile name<input id="pr_name" maxlength="80" value="'+esc(d.strain||d.brand||d.name)+'"></label>'+
    grid(...Object.entries(productFields).map(([k,label])=>'<label>'+esc(label)+'<input maxlength="300" id="pr_'+k+'" value="'+esc(d[k])+'"></label>'))+
    btn("Generate lot ID","makeLot()")+grid(btn("Save profile","saveProduct()"),btn("Apply fields","applyProduct(productForm())","primary"))+
    grid(btn("Lab QR label","productStrip('lab')"),btn("Warning strip","productStrip('warning')"),btn("Harvest & cure","productStrip('cure')"),btn("Lot & pack date","productStrip('packed')")));
}
function productForm(){
  return Object.fromEntries(["name",...Object.keys(productFields)].map(k=>[k,$("#pr_"+k).value.trim()]));
}
function makeLot(){
  const date=new Date(),id=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,"0")).join("");
  $("#pr_lot").value=[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("")+"-"+id.toUpperCase();
}
function applyProduct({name,...values}){load({...d,...values})}
function saveProduct(){
  const form=productForm(),items=read("products",[]);
  if(!form.name)return notice("Enter a profile name");
  if(items.length>=200)return notice("200 profiles maximum");
  if(store("products",[cleanProduct(form),...items]))applyProduct(form);
}
function removeProduct(i){
  const items=read("products",[]);
  if(confirm("Remove this profile?")){items.splice(i,1);store("products",items);productMenu()}
}
function productStrip(k){
  const form=productForm();
  if(k==="lab"&&!/^https:\/\/[^\s]+$/i.test(form.lab))return notice("Enter an HTTPS lab link");
  const rows={lab:["{strain}","Lot {lot}"],warning:["{warning}","{info}"],cure:["Harvest {harvest}","Cure {cure}"],packed:["Lot {lot}","Packed {packed}"]};
  load({...form,headline:rows[k][0],detail:rows[k][1],type:k==="lab"?"QR":"None",code:k==="lab"?"{lab}":"",length:75,border:"None"});
}
