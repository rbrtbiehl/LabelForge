"use strict";
const pendingLinks=new Map();
let linkSerial=0,editSerial=-1;
function linkMenu(){
 const pair=read("pair",null);
 dialog("Desktop link",'<p>Optional private connection for Ollama. Start the Linux companion on a trusted home network. Import only your own pair.json. Everyone with this file can access the companion and its shared library.</p>'+
 (pair?'<p>Paired with '+esc(pair.host)+'</p>'+btn("Disconnect","forgetDesktop()"):btn("Import pairing file","pairDesktop()","primary"))+
 '<div id="linkOptions"></div><p role="status" id="linkState"></p>'+btn("Local AI","aiMenu()"));
 if(typeof linkOptions==="function")linkOptions();
}
function forgetDesktop(){
 localStorage.removeItem("pair");localStorage.removeItem("networkSync");++aiSerial;
 for(const entry of pendingLinks.values())entry.reject(Error("Disconnected"));
 pendingLinks.clear();linkMenu();
}
function pairDesktop(){
 pick(".json",async file=>{
   if(file.size>8192)throw Error("Choose a pairing file");
   const {host,cert,token}=JSON.parse(await file.text());
   if(!/^(10[.]\d+|192[.]168|172[.](1[6-9]|2\d|3[01])|127[.]0)[.]\d+[.]\d+$/.test(host)||host.split(".").some(n=>+n>255)||!/^[-_A-Za-z0-9]{43}$/.test(token)||!cert.startsWith("-----BEGIN CERTIFICATE-----"))throw Error("Invalid pairing file");
   if(confirm("Trust your desktop at "+host+" for local AI?")&&store("pair",{host,cert,token}))linkMenu();
 });
}
function linked(action,data){
 return new Promise((resolve,reject)=>{
   const pair=read("pair",null);
   if(!pair||!native?.paired)return reject(Error("Pair a desktop first"));
   const id=++linkSerial;
   pendingLinks.set(id,{resolve,reject});
   setTimeout(()=>pairedReply(id,"","Desktop request timed out"),130000);
   native.paired(id,JSON.stringify(pair),action,data);
 });
}
function pairedReply(id,result,error){
 const request=pendingLinks.get(id);if(!request)return;
 pendingLinks.delete(id);if(error)request.reject(Error(error));else request.resolve(result);
}
function askModel(id,payload){
 if(!read("pair",null))return native.ai(id,payload);
 linked("ai",payload).then(raw=>aiReply(id,raw,""),e=>aiReply(id,"",e.message));
}
function aiExtras(){
 $("#aiExtra").innerHTML=grid(btn("Edit quick design","editAI()"),btn("Repair layout","repairLayout()"),btn("Match saved style","matchDesign()"),btn("Model manager","modelManager()"));
}
let statsRequest=-1;
function modelStats(raw,error){
 const el=$("#modelStats");if(!el||!modal.open)return;
 try{
  if(error)throw Error();
  const running=JSON.parse(raw).models;
  el.textContent=running.map(m=>m.name+" · "+(Number(m.size)/1e9).toFixed(2)+" GB loaded · "+(Number(m.size_vram)/1e9).toFixed(2)+" GB GPU").join(" / ")||"No models loaded in memory.";
 }catch{el.textContent="Memory information unavailable."}
}
function modelManager(){
 const models=Array.from($("#models").options);
 dialog("Model manager","<p id='modelStats'>Checking memory…</p><p>Installed text models and disk size. Choose a default for this device. Install or remove weights with Ollama on the host.</p>"+models.map((m,i)=>btn(esc(m.text),"useModel("+i+")")).join("")+btn("Desktop link","linkMenu()")+btn("Back to Local AI","aiMenu()"));
 if(native?.ai)askModel(statsRequest=++aiSerial,"stats");
 window.useModel=i=>{store("localModel",models[i].value);aiMenu()};
}
function matchDesign(){
 dialog("Match saved style","<p>Apply the font, border, placement and ink from a saved label. Product values and text stay unchanged.</p>"+shelf.map((s,i)=>btn(esc(s.name),"matchStyle("+i+")")).join("")+btn("Brand kits","brandKits()"));
}
function matchStyle(i){
 const {face,custom,border,tone,side,align}=shelf[i];
 applyKitStyle({face,custom,border,tone,side,align});
}
function repairLayout(){
 if(!d.layers.length)return smartLayout();
 const items=d.layers.filter(l=>!l.hidden);
 if(items.some(l=>l.locked||l.angle||l.group))return notice("Unlock, ungroup and straighten items before repair");
 if(!items.length)return notice("Show a layer first");
 const spaced=items.slice().sort((a,b)=>a.x-b.x);
 const pad=ornamental(d.border)?24:14;
 const width=2*pad+spaced.reduce((n,l)=>n+l.w+6,-6),length=Math.max(12,Math.ceil(width/8));
 if(length>300)return notice("Too many items for one row");
 let left=(length*8-width)/2+pad;
 const layout=new Map();
 for(const l of spaced){layout.set(l,{...l,x:100*(left+l.w/2)/(8*length),y:44});left+=l.w+6}
 const obj={...d,length,layers:d.layers.map(l=>layout.get(l)||l)};
 dialog("Repair preview","<p>Separate visible items into one row. Select the preview to apply.</p><div id='choices'></div>");
 try{layoutProposal("Spaced",obj,proofs(obj))}catch(e){notice(e.message)}
}
function editAI(){
 const prompt=$("#idea").value.trim(),model=$("#models").value;
 if(!prompt||!model||d.layers.length)return notice("Describe an edit to a quick design and select a model");
 const body=requestBody(model,prompt);
 body.system="Edit this monochrome label as requested. Keep its text and placeholders unless asked to change them. Output the complete revised design. "+JSON.stringify({headline:d.headline,detail:d.detail,face:d.face,border:d.border,symbol:d.symbol,size:d.size});
 const schema=body.format.properties;
 schema.headline.maxLength=300;schema.detail.maxLength=300;
 schema.size={type:"integer",minimum:35,maximum:100};body.format.required.push("size");
 editSerial=++aiSerial;$("#aiStatus").textContent="Preparing an edit…";
 $("#result").replaceChildren();askModel(editSerial,JSON.stringify(body));
}
function showEdit(obj){
 const text=[obj.headline,obj.detail];
 if(text.some(s=>typeof s!=="string"||s.length>300)||!aiFaces.includes(obj.face)||!borders.includes(obj.border)||!Number.isInteger(obj.size)||obj.size<35||obj.size>100)throw Error("Invalid edit");
 const original=[d.headline,d.detail,$("#idea").value].join(" ");
 const numbers=s=>s.match(/\d+(?:[.,]\d+)?/g)||[];
 if(numbers(text.join(" ")).some(n=>!numbers(original).includes(n)))throw Error("Edit added an unexpected number");
 const draft={...d,headline:obj.headline,detail:obj.detail,face:obj.face,border:obj.border,size:obj.size,symbol:aiIcons.includes(obj.symbol)?obj.symbol:d.symbol};
 const samples=proofs(draft);
 $("#result").innerHTML='<div id="choices"></div>';
 layoutProposal("Apply edit",draft,samples);$("#aiStatus").textContent="Check wording, placeholders and quantities before applying.";
}
