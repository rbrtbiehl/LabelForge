"use strict";
const productFields={cure:"Cure date",lab:"Lab report URL",warning:"Warning",info:"Product information",piece:"THC per piece (include units)",total:"THC per package (include units)",flavor:"Flavor",pressed:"Press date",strain:"Strain",kind:"Type",weight:"Net weight",lot:"Lot",thc:"THC",cbd:"CBD",terps:"Terpenes",harvest:"Harvest date",packed:"Pack date",brand:"Brand"};
const productDefaults=Object.fromEntries(Object.keys(productFields).map(k=>[k,""]));
const collection = [
["Flower jar","{strain}","FLOWER   /   {weight}","cannabis","ArchivoBlack"],
["Strain & type","{strain}","{kind}   •   {weight}","leaf","Rye"],
["Batch seal","LOT {lot}","{strain}   /   {packed}","badge-check","SpaceMono"],
["Harvest record","{strain}","Harvested {harvest}","sprout","RobotoSlab"],
["Packed date","{strain}","Packed {packed}   •   {lot}","calendar","Fredoka"],
["Flower potency","{strain}","THC {thc}    CBD {cbd}","cannabis","Anton"],
["Terpene profile","{strain}","{terps}","citrus","Bitter"],
["House brand","{brand}","{strain}   •   {weight}","crown","Cinzel"],
["Pre-roll tube","{strain}","PRE-ROLL   /   {weight}","flame","BebasNeue"],
["Gummy pouch","{strain}","GUMMIES   •   {weight}","candy","LilitaOne"],
["Chocolate bar","{brand}","CHOCOLATE  /  LOT {lot}","candy-cane","Lobster"],
["Tincture","{strain}","TINCTURE   •   LOT {lot}","pipette","PlayfairDisplay"],
["Extract jar","{strain}","EXTRACT   /   {weight}","droplet","Orbitron"],
["Rosin","{strain}","ROSIN   •   {lot}","droplets","Righteous"],
["Hash","{strain}","HASH   /   {weight}","layers","BlackOpsOne"],
["Cartridge","{strain}","CARTRIDGE   •   {weight}","battery","BarlowCondensed"],
["Seed envelope","{strain}","SEEDS   •   LOT {lot}","sprout","SpecialElite"],
["Plant tag","{strain}","PLANT {n}   /   {date}","flower-2","Oswald"],
["Sample bag","{strain}","SAMPLE {n}   •   {lot}","test-tube","SpaceMono"],
["Storage tin","{strain}","{brand}","box","AbrilFatface"],
["Jar number","JAR {n}","{strain}   •   {lot}","hash","Bungee"],
["Citrus series","{strain}","{terps}","citrus","Pacifico"],
["Berry series","{strain}","{kind}   /   {weight}","cherry","Courgette"],
["Botanical strip","{strain}","","flower","PermanentMarker"],
["Minimal cultivar","{strain}","{harvest}","leaf","Caveat"],
["Night collection","{strain}","{brand}   •   {kind}","moon-star","Lora"],
["Sun collection","{strain}","{brand}   •   {kind}","sun","Ultra"],
["Lot tracker","{lot}","{strain}","scan","SairaCondensed"],
["Storage warning","CONTAINS CANNABIS","Keep away from children","triangle-alert","Oswald"],
["Food warning","CONTAINS THC","Keep separate from food","octagon-alert","Anton"],
["Camera card","CAM {n}","FORMAT AFTER BACKUP","camera","BlackOpsOne","Studio gear"],
["Drone case","DRONE KIT","FIELD EQUIPMENT","plane","Orbitron","Studio gear"],
["Drive archive","DRIVE {n}","BACKED UP {date}","hard-drive","SpaceMono","Studio gear"],
["Lens pouch","LENS KIT","FILTERS  /  77 mm","aperture","Righteous","Studio gear"],
["Battery wrap","BATTERY {n}","Charged {date}","battery-charging","Teko","Studio gear"],
["Audio bag","WIRELESS MIC","TX {n}","mic","SairaCondensed","Studio gear"],
["Power supply","DC POWER","12 V   /   UNIT {n}","zap","Bungee","Workshop"],
["Bin number","BIN {n}","HARDWARE","boxes","RubikMonoOne","Workshop"],
["Tool drawer","HAND TOOLS","","hammer","Anton","Workshop"],
["Service tag","INSPECTED","{date}   /   {n}","clipboard-check","SpecialElite","Workshop"],
["Spice jar","SMOKED PAPRIKA","","flame","Rye","Kitchen"],
["Coffee roast","HOUSE ROAST","Roasted {date}","coffee","AlfaSlabOne","Kitchen"],
["Tea tin","EARL GREY","LOOSE LEAF","leaf","PlayfairDisplay","Kitchen"],
["Preserves","Strawberry jam","Made {date}","cherry","Pacifico","Kitchen"],
["Bakery bag","Fresh cookies","Baked {date}","cookie","Lobster","Kitchen"],
["Packed lunch","LUNCH","Packed {date}","apple","BalsamiqSans","Kitchen"],
["Handmade","Made with love","{date}","heart","Caveat","Gifts"],
["Birthday","Happy Birthday!","With love","cake-slice","Courgette","Gifts"],
["Party favor","THANK YOU","For celebrating with us","party-popper","Fredoka","Gifts"],
["Wedding favor","Our day","{date}","heart","Cinzel","Gifts"],
["Dog treats","GOOD DOG","Treats   •   {date}","dog","LilitaOne","Home"],
["Travel case","TRAVEL KIT","Bag {n}","luggage","ArchivoBlack","Home"],
["File folder","RECEIPTS","Filed {date}","folder","Bitter","Home"],
["Moving box","BOX {n}","FRAGILE","package","BebasNeue","Home"],
];
function addCollection(){
 for(const [name,headline,detail,symbol,face,group="Cannabis"] of collection){
   const i=starters.length;
   const data={headline,detail,symbol,face,length:60,
      border:["Round","Square","Double","None","Dashed"][i%5],
      side:i%4===0?"Right":"Left",align:i%3===0?"Left":"Center"};
   if(name==="Lot tracker") Object.assign(data,{type:"QR",code:"{lot}",border:"None"});
   if(name==="Night collection") data.tone="White on black";
   starters.push([name,data,group]);
 }
}
function productKeys(obj){
 const text=obj.layers?.length?obj.layers.filter(v=>!v.hidden&&["Text","QR","Barcode"].includes(v.kind)).map(v=>v.text).join(" "):[obj.headline,obj.detail,["QR","Barcode"].includes(obj.type)?obj.code:""].join(" ");
 return Object.keys(productFields).filter(k=>text.includes("{"+k+"}"));
}
function gallery(limit=24){
 const query=$("#query").value.toLowerCase().trim(),group=$("#group").value;
 const target=$("#cards");
 target.replaceChildren();
 const old=d, was=clipped;let found=0;
 try{
 const custom=group==="My templates";
 const ordered=custom?shelf.filter(v=>v.collection).map(v=>[v.name,v,v.collection]):group==="All"?balanced:starters;
 ordered.forEach(([name,v,g="Essentials"],i)=>{
   if(!custom&&(group==="Ornate"?!editions.some(e=>e[0]===name&&e[1]===v.headline&&e[5]===v.border):(group!=="All" && group!==g)))return;
   if(![name,g,v.headline,v.detail,v.symbol,v.face,v.border,v.layers?"layered":"",g==="Psychedelic"?"trippy tripped out optical":"",g==="Edibles"?"edible cannabis":"",g==="Rosin jars"?"rosin jar cannabis":""].join(" ").toLowerCase().includes(query))return;
   if(++found>limit)return;
   d={...base,...v};
   const card=document.createElement("button");
   card.className="card";
   if(!custom)card.append(render(0));
   card.append(document.createTextNode(custom?g+" · "+name:name));
   card.onclick=()=>{
     load({...v,name});
   };
   target.append(card);
 });
 }finally{d=old;clipped=was;}
 $("#moreCards").hidden=found<=limit;$("#moreCards").onclick=()=>gallery(limit+24);$("#matches").textContent=found+" matches";
 if(!target.childElementCount)target.textContent="No matching templates";
}
function templates(){
 const options=["All","Ornate","My templates",...groups().slice(1)];
 return '<h3>'+starters.length+' templates</h3><div class="grid"><input aria-label="Search templates" id="query" type="search" placeholder="Search templates" oninput="gallery()"><select id="group" aria-label="Collection" onchange="gallery()">'+
 options.map(g=>'<option>'+g+'</option>').join("")+'</select></div><p id="matches"></p><div id="cards"></div><button class="wide" id="moreCards">Show more templates</button>';
}
const themes={
 Cannabis:"cannabis leaf sprout flower flower-2 cherry citrus grape apple hop wheat sun moon-star droplet droplets pipette flask-conical test-tube pill-bottle candy cookie wind cannabis-off triangle-alert octagon-alert",
 Studio:"camera aperture mic video film clapperboard battery camera-off cable headphones hard-drive laptop monitor radio music plane",
 Kitchen:"cookie cooking-pot coffee cup-soda cake-slice cherry apple carrot ice-cream-cone milk pizza popcorn sandwich soup utensils",
 Gifts:"gift cake heart party-popper ribbon bow-arrow flower bouquet stars sparkles balloon crown diamond gem",
 Tools:"hammer wrench drill screwdriver ruler pencil scissors bolt nut cog settings toolbox boxes package tag cable plug zap",
};
function chooseFace(layerMode=false){
 dialog("Typefaces",'<input id="faceFind" placeholder="Search typefaces" type="search" aria-label="Search typefaces"><div class="samples"></div>');
 const sample=expand(layerMode?d.layers[selected].text:d.headline,idx).slice(0,300)||"LabelForge";
 const target=$(".samples");const custom=document.createElement("input");custom.value=sample;custom.setAttribute("aria-label","Preview wording");custom.oninput=()=>target.querySelectorAll("span").forEach(el=>el.textContent=custom.value);target.before(custom);
 for(const f of ["Studio","Lora","Oswald",...(d.custom?["Imported"]:[]),...Object.keys(faces)]){
   const b=document.createElement("button"),span=document.createElement("span");
   span.style.fontFamily=f;span.textContent=sample;b.dataset.face=faces[f]||f;
   b.append(span,document.createTextNode(b.dataset.face));
   b.onclick=()=>{modal.close();if(layerMode)updateLayer({face:f},true);else edit("face",f,true)};
   target.append(b);
 }
 $("#faceFind").oninput=e=>{for(const b of target.children)b.hidden=!b.dataset.face.toLowerCase().includes(e.target.value.trim().toLowerCase())};
}
