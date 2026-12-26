"use strict";
// Original black and white designs for the P12's 88 active dots.
const visions=["vortex","saturn","third-eye","pinwheel","tunnel","eclipse","mirage","prism","melt","flower","orbit","portal"];
for(const k of visions)icons["psychedelic-"+k]="•";
function vision(g,key,size){
 g.save();g.scale(size/100,size/100);g.translate(50,50);
 const tau=2*Math.PI;
 const path=(d,fill=false,width=4,color="black")=>{
   g.lineWidth=width;g.strokeStyle=g.fillStyle=color;const p=new Path2D(d);
   if(fill)g.fill(p);else g.stroke(p);
 };
 const disk=(r,c="black",x=0,y=0)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
 const around=(n,fn)=>{g.save();for(let j=0;j<n;j++){fn(j);g.rotate(tau/n)}g.restore()};
 g.lineCap=g.lineJoin="round";g.strokeStyle="black";g.lineWidth=4;
 switch(key.slice(12)){
 case "vortex":
   g.beginPath();
   for(let i=0;i<380;i++){const a=i/12,r=2+i*.118;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
   g.lineWidth=5;g.stroke();break;
 case "saturn":
   g.rotate(-.42);disk(32);path("M-46 -4Q0 20 46 -4",false,12,"white");
   path("M-31 -12C-91 12 91 12 31 -12",false,5);
   path("M-25 -37h14M-18 -44v14M30 30h14M37 23v14");break;
 case "third-eye":
   path("M-47 0Q0 -51 47 0Q0 51 -47 0Z",false,5);
   disk(21);disk(14,"white");disk(9);disk(4,"white",4,-4);
   for(let j=-2;j<=2;j++){g.save();g.rotate(.44*j);path("M0 -32V-46M0 32V46");g.restore()}break;
 case "pinwheel":
   around(8,()=>path("M0 0Q36 -6 19 -42L3 -46Q24 -19 0 0",true));disk(8);break;
 case "tunnel":
   for(let j=0;j<7;j++){g.rotate(.14);const r=39-j*5.4;g.lineWidth=3;g.strokeRect(-r,-r,2*r,2*r)}break;
 case "eclipse":
   around(18,()=>path("M0 -35L-4 -46L4 -46Z",true));disk(31);disk(24,"white",6,-3);
   path("M10 -21L14 -6L28 -2L14 2L10 17L6 2L-8 -2L6 -6Z",true);break;
 case "mirage":
   for(let j=0;j<7;j++){g.save();g.translate(0,(j-3)*11);path("M-44 0Q-33 -18 -22 0T0 0T22 0T44 0",false,5);g.restore()}break;
 case "prism":
   path("M-47 34L0 -43L47 34ZM-32 26L0 -25L32 26ZM-17 18L0 -9L17 18Z",false,4);disk(4,"black",0,9);break;
 case "melt":
   disk(39,"black",0,-8);disk(32,"white",0,-8);
   for(const i of [-13,13]){disk(6,"black",i,-15);path("M"+i+" -20v13",false,8)}
   path("M-19 0Q0 24 19 0",false,5);
   path("M-20 24V39M-5 28V34M10 26V45M23 21V33",false,7);break;
 case "flower":
   around(10,()=>path("M0 -10C-28 -56 28 -56 0 -10Z",false,3));disk(13);disk(6,"white");break;
 case "orbit":
   around(3,()=>{g.beginPath();g.ellipse(0,0,46,15,0,0,tau);g.stroke();disk(6,"black",42,6)});disk(8);break;
 case "portal":
   for(let r=43;r>=7;r-=9)path("M-"+r+" 39V0A"+r+" "+r+" 0 0 1 "+r+" 0V39",false,5);break;
 }
 g.restore();
}
const trips=[
 ["Liquid Orbit","saturn","orbit","Guilloche","Orbitron"],
 ["Third Eye","third-eye","vortex","Star chart","Righteous"],
 ["Melt Mode","melt","mirage","Wave","Creepster"],
 ["Prism Shift","prism","tunnel","Pyramid","Bungee"],
 ["Velvet Vortex","vortex","flower","Scallop","Lobster"],
 ["Electric Bloom","flower","pinwheel","Fleur","Shrikhand"],
 ["Night Portal","portal","eclipse","Checker","Audiowide"],
 ["Frequency","mirage","third-eye","Celtic","BlackOpsOne"],
 ["Solar Flare","eclipse","pinwheel","Sunrise","Fascinate"],
 ["Deep Space","orbit","saturn","Honeycomb","SpaceMono"],
 ["Hypnotic","pinwheel","vortex","Guilloche","Rye"],
 ["Time Warp","tunnel","portal","Art Deco","Bungee"]
];
const foods=[
 ["Fruit chews","cherry","Wheat","Bitter"],
 ["Chocolate bar","chocolate-bar","Checker","Oswald"],
 ["Brownies","cake-slice","Ledger","RobotoSlab"],
 ["Gummies","citrus","Honeycomb","ArchivoBlack"],
 ["Cookies","cookie","Twisted rope","BreeSerif"],
 ["Infused honey","cannabis-engraved-honeycomb","Acanthus","Cinzel"],
 ["Mints","leaf","Art Deco","BarlowCondensed"],
 ["Caramels","candy","Greek key","Bitter"],
 ["Beverage","cup-soda","Wave","Anton"],
 ["Dark chocolate","bean","Guilloche","PlayfairDisplay"],
 ["Hard candy","candy-cane","Railroad","Oswald"],
 ["Edible batch","clipboard-check","Marquee","Studio"]
];
const jars=[
 ["Mini dab","ROSIN","rosin-drop","Round","Oswald",36],
 ["Mini lot","ROSIN","mason-jar","Square","BarlowCondensed",36],
 ["Fresh press","FRESH PRESS","sun-rays","Sunrise","Anton",48],
 ["Cold cure","COLD CURE","crystal-cluster","Art Deco","ArchivoBlack",48],
 ["Live rosin","LIVE ROSIN","veined-leaf","Cannabis vine","Righteous",54],
 ["Hash rosin","HASH ROSIN","flower-cola","Western","Rye",54],
 ["Flower rosin","FLOWER ROSIN","flower-branch","Wheat","RobotoSlab",60],
 ["Rosin jam","ROSIN JAM","rosin-drop","Scallop","Lobster",60],
 ["Rosin flight","ROSIN","wings","Star chart","Orbitron",64],
 ["Press archive","ROSIN","botanical-wreath","Ledger","SpaceMono",68],
 ["Terp notes","ROSIN","terpene-citrus","Bamboo","Bitter",72],
 ["Reserve jar","RESERVE ROSIN","crown","Fleur","Cinzel",76]
];
function collections(){
 function layout(group,name,length,border,face,inverse){
   const layers=[],w=length*8;
   const spec={name,length,border,face,headline:name,detail:"",type:"None",layers,tone:inverse?"White on black":"Black on white"};
   starters.push([name,spec,group]);
   const add=(kind,x,y,width,height,props={})=>layers.push(layer(kind,{x:100*x/w,y,w:width,h:height,...props}));
   return {w,art:(symbol,x,s=52)=>add("Icon",x,44,s,s,{symbol}),
     txt:(text,x,y,width,height,font=face)=>add("Text",x,y,width,height,{text,face:font}),
     line:(x,y,width,height)=>add("Line",x,y,width,height),
     box:(x,y,width,height)=>add("Box",x,y,width,height)};
 }
 trips.forEach(([name,a,b,border,face],i)=>{
   const {w,art,txt,line}=layout("Psychedelic",name,76,border,face,[1,3,6,8,11].includes(i));
   art("psychedelic-"+a,55);art("psychedelic-"+b,w-55);
   if(i%3===0){
     txt(name,w/2,44,w-257,52);
     for(const side of [-1,1])for(let j=-2;j<=2;j++)line(w/2+side*(w/2-103),44+9*j,32-8*Math.abs(j),4);
   }else{
     txt(name,w/2,34,w-212,35);
     txt(i%3===1?"{strain}":"{brand}",w/2,62,230,18,"Studio");
     for(const x of [149,w-149])line(x,62,61,2);
   }
 });
 foods.forEach(([name,symbol,border,face],i)=>{
   const {w,art,txt,line,box}=layout("Edibles",name,84,border,face,[1,5,9].includes(i));
   art(symbol,55);line(89,44,2,50);
   txt(name.toUpperCase(),238,33,277,31);
   txt(i%3===0?"{flavor}   /   LOT {lot}":i%3===1?"{weight}   /   LOT {lot}":"{brand}   /   LOT {lot}",238,62,272,18,"Studio");
   box(518,44,252,54);
   txt("CONTAINS CANNABIS",518,32,235,21,"Oswald");
   txt(i%2||i===8?"THC {total} / package":"THC {piece} / piece",518,56,233,17,"Studio");
 });
 jars.forEach(([name,title,symbol,border,face,length],i)=>{
   const {w,art,txt,line}=layout("Rosin jars",name,length,border,face,[1,3,7,11].includes(i));
   const mini=length===36,edge=mini?14:26,end=mini?73:91;
   art("cannabis-engraved-"+symbol,mini?38:54,mini?44:52);line(end-6,44,2,46);
   const x=(w-edge+end)/2,width=w-end-edge;
   txt("{strain}",x,mini?31:33,width,mini?33:34);
   const data=["{weight}","LOT {lot}","{weight}","{weight}","{weight}","{weight}","{weight}","{weight}","JAR {n}   /   LOT {lot}","{pressed}   /   LOT {lot}","{terps}","{weight}   /   LOT {lot}"][i];
   txt(title+"  •  "+data,x,mini?62:61,width,mini?18:19,"BarlowCondensed");
 });
}
