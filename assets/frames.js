"use strict";
const trims={
 "Art Deco":["M0 9H7V5H14V2H26V5H33V9H40 M12 10H28","M2 6L18 6L14 10H6Z"],
 "Wheat":["M0 7H36","M16 7Q7 -4 0 2Q6 9 16 7M35 7Q27 17 18 11Q24 5 35 7"],
 "Fleur":["M0 6H8M32 6H40","M8 6Q14 -3 18 6L20 0L23 6Q26 -3 32 6L20 12Z"],
 "Guilloche":["M0 6Q10 -4 20 6T40 6M0 6Q10 16 20 6T40 6","M8 6L10 4L12 6L10 8ZM28 6L30 4L32 6L30 8Z"],
 "Marquee":["M0 6H10M20 6H30","M10 6L15 1L20 6L15 11ZM30 6L35 3L40 6L35 9Z"],
 "Acanthus":["M0 7Q12 -3 24 7T48 7","M6 5Q15 -4 23 7Q15 10 6 5M28 8Q33 1 44 9Q36 16 28 8"],
 "Star chart":["M0 6H12M28 6H40","M20 0L22 4L27 6L22 8L20 12L18 8L13 6L18 4Z"],
 "Greek key":["M0 10H17V2H5V6H11M17 2H24V10H34V6H30M34 10H40",""],
 "Twisted rope":["M0 11L12 1H21L9 11H0M15 11L27 1H36L24 11H15",""],
 "Honeycomb":["M0 6L5 1H15L20 6L15 11H5ZM20 6H30",""],
 "Scallop":["M0 1Q10 19 20 1","M7 2H13L10 6Z"],
 "Filigree":["M0 6H6C8 -2 20 0 17 7C15 12 10 9 12 6M17 7L23 6C26 -2 35 0 34 7Q32 13 29 7M34 7H40",""],
 "Western":["M0 6H8M32 6H40","M8 6L16 1L24 6L16 11ZM24 6L28 2L32 6L28 10Z"],
 "Checker":["","M0 1H6V7H0ZM6 7H12V12H6Z"],
 "Sunrise":["M0 11H30M7 11A8 8 0 0 1 23 11M2 3L5 6M28 3L25 6","M11 11A4 4 0 0 1 19 11Z"],
 "Bamboo":["M0 7H40M4 1V11","M10 7Q14 -3 26 2L11 7Q22 5 32 11Q17 15 10 7"],
 "Celtic":["M0 6L6 1H18L30 11H42L48 6M0 6L6 11H18L30 1H42L48 6",""],
 "Postage":["M0 9H4V3H10V9H14",""],
 "Chain":["M6 2H18A4 4 0 0 1 18 10H6A4 4 0 0 1 6 2M14 6H32",""],
 "Pyramid":["M0 10L12 1L24 10Z","M8 10L12 6L16 10Z"],
 "Cannabis vine":["M0 7H11M33 7H44","M22 11L12 10L16 8L10 4L18 6L15 1L21 5L22 0L24 5L29 1L26 6L34 4L28 8L32 10Z"],
 "Railroad":["M0 2H18M0 10H18","M3 0H7V12H3Z"],
 "Wave":["M0 10Q8 -7 18 6Q10 0 10 10H26",""],
 "Ledger":["M0 2H52M0 10H52","M20 6L26 2L32 6L26 10Z"]
};
const pitches=[40,36,40,40,40,48,40,40,30,30,20,40,40,12,30,40,48,14,26,24,44,18,26,52];
const borders=["Round","Square","Double","Dashed","None",...Object.keys(trims)];
const pairs=new Map();
for(const top of Object.keys(trims))for(const bottom of Object.keys(trims).slice(0,21)){
 if(top===bottom)continue;
 const name=top+" / "+bottom;pairs.set(name,[top,bottom]);borders.push(name);
}
const ornamental=key=>Object.hasOwn(trims,key)||pairs.has(key);
function sidePad(){return Math.max(d.margin*8,ornamental(d.border)?24:0)}
function decorate(g,w,key){
 if(pairs.has(key)){
   pairs.get(key).forEach((part,i)=>{
     g.save();g.beginPath();g.rect(0,i*44,w,44);g.clip();decorate(g,w,part);g.restore();
   });return;
 }
 const [stroke,fill]=trims[key],pitch=pitches[Object.keys(trims).indexOf(key)];
 const n=Math.max(1,Math.round((w-40)/pitch)),dx=(w-40)/n;
 const a=new Path2D(stroke),b=new Path2D(fill);
 g.save();g.lineWidth=2;g.strokeStyle=g.fillStyle="black";g.lineJoin="round";
 for(let y=0;y<2;y++){
   g.save();if(y){g.translate(0,88);g.scale(1,-1)}
   g.fillRect(15,2,w-30,2);
   for(let j=0;j<n;j++){
     g.save();g.translate(20+j*dx,5);g.scale(dx/pitch,.8);
     g.stroke(a);g.fill(b);g.restore();
   }
   g.restore();
 }
 for(let side=0;side<2;side++){
   g.save();if(side){g.translate(w,0);g.scale(-1,1)}
   const index=Object.keys(trims).indexOf(key);
   if([0,4,7,13,17,19,21].includes(index)){
     g.lineWidth=3;g.stroke(new Path2D("M20 3H10V10H4V78H10V85H20M20 9H16V16H10V72H16V79H20"));
     g.fill(new Path2D("M14 44L18 32L22 44L18 56Z"));
   }else if([1,2,5,11,15,20].includes(index)){
     g.stroke(new Path2D("M21 3C-3 2 4 25 9 32Q17 44 9 56C4 63 -3 86 21 85M21 10Q10 10 14 19M21 78Q10 78 14 69"));
     g.fill(new Path2D("M17 44Q10 30 19 21Q25 32 17 44Q25 56 19 67Q10 58 17 44M7 44L3 36L1 44L3 52Z"));
   }else{
     g.lineWidth=3;g.stroke(new Path2D("M21 3Q5 4 5 19V69Q5 84 21 85"));
     g.fill(new Path2D("M14 33L20 44L14 55L9 44Z M14 12L18 19L14 26L10 19Z M14 62L18 69L14 76L10 69Z"));
   }
   g.restore();
 }
 g.restore();
}
function frameGallery(filter=""){
 dialog("Frames & borders",btn("Browse 28 ornate templates","openTemplates(\'Ornate\')","primary")+'<p>Choose a single motif or a paired top and bottom.</p><select id="frameFilter" aria-label="Top motif" onchange="frameGallery(this.value)"><option value="">Original frames</option>'+Object.keys(trims).map(k=>'<option '+(k===filter?"selected":"")+'>'+k+'</option>').join("")+'</select><div class="frames"></div>');
 const old=d,was=clipped;
 try{
   for(const border of borders.filter(k=>filter?pairs.get(k)?.[0]===filter:!pairs.has(k))){
     d={...base,headline:"",detail:"",type:"None",layers:[layer("Line",{hidden:true})],length:36,border};
     const button=document.createElement("button");button.className=border===old.border?"picked":"";
     button.append(render(0),document.createTextNode(border));
     button.onclick=()=>{modal.close();edit("border",border,true)};
     $(".frames").append(button);
   }
 }finally{d=old;clipped=was}
}
// Templates use editable layers and live product tokens. A reverse panel is a tape setting.
const editions=[
 ["Herbarium","{strain}","FLOWER   •   {weight}","flower-cola","veined-leaf","Acanthus","Cinzel"],
 ["Alpine reserve","{strain}","RESERVE    /    LOT {lot}","mountain-sun","pine-forest","Western","Rye"],
 ["Lunar collection","{strain}","{kind}    •    {weight}","crescent","moon-stars","Star chart","CinzelDecorative"],
 ["Botanical press","{strain}","HARVEST   {harvest}","flower-branch","botanical-wreath","Wheat","PlayfairDisplay"],
 ["Apothecary","{strain}","{weight}","apothecary","laurel","Filigree","AbrilFatface"],
 ["Citrus notes","{strain}","{terps}","terpene-citrus","sun-rays","Sunrise","Lobster"],
 ["Berry notes","{strain}","{terps}","berry-branch","indica-fan","Bamboo","Courgette"],
 ["Artisan rosin","{strain}","ROSIN    •    {weight}","rosin-drop","crystal-cluster","Art Deco","Bungee"],
 ["Crystal reserve","{strain}","LOT {lot}","crystal-cluster","sacred-geometry","Honeycomb","Orbitron"],
 ["Heritage tin","{brand}","{strain}    •    {weight}","mason-jar","twin-buds","Cannabis vine","Rye"],
 ["Seed archive","{strain}","SEEDS   /   LOT {lot}","seed-pair","seedling","Ledger","Bitter"],
 ["Roots collection","{strain}","{brand}    •    {kind}","roots","sativa-fan","Celtic","GrenzeGotisch"],
 ["Pre-roll sleeve","{strain}","PRE-ROLL    /    {weight}","pre-roll","wings","Guilloche","Oswald"],
 ["Royal flower","{strain}","{brand}    /    {weight}","crown","laurel","Fleur","Cinzel"],
 ["Honey collection","{strain}","HONEY    /    {weight}","honeycomb","flower-branch","Honeycomb","BreeSerif"],
 ["Festival series","{strain}","{terps}","eye","butterfly","Marquee","Righteous"],
 ["Coffee roaster","House Roast","ROASTED   {date}","coffee","bean","Art Deco","Rye","Kitchen"],
 ["Pantry engraving","Rosemary","DRIED HERBS    /    {date}","sprout","leaf","Acanthus","PlayfairDisplay","Kitchen"],
 ["Canning season","Peach preserves","PACKED   {date}","cherry","heart","Scallop","Lobster","Kitchen"],
 ["Cinema case","CAMERA  {n}","FIELD EQUIPMENT","film","camera","Marquee","Oswald","Studio gear"],
 ["Sound department","AUDIO  {n}","WIRELESS    /    FIELD KIT","mic","headphones","Railroad","Bungee","Studio gear"],
 ["Wedding seal","With love","THANK YOU    •    {date}","heart","flower","Filigree","Courgette","Gifts"],
 ["Artisan wrap","Handmade","SMALL BATCH    /    {n}","scissors","gift","Twisted rope","Bitter","Gifts"],
 ["Travel journal","TRAVEL LOG","TRIP {n}    /    {date}","plane","compass","Postage","SpecialElite","Travel"],
 ["Workshop plate","TOOLS  {n}","SHOP INVENTORY","hammer","wrench","Checker","BlackOpsOne","Workshop"],
 ["Garden journal","Wildflowers","PLANTED   {date}","flower-2","sun","Wheat","PlayfairDisplay","Garden"],
 ["Library plate","EX LIBRIS","PERSONAL COLLECTION","book","feather","Greek key","Cinzel","Home"],
 ["Archive sleeve","NEGATIVES","ARCHIVE   /   {n}","camera","film","Ledger","SpaceMono","Office"]
];
function addEditions(){
 const additions=editions.map(([name,headline,detail,left,right,border,face,group="Cannabis"],i)=>{
   const mark=k=>group==="Cannabis"?"cannabis-engraved-"+k:k;
   const items=[];
   const iconAt=(symbol,x,h=54)=>items.push(layer("Icon",{symbol:mark(symbol),x,w:h,h}));
   const rule=(x,y,w,h,angle=0)=>items.push(layer("Line",{x,y,w,h,angle}));
   const diamond=(x,y,w=6)=>items.push(layer("Box",{x,y,w,h:w,angle:45}));
   const caption=(text,x,y,w,h,face)=>items.push(layer("Text",{text,x,y,w,h,face}));
   const divider=x=>{rule(x,44,2,44);for(const y of [22,66])diamond(x,y)};
   const medallion=(x,k)=>{
     items.push(layer("Oval",{x,w:54,h:54}),layer("Oval",{x,w:47,h:47}));
     iconAt(k,x,42);
   };
   const layout=[0,1,2,3,4,0,2,1,4,3,0,2,1,3,4,0,2,3,0,1,4,2,0,1,4,3,0,2][i];
   if(layout===0){
     iconAt(left,9);iconAt(right,91);divider(16);divider(84);
     caption(headline,50,34,391,36,face);caption(detail,50,62,390,17,"Studio");
   }else if(layout===1){
     iconAt(left,10);
     for(const x of [16,84])for(const y of [25,44,63])diamond(x,y,y===44?9:4);
     medallion(91,right);
     caption(headline,50,34,375,35,face);caption(detail,50,62,378,17,"SpaceMono");
   }else if(layout===2){
     medallion(10,left);divider(17);
     caption(headline,54,33,412,34,face);
     caption(detail,54,62,282,17,"Studio");
     for(const x of [25,83]){rule(x,62,44,2);diamond(x,62)}
     for(const y of [26,44,62])diamond(94,y,y===44?10:6);
   }else if(layout===3){
     iconAt(left,10,52);
     for(const x of [16,84]){rule(x,44,2,52);rule(x+(x===16?1:-1),44,2,34)}
     iconAt(right,90,52);
     caption(headline,50,32,375,31,face);caption(detail,50,63,350,16,"Studio");
     rule(33,52,171,2);rule(67,52,171,2);diamond(50,52,5);
   }else{
     iconAt(left,10);divider(17);caption(headline,42,44,275,42,face);
     items.push(layer("Box",{x:81,y:44,w:154,h:40}),layer("Box",{x:81,y:44,w:146,h:32}));
     caption(detail,81,44,134,21,"BarlowCondensed");
   }
   return [name,{name,headline,detail,length:76,border,face,symbol:mark(left),layers:items,tone:[2,7,19].includes(i)?"White on black":"Black on white"},group];
 });
 starters.unshift(...additions);
}
