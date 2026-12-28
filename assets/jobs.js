"use strict";
const standardProfile={name:"Default P12",feed:0,price:0,metres:4,density:192,shift:0,quality:"Maximum Black",fine:true,pace:6,cartridge:""};
function profile(){
  const saved=read("printerProfile",null);
  if(!saved)return {...standardProfile};
  return {...standardProfile,quality:"Custom",fine:false,...saved};
}
let deviceStatus={},activeRequest=null,checkingDevice=false;
function deviceReport(packet){
  if(!ready||!Array.isArray(packet))return;
  for(let i=0;i+2<packet.length;){
    if(packet[i++]!==26)continue;
    const type=packet[i++],v=packet[i++];
    if(type===4&&v<=100)deviceStatus.battery=v+"%";
    if(type===5&&[152,153].includes(v))deviceStatus.lid=v===0x98?"closed":"open";
    if(type===6&&[136,0,137].includes(v))deviceStatus.tape=v===136?"empty":"present";
    if(type===7)i+=2;
  }
  if($("#telemetry"))$("#telemetry").textContent=statusSummary();
  if($("#printStatus"))$("#printStatus").textContent=statusSummary();
}
function statusSummary(){
  const s=deviceStatus;
  return "Battery "+(s.battery||"unknown")+" · Tape "+(s.tape||"unknown")+" · Lid "+(s.lid||"unknown");
}
function printerSettings(){
  const p=profile(),list=read("profiles",[]);
  const number=(k,label,min,max,step=1)=>'<label>'+label+'<input type="number" id="pf_'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>';
  dialog("Printer & tape",'<h3>P12 / P12 Pro · 12 mm continuous</h3><p id="telemetry">'+statusSummary()+'</p>'+
    (ready&&!busy&&native?.probe&&!$("#status").textContent.includes("Classic")?btn("Refresh BLE status","probeDevice()"):"")+
    '<p>Experimental Bluetooth readings. Check the cartridge and lid before sending.</p>'+
    '<label><input type="checkbox" class="tick" id="reconnect" '+(read("reconnect",false)?"checked":"")+' onchange="store(\'reconnect\',this.checked)"> Reconnect last BLE printer at launch</label>'+
    '<p>Choose a printer manually once. Reconnection never sends a job.</p>'+
    list.map((v,i)=>btn(esc(v.name+(v.cartridge?" · "+v.cartridge:"")),"useProfile("+i+")")).join("")+
    '<label>Profile name<input maxlength="60" id="profileName" value="'+esc(p.name)+'"></label>'+
    grid(number("price","Roll price ($)",0,9999,.01),number("metres","Roll length (m)",.1,1000,.1),number("feed","Extra feed per strip (mm)",0,200,.1),number("shift","Side shift (dots)",-12,12))+
    qualityControls(p,number)+
    btn("Compare four weights on one strip","compareWeights()")+
    grid(btn("Save & use","saveProfile()","primary"),btn("Calibration","calibration()"))+
    btn("Reset to default","store('printerProfile',standardProfile);refresh();printerSettings()")+
    btn("Other widths · PDF or SVG","exportMenu()"));
}
function useProfile(i){if(store("printerProfile",read("profiles",[])[i])){refresh();printerSettings()}}
function saveProfile(){
  const p={name:$("#profileName").value.trim(),...readQuality()};
  if(!p.name)return notice("Enter a profile name");
  const existing=read("profiles",[]).find(v=>v.name===p.name);
  if(existing&&(existing.cartridge||"")!==p.cartridge&&!confirm("Replace this profile with a different cartridge? Give it another name to keep both."))return;
  for(const el of document.querySelectorAll("#body input[id^=pf_]")){
    if(!el.checkValidity()||!Number.isFinite(el.valueAsNumber))return notice("Check "+el.parentElement.textContent);
    p[el.id.slice(3)]=el.valueAsNumber;
  }
  if(store("profiles",[p,...read("profiles",[]).filter(x=>x.name!==p.name)].slice(0,30))&&store("printerProfile",p)){
    modal.close();refresh();notice(p.name+" selected");
  }
}
function calibration(){
  dialog("Calibrate a 40 mm strip",'<p>1. Load a 40 mm reference design. This only changes the draft. Use Undo to return.</p>'+
    btn("Load ruler strip","referenceStrip()")+
    '<p>2. After measuring a physical sample, enter the entire cut length and how far right the frame sits from center. Positive values move the next design left. Save the calculated settings in Printer & tape.</p>'+
    '<label>Total cut length (mm)<input id="cut" type="number" min="40" max="240" step=".1"></label><label>Rightward error (mm)<input id="errorMm" type="number" value="0" min="-1.5" max="1.5" step=".125"></label>'+
    btn("Calculate settings","applyMeasurements()","primary"));
}
function referenceStrip(){
  const layers=[layer("Text",{text:"40 mm",w:110,h:26,y:27})];
  for(let i=1;i<40;i++)layers.push(layer("Line",{x:i*2.5,y:60,h:i%5?10:26,w:1}));
  load({layers,length:40,border:"Square",headline:"40 mm",detail:""});
}
function applyMeasurements(){
  const cut=$("#cut"),offset=$("#errorMm");
  if(!cut.value||!offset.value||!cut.checkValidity()||!offset.checkValidity())return notice("Check measurements");
  const feed=(cut.valueAsNumber-40).toFixed(1),shift=profile().shift-Math.round(offset.valueAsNumber*8);
  printerSettings();$("#pf_feed").value=feed;$("#pf_shift").value=shift;
}
function tapeCost(length,count){
  const p=profile(),mm=length+p.feed*count;
  return (p.feed?" · "+mm.toFixed(1)+" mm incl. feed":" plus feed")+
    (p.price?" · ~$"+(mm*p.price/(1000*p.metres)).toFixed(2):"")+" · "+p.name;
}
// Hold jobs for individual review. Never schedule transmission on startup or connect.
function holdJob(items,n){
  const queue=read("held",[]);
  if(queue.length>=20)return notice("Queue full · remove a job first");
  const job={items,n,design:d,time:Date.now(),profile:profile()};
  if(store("held",[...queue,job]))queueMenu();
}
function queueMenu(){
  const queue=read("held",[]),receipts=read("receipts",[]);
  dialog("Print queue",'<p>Held jobs keep their original artwork. Review each before sending. A stopped job may have reached the printer.</p>'+
    (busy?btn("Stop active job","native.stop();modal.close()"):"")+
    (queue.map((j,i)=>'<div class="row">'+btn("Review · "+esc(j.design.name||j.design.headline||j.design.type)+" × "+j.n*j.items.length,"reviewHeld("+i+")")+btn("Cancel","cancelHeld("+i+")")+'</div>').join("")||"<p>No held jobs</p>")+
    '<h3>Output log</h3>'+btn("Confirmed reprints","reprints()")+''+receipts.map((r,i)=>'<p>'+esc(new Date(r.time).toLocaleString())+' · '+r.count+' · '+esc(r.state)+'</p>'+
      (busy?"":grid(btn("Tape checked","confirmOutput("+i+",true)"),btn("Missing / partial","confirmOutput("+i+",false)")))).join(""));
}
function confirmOutput(i,ok){
  const list=read("receipts",[]);
  list[i].state=ok?"Confirmed by operator":"Missing or partial · check tape";
  if(store("receipts",list)){deductRoll(list[i],ok);queueMenu()}
}
function cancelHeld(i){
  const queue=read("held",[]);queue.splice(i,1);
  if(store("held",queue))queueMenu();
}
function reviewHeld(i){
  const job=read("held",[])[i];
  if(!job||busy)return notice("Finish the current job first");
  reviewItems(job.items,job.design,job.n,i);
}
// A persistent fingerprint of the raster detects repeat submissions, even after restart.
function jobKey(items){
  let a=2166136261,b=5381;
  for(const {raw} of items)for(let i=0;i<raw.length;i++){
    const k=raw.charCodeAt(i);a=Math.imul(a^k,16777619);b=Math.imul(b,33)^k;
  }
  return a+":"+b;
}
function reserveJob(items,n,index,source=d){
  const key=jobKey(items),list=read("receipts",[]);
  const queue=index===null?null:read("held",[]);
  if(queue&&(!queue[index]||jobKey(queue[index].items)!==key)){
    notice("Queue changed. Reopen the job before sending.");return false;
  }
  const prior=list.find(v=>v.key===key);
  if(prior&&!confirm("Matching artwork was already requested on "+new Date(prior.time).toLocaleString()+". Check the tape first. Send another "+items.length*n+" label(s)?"))return false;
  if(checkingDevice||!ready||busy||deviceStatus.tape==="empty"||deviceStatus.lid==="open"){
    notice("Check printer connection, tape and lid");return false;
  }
  const record={key,profile:profile().name,mm:items.reduce((a,v)=>a+(v.mm+profile().feed)*n,0),count:items.length*n,time:Date.now(),state:"Requested · output unknown"};
  if(!store("receipts",[record,...list].slice(0,50)))return false;
  if(queue){
    queue.splice(index,1);
    if(!store("held",queue)){store("receipts",list);return false;}
  }
  cacheOutput(record,items,source);
  activeRequest=record.time;return true;
}
function finishReceipt(msg){
  if(!activeRequest)return;
  const list=read("receipts",[]),item=list.find(r=>r.time===activeRequest);
  if(item){item.state=/^Sent/.test(msg)?"Sent · check tape":"Interrupted · check tape";store("receipts",list)}
  activeRequest=null;
}
window.addEventListener("DOMContentLoaded",()=>{
  if(read("reconnect",false)&&native?.reconnect)native.reconnect();
});
function probeDevice(){
  if(!ready||busy||checkingDevice)return;
  $("#telemetry").textContent="Checking…";
  native.probe();
}
