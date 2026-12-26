"use strict";
const installedVersion="1.0.0";
let checkSerial=0;
function checkUpdates(){
  const token=++checkSerial;
  dialog("LabelForge "+installedVersion,
    '<p id="updateStatus" role="status">Checking GitHub for stable releases…</p>'+
    '<p>Back up your designs before updating. Download the '+(native?.linux?"Linux .deb":"Android APK")+' from Releases and install it over the current public version.</p>'+
    btn("Open GitHub releases","native.releases()","primary"));
  native.updates(token);
}
function updateResult(token,version){
  if(token!==checkSerial||!modal.open||!$("#updateStatus"))return;
  const text=$("#updateStatus");
  if(!/^v?\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version)){
    text.textContent="Could not verify the latest version. Check your connection or visit Releases.";
    return;
  }
  const split=v=>v.replace(/^v/,"").split(".").map(Number);
  const local=split(installedVersion),latest=split(version);
  const diff=latest.map((n,i)=>n-local[i]).find(n=>n!==0)||0;
  text.textContent=diff>0?"Update available • "+version:diff===0?"You have the latest stable release.":"Installed version is newer than the latest stable release.";
}
