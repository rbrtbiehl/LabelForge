"use strict";
const installedVersion="1.5.1";
let checkSerial=0, startupToken=0, installing=false, offered="";
const startupEnabled=()=>localStorage.getItem("checkAtLaunch")!=="off";

window.addEventListener("DOMContentLoaded",()=>{
  if(native?.updates && startupEnabled()){
    startupToken=++checkSerial;
    checkChannel(startupToken);
  }
});

function updateDialog(message){
  dialog("LabelForge "+installedVersion,
    '<p id="updateStatus" role="status"></p><div id="updateActions"></div>'+
    '<p>Save your work before installing. Your system will ask for confirmation.</p>'+
    '<label><input type="checkbox" id="checkAtLaunch"> Check GitHub when LabelForge opens</label>'+
    (native?.beta?'<label>Channel<select id="channel"><option>Stable</option><option>Beta</option></select></label>':"")+
    btn("Open GitHub releases" ,"native.releases()"));
  $("#updateStatus").textContent=message;
  const channel=$("#channel");
  if(channel){channel.value=read("channel","Stable");channel.onchange=()=>{store("channel",channel.value);checkUpdates()}}
  const toggle=$("#checkAtLaunch");
  toggle.checked=startupEnabled();
  toggle.onchange=()=>localStorage.setItem("checkAtLaunch",toggle.checked?"on":"off");
}
function checkUpdates(){
  if(installing){updateDialog("Preparing installer…");return}
  updateDialog("Checking GitHub for stable releases…");
  checkChannel(++checkSerial);
}
function updateResult(token,version){
  const auto=token===startupToken;
  if(token!==checkSerial||(!auto&&(!modal.open||!$("#updateStatus"))))return;
  const valid=/^v?\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version);
  const split=v=>v.replace(/^v/,"").split(".").map(Number);
  const local=split(installedVersion);
  const diff=valid?(split(version).map((n,i)=>n-local[i]).find(n=>n!==0)||0):0;
  if(auto && diff<=0)return;
  if(auto && (modal.open||busy||document.activeElement.matches("input,textarea,[contenteditable]"))){
    const tools=$('button[aria-label="Tools"]');
    tools.classList.add("hasUpdate");
    tools.title="Update available • "+version+" • Check for updates";
    return;
  }
  if(auto)updateDialog("");
  $("#updateStatus").textContent=!valid?"Could not verify the latest version. Check your connection or visit Releases.":
    diff>0?"Update available • "+version:diff===0?"You have the latest stable release.":"Installed version is newer than the latest stable release.";
  offered=diff>0?version:"";
  updateActions();
}
function updateActions(){
  $("#updateActions").innerHTML=offered?
    '<button id="installUpdate" class="primary" onclick="installUpdate()">Install '+offered+'</button> '+
    btn("Later","modal.close()"):"";
}
async function installUpdate(){
  if(!offered||installing||!modal.open)return;
  if(busy){$("#updateStatus").textContent="Finish printing before updating.";return}
  installing=true;
  $("#updateActions").replaceChildren();
  $("#updateStatus").textContent="Downloading and verifying "+offered+"…";
  if(read("autoBackup",true)){
    await snapshot();
    if(recoveryError){installerResult("Backup unavailable. Export your designs before updating.");return}
  }
  if(busy||checkingDevice||!modal.open||!$("#updateStatus")){
    installerResult("Update paused. Reopen Check for updates when ready.");return;
  }
  native.installUpdate(offered);
}
function installerResult(message){
  installing=false;
  if(!modal.open){notice(message);return}
  if(!$("#updateStatus"))return;
  $("#updateStatus").textContent=message;
  updateActions();
}
function checkChannel(id){
 offered="";
 if(native?.beta&&read("channel","Stable")==="Beta")native.beta(id);
 else native.updates(id);
}
function betaResult(id,tag){
 if(id!==checkSerial)return;
 const valid=/^v\d+\.\d+\.\d+-beta\.\d+$/.test(tag);
 const local=installedVersion.split(".").map(Number);
 const newer=valid&&(tag.slice(1).split("-")[0].split(".").map((v,i)=>Number(v)-local[i]).find(Boolean)||0)>0;
 if(id===startupToken){
   if(!newer||read("betaSeen","")===tag||busy||modal.open)return;
   store("betaSeen",tag);
 }else if(!modal.open||!$("#updateStatus"))return;
 updateDialog(newer?"Preview available · "+tag+". Review the release and install manually from GitHub.":tag==="error"?"Could not check beta releases.":"No newer beta found. Switch to Stable for regular updates.");
}
