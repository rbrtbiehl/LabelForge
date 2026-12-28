"use strict";
const printWeights={
 "Economy":{density:104,fine:false},
 "Standard":{density:128,fine:false},
 "High Quality":{density:160,fine:true},
 "Maximum Black":{density:192,fine:true}
};
function qualityControls(p,number){
 return '<h3>Print quality</h3><label>Cartridge or tape description<input maxlength="64" id="cartridge" placeholder="e.g. 12 mm blue" value="'+esc(p.cartridge)+'"></label>'+
 '<p>Give each cartridge a separate profile name above. Choose a saved profile when changing rolls.</p>'+
 '<label>Artwork preset<select id="weightMode" onchange="setWeight(this.value)">'+
 [...Object.keys(printWeights),"Custom"].map(k=>'<option '+(p.quality===k?"selected":"")+'>'+k+'</option>').join("")+'</select></label>'+
 '<p>Start with D (Maximum Black). If small gaps fill in, try C (High Quality). A and B can leave broken strokes on some tapes.</p>'+
 number("density","Artwork darkness · 128 standard",60,200).replace('<input','<input oninput="customWeight()"')+
 '<label><input class="tick" type="checkbox" id="fineInk" '+(p.fine?"checked":"")+' onchange="customWeight()"> Reinforce thin strokes and small text</label>'+
 '<p>Changes which dots print. Solid black dots use the same heat. QR and barcode labels always use Standard. Inverted and logo designs skip stroke reinforcement.</p>'+
 '<label>Bluetooth LE packet spacing<select id="pace">'+[6,7,8,9].map(ms=>'<option value="'+ms+'" '+(p.pace===ms?"selected":"")+'>'+ms+' ms'+(ms===6?" · recommended":" · experimental")+'</option>').join("")+'</select></label>'+
 '<p>Keep 6 ms for normal use. Longer gaps can cause fading. This setting does not control feed speed or Bluetooth Classic.</p>'+
 '<div id="comparison"></div>';
}
function readQuality(){
 return {quality:$("#weightMode").value,cartridge:$("#cartridge").value.trim(),pace:+$("#pace").value,fine:$("#fineInk").checked};
}
function customWeight(){$("#weightMode").value="Custom"}
function setWeight(key){
 const weight=printWeights[key];if(!weight)return;
 $("#weightMode").value=key;$("#pf_density").value=weight.density;$("#fineInk").checked=weight.fine;
}
function qualityPolicy(obj,p){
 const kinds=obj.layers.length?obj.layers.filter(l=>!l.hidden).map(l=>l.kind):[obj.type];
 if(obj.length===40&&obj.headline==="40 mm"&&kinds.filter(k=>k==="Line").length===39)return {...printWeights.Standard,quality:"Standard · calibration"};
 if(kinds.some(k=>k==="QR"||k==="Barcode"))return {...printWeights.Standard,quality:"Standard · code protection"};
 return {...p,fine:p.fine&&obj.tone==="Black on white"&&!kinds.includes("Logo")};
}
function artSummary(obj,p){
 const q=qualityPolicy(obj,p);
 return q.quality+" · "+q.density+(q.fine?" · reinforced":"");
}
// Grow only continuous hairlines. Read an immutable mask so growth never cascades.
// Keep at least one white dot between parallel strokes and leave outer margins alone.
function reinforce(c){
 const w=c.width,h=88,x=c.getContext("2d"),frame=x.getImageData(0,0,w,h),pixels=frame.data;
 const mask=new Uint8Array(w*h);
 for(let i=0;i<mask.length;i++)mask[i]=pixels[i*4]===0?1:0;
 for(let y=2;y<h-2;y++)for(let col=2;col<w-2;col++){
   const i=y*w+col;
   if(mask[i])continue;
   const vertical=mask[i-1]&&!mask[i-2]&&!mask[i+1]&&mask[i-1-w]&&mask[i-1+w];
   const horizontal=mask[i-w]&&!mask[i-2*w]&&!mask[i+w]&&mask[i-w-1]&&mask[i-w+1];
   if(vertical||horizontal)pixels[i*4]=pixels[i*4+1]=pixels[i*4+2]=0;
 }
 x.putImageData(frame,0,0);
}
function finishArtwork(c,obj,p){
 const q=qualityPolicy(obj,p);
 mono(c,q.density,false);
 if(q.fine)reinforce(c);
}
function comparisonStrip(){
 const c=bitmap(512,96),x=c.getContext("2d");
 x.fillStyle="white";x.fillRect(0,0,512,96);
 Object.values(printWeights).forEach((p,i)=>{
   const tile=bitmap(128,96),g=tile.getContext("2d");
   g.fillStyle="white";g.fillRect(0,0,128,96);g.fillStyle="black";
   g.textAlign="center";g.font="700 24px Studio";g.fillText("Aa8 012",64,39);
   g.font="700 15px Studio";g.fillText("fine 6B 09",64,58);
   g.fillRect(16,66,96,1);g.fillRect(16,73,96,2);
   g.fillRect(16,6,22,10);g.fillRect(90,6,22,10);
   g.font="700 14px monospace";g.fillText("ABCD"[i]+" "+p.density,64,16);
   mono(tile,p.density,false);if(p.fine)reinforce(tile);
   x.drawImage(tile,i*128,0);
 });
 return c;
}
function compareWeights(){
 if(!fontsReady)return notice("Waiting for fonts");
 const c=comparisonStrip(),target=$("#comparison");
 target.innerHTML='<p>64 mm · A Economy (light draft) · B Standard · C High Quality · D Maximum Black (default). The black blocks should match. Choose the clearest small lettering with open holes in 8 and B.</p>'+
 '<p>Review uses the selected packet spacing. Save your settings before leaving this screen if you want to keep them.</p>'+
 grid(btn("Save test PNG","saveWeightPNG()"),btn("Review one strip","reviewWeights()","primary"));
 c.style.width="100%";c.style.imageRendering="pixelated";target.prepend(c);target.scrollIntoView({block:"nearest"});
 window.saveWeightPNG=()=>download(c.toDataURL().split(",")[1],true);
 window.reviewWeights=()=>{
   if(busy||checkingDevice)return notice("Wait for the printer to finish");
   const item={mm:64,raw:raster(c),image:c.toDataURL(),issues:["Compare A–D and the solid reference blocks"]};
   reviewItems([item],null,1,null,true,+$("#pace").value);
 };
}
helpTopics.push(["Print quality and cartridge settings",[
 "Tools → Printer & tape stores a preset, cartridge description and Bluetooth LE packet spacing per named profile. Use different names for different rolls. Existing saved profiles retain their old threshold until changed.",
 "The default is D, Maximum Black at 6 ms. Try C, High Quality, for fine detail. A and B can leave broken strokes on some tapes. Standard restores 128 without reinforcement. Maximum Black adds coverage and may close tiny gaps. Changing packet spacing cannot set printhead heat or tape speed.",
 "Compare four weights previews a single 64 mm strip. Save test PNG to compare the same image in another app at 64 × 12 mm. Review one strip still requires Send. Check the black blocks as well as the lettering. Keep QR codes and barcodes at Standard."
]]);
