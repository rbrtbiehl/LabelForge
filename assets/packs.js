"use strict";
// A badge references an existing subject and a vector surround, without duplicating font files.
const badges=new Map(),surrounds=["orbit","diamond","shield","postage","hex","sun","stamp","laurel","burst","arch","ticket","pearl"];
const subjects=[...woodcuts,...botanical,...visions.map(k=>"psychedelic-"+k),...Object.keys(icons).filter(k=>!k.startsWith("comic-")&&!k.startsWith("cannabis-")&&!k.startsWith("psychedelic-")).slice(0,2050)];
for(const s of subjects)for(const name of surrounds){
 const key="badge-"+name+"-"+s;
 badges.set(key,[name,s]);icons[key]="•";
}
artGroups.Badges="badge";
function paintBadge(g,key,size){
 const [name,s]=badges.get(key);
 g.save();g.scale(size/100,size/100);g.translate(50,50);
 g.strokeStyle=g.fillStyle="black";g.lineWidth=4;g.lineJoin="round";
 const circle=(x,y,r,solid=false)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);solid?g.fill():g.stroke()};
 const polygon=(n,r,inner=r)=>{
   g.beginPath();for(let i=0;i<n;i++){
     const angle=2*Math.PI*i/n,radius=i%2?inner:r;
     g.lineTo(Math.sin(angle)*radius,-Math.cos(angle)*radius);
   }g.closePath();g.stroke();
 };
 if(name==="orbit"){circle(0,0,46);circle(0,0,39)}
 if(name==="diamond")polygon(4,48);
 if(name==="hex")polygon(6,47);
 if(name==="burst")polygon(24,48,38);
 if(name==="stamp")g.strokeRect(-44,-44,88,88);
 if(name==="postage"){g.setLineDash([7,4]);g.strokeRect(-44,-44,88,88);g.setLineDash([])}
 if(name==="shield")g.stroke(new Path2D("M0 -46L42 -36V0Q41 32 0 47Q-41 32 -42 0V-36Z"));
 if(name==="ticket")g.stroke(new Path2D("M-45 -39H45V-10Q29 0 45 10V39H-45V10Q-29 0 -45 -10Z"));
 if(name==="arch")g.stroke(new Path2D("M-43 43V0A43 43 0 0 1 43 0V43Z"));
 if(["laurel","pearl","sun"].includes(name)){
   if(name==="sun")circle(0,0,37);
   for(let i=0;i<20;i++){
     g.rotate(Math.PI/10);
     if(name==="pearl")circle(0,43,4,true);
     if(name==="sun")g.fillRect(-2,41,4,8);
     if(name==="laurel"&&i!==9){g.beginPath();g.ellipse(0,43,3,8,.85,0,2*Math.PI);g.fill()}
   }
 }
 const edge=name==="diamond"?21:27;
 g.translate(-edge,-edge);paintSymbol(g,s,edge*2);g.restore();
}
const printCollections=[
 ["Apothecary","flask-conical","Tonics|Bitters|Herbal tea|Botanical|Tincture|Salve|Elixir|Extract|Chamomile|Lavender|Juniper|Rosewater"],
 ["Americana","star","Workshop|Handmade|Heritage|Custom|Roadhouse|Classics|Motor club|Barber|Anchor|Heart|Flash|Lucky"],
 ["Gothic","moon","Midnight|Raven|Relic|Cathedral|Alchemy|Lunar|Oracle|Velvet|Candle|Eclipse|Runes|Chapel"],
 ["Street art","spray-can","Crew|Stencil|Paint|Caps|Blackbook|Markers|Ink|Outline|Wildstyle|Throwback|Paste up|Sketches"],
 ["Arcade","gamepad-2","Player one|Player two|High score|Continue|Boss level|Game over|Extra life|Insert coin|Tokens|Power up|Bonus|Start"],
 ["Motorsport","car","Drift car|Tire rack|Wheel nuts|Track box|Helmet|Pit kit|Tow strap|Spare parts|Front left|Rear right|Race fuel|Radio"],
 ["Production","camera","Camera A|Camera B|Batteries|Timecode|Media cards|Audio|Lenses|ND filters|Chargers|Gimbal|Tripod|Drone kit"],
 ["Cable tags","cable","HDMI|SDI|USB-C|XLR|DMX|Network|Power|Return|Program|Monitor|Input|Output"],
 ["Pantry","utensils","Dry goods|Coffee|Tea|Soup|Stock|Frozen|Flour|Sugar|Salt|Spices|Leftovers|Meal prep"],
 ["Warnings","triangle-alert","Hands off|Mine|Probably fine|Ask first|Good luck|Nice try|Spicy as hell|Not yours|Do not lick|Chaos inside|Bad ideas|Broken again"],
 ["Seasons","gift","Winter|Spring|Summer|Autumn|Birthday|New Year|Halloween|Thank you|Valentine|Christmas|Holiday|Best wishes"],
 ["Optical","eye","Vortex|Saturn|Third eye|Pinwheel|Tunnel|Eclipse|Mirage|Prism|Melt|Flower|Orbit|Portal"],
 ["Flower sets","leaf","Flower|Reserve|Harvest|Cure|Indoor|Outdoor|Greenhouse|Small buds|Whole buds|Trim|Sample|Batch"],
 ["Extract sets","droplet","Rosin|Resin|Concentrate|Solventless|Fresh press|Cold cure|Hash|Wax|Shatter|Badder|Sauce|Diamonds"],
 ["Edible sets","candy","Gummies|Chocolate|Cookies|Brownies|Candy|Drops|Mints|Caramel|Bites|Honey|Syrup|Chews"]
];
function addPrintCollections(){
 const names=["Deco","Woodcut","Bold","Classic","Night","Seal","Minimal","Ribbon","Halo","Reverse","Retro","Orbit"];
 const fonts=["Oswald","Rye","Anton","Lora","Studio","Bitter","SpaceMono","BebasNeue","Cinzel","Bungee","Lobster","Orbitron"];
 for(const [i,[group,sym,words]] of printCollections.entries()){
   const plant=i>=12,optical=i===11;
   for(let j=0;j<(optical?12:6);j++)words.split("|").forEach((title,k)=>{
     const original=plant?woodcuts[(k+7*i+j)%woodcuts.length]:optical?"psychedelic-"+visions[k]:Object.hasOwn(icons,sym)?sym:"star";
     const symbol=j<2?original:"badge-"+surrounds[j]+"-"+original;
     const detail=plant?title+" · "+(i===14?"{piece} / {total}":["{weight}","{lot}","{packed}"][j%3]):["{brand}","{date}","No. {n}","{info}","{lot}","{name}"][j%6];
     starters.push([title+" · "+names[j],{headline:plant?"{strain}":title.toUpperCase(),detail:detail==="{name}"?"#{n}":detail,symbol:Object.hasOwn(icons,symbol)?symbol:original,
       face:fonts[j],border:j===2?"None":borders[5+(k*7+j*11+i*31)%(borders.length-5)],length:plant?86:68,side:j%2?"Right":"Left",tone:[4,9].includes(j)?"White on black":"Black on white",sub:19},group]);
   });
 }
}
const desks={
 General:["Essentials","Home","Gifts","Seasons","Warnings","Arcade","Americana","Gothic","Street art","Apothecary"],
 Kitchen:["Kitchen","Pantry"],
 Workshop:["Workshop","Motorsport","Cable tags","Inventory"],
 Business:["Inventory","Office","Production","Studio gear"],
 Cannabis:["Cannabis","Flower sets","Extract sets","Edible sets","Edibles","Rosin jars","Psychedelic","Optical"]
};
function workspaces(){
 const group=read("desk","General"),plant=group==="Cannabis";
 dialog("Workspaces & packs",'<p>Choose shortcuts without changing the current draft.</p><select id="desk" aria-label="Workspace" onchange="store(\'desk\',this.value);workspaces()">'+Object.keys(desks).map(k=>'<option '+(k===group?"selected":"")+'>'+k+'</option>').join("")+'</select>'+
 grid(...desks[group].map(g=>btn(g,"openTemplates('"+g+"')")))+
 (plant?grid(btn("Strains & records","productMenu()"),btn("Lot history","lots()"),btn("Jar sizes","matchingSets()"),btn("Terpene strip","terpeneStrip()")):"")+
 '<h3>Portable template packs</h3><p>Export an editable collection for another device. Import a downloaded LabelForge collection through the backup picker. Imported templates use library space.</p><select aria-label="Collection" id="packName">'+groups().slice(1).map(g=>'<option>'+g+'</option>').join("")+'</select>'+
 grid(btn("Export pack","exportPack()"),btn("Import pack","restore()")));
}
function packDesigns(group){
 return starters.filter(t=>(t[2]||"Essentials")===group).map(([name,v])=>({...base,...v,name,collection:group}));
}
function exportPack(){
 const content=JSON.stringify(packDesigns($("#packName").value));
 const reader=new FileReader();reader.onload=()=>download(reader.result.split(",")[1],false);reader.readAsDataURL(new Blob([content]));
}
function lots(){
 const products=read("products",[]);
 dialog("Saved lot records",'<p>Save a new profile for each harvest or batch. Delete removes the record from this list.</p>'+btn("Save a profile","productMenu()")+
 products.map((p,i)=>'<div class="proCard">'+esc([p.strain||p.name,p.lot,p.harvest,p.cure,p.packed,p.terps].filter(Boolean).join(" · "))+btn("Use record","applyProduct(read('products',[])["+i+"])")+'</div>').join(""));
}
function terpeneStrip(){
 dialog("Terpene strip",'<p>Enter up to three verified values in percent. Bar lengths are relative to the largest value.</p>'+[0,1,2].map(i=>grid('<label>Name<input maxlength="24" id="term'+i+'"></label>','<label>Percent<input type="number" min="0" max="100" step="any" id="pct'+i+'"></label>')).join("")+btn("Create strip","makeStrip()"));
}
function makeStrip(){
 const layers=[],rows=[0,1,2].map(i=>[$("#term"+i).value.trim(),$("#pct"+i).value]).filter(([name,v])=>name||v);
 if(!rows.length||rows.some(([name,v])=>!name||!v||!(+v>0&&+v<=100))||rows.reduce((s,row)=>s+Number(row[1]),0)>100)return notice("Check names and percentages");
 const max=Math.max(...rows.map(row=>+row[1]));
 rows.forEach(([name,v],i)=>{
   const y=44+26*(i-(rows.length-1)/2),w=Math.max(1,Math.round(+v*210/max));
   layers.push(layer("Text",{x:28,y,w:284,h:21,text:name+" "+v+"%"}),layer("Line",{x:56+w/12,y,w,h:10}));
 });
 load({...base,headline:"Terpene profile",detail:"",type:"None",border:"None",length:75,layers});
}
