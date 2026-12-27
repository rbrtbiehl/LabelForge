"use strict";
// These monochrome marks are drawn at the requested size, including in print rasterization.
const seals = ["leaf","jar","pouch","drop","shield","circle","hexagon","diamond","warning","seal","ticket","bottle","pot","sunburst","tag","tin","square","heart","flag","arch"];
const styles = ["classic","broad","fine","reverse"];
const botanical = seals.flatMap(shape=>styles.map(style=>"cannabis-"+shape+"-"+style));
for(const key of botanical) icons[key]="•";
function botanicalMark(g,key,size){
  const [,shape,style]=key.split("-");
  g.save();g.scale(size/100,size/100);
  g.strokeStyle="#000";g.fillStyle="#000";g.lineWidth=5;g.lineJoin="round";g.lineCap="round";
  const paths={
    jar:"M20 7H80V19H20Z M27 19V25L15 35V92H85V35L73 25V19",
    pouch:"M12 6H88L83 22L90 93H10L17 22Z M17 20H83",
    drop:"M50 5Q12 42 12 61A38 35 0 0 0 88 61Q88 42 50 5Z",
    shield:"M50 5L90 18V53Q87 78 50 95Q13 78 10 53V18Z",
    hexagon:"M50 5L91 27V73L50 95L9 73V27Z",
    diamond:"M50 4L96 50L50 96L4 50Z",
    warning:"M50 5L96 90H4Z", ticket:"M6 14H94V38Q76 50 94 62V86H6V62Q24 50 6 38Z",
    bottle:"M35 5H65V22L80 35V94H20V35L35 22Z M35 17H65",
    pot:"M11 63H89V72H11Z M19 72L26 94H74L81 72",
    tag:"M12 30L38 5H62L88 30V93H12Z M47 17H53",
    tin:"M7 23C7 3 93 3 93 23V79C93 97 7 97 7 79Z M7 23C7 35 93 35 93 23",
    square:"M8 8H92V92H8Z",heart:"M50 91C-38 37 23 -18 50 23C77 -18 138 37 50 91Z",
    flag:"M9 94V8H92L81 42L92 77H9",arch:"M9 93V48A41 41 0 0 1 91 48V93Z"
  };
  const reverse=style==="reverse";
  if(shape==="circle"||shape==="seal"||shape==="sunburst"){
    g.beginPath();
    if(shape==="circle")g.arc(50,50,45,0,Math.PI*2);
    else for(let i=0;i<32;i++){
      const r=i%2===0?47:shape==="seal"?40:34;
      g.lineTo(50+r*Math.sin(i*Math.PI/16),50+r*Math.cos(i*Math.PI/16));
    }
    g.closePath();g.stroke();if(reverse)g.fill();
  }else if(paths[shape]){
    const p=new Path2D(paths[shape]);g.stroke(p);if(reverse&&shape!=="pot")g.fill(p);
  }
  const [y,r]=({leaf:[50,47],pot:[32,30],jar:[60,30],tin:[61,30],bottle:[61,28],warning:[63,25],drop:[61,30],pouch:[56,31],tag:[58,31],heart:[48,28],flag:[42,31],diamond:[50,29]})[shape]||[50,32];
  g.translate(50,y);g.scale(r/50,r/50);
  if(reverse){
    g.fillStyle="black";g.beginPath();g.arc(0,0,50,0,Math.PI*2);g.fill();
    g.fillStyle="white";
  }
  g.translate(0,19);g.fillRect(-3,-4,6,29);
  const broad=style==="broad",count=broad?2:3;
  for(let j=-count;j<=count;j++){
    g.save();g.rotate(j*(broad?.82:.62));
    const length=(broad?[66,54,39]:[66,57,44,28])[Math.abs(j)];
    const width=(style==="fine"?6:broad?14:9)*Math.sqrt(length/66);
    g.beginPath();g.moveTo(0,4);
    for(const [x,h] of [[-.65,.21],[-1.25,.4],[-.83,.4],[-1.1,.62],[-.71,.6],[0,1],[.71,.6],[1.1,.62],[.83,.4],[1.25,.4],[.65,.21]])g.lineTo(x*width,-h*length);
    g.fill();g.restore();
  }
  g.restore();
}
function paintSymbol(g,k,size){
  if(badges.has(k))return paintBadge(g,k,size);
  if(k.startsWith("psychedelic-"))return vision(g,k,size);
  if(k.startsWith("comic-"))return comic(g,k,size);
  if(k.startsWith("cannabis-engraved-"))return engraving(g,k,size);
  if(botanical.includes(k))return botanicalMark(g,k,size);
  const family=k.startsWith("mdi-")?"mdi":k.startsWith("tabler-")?"tabler":extraIcons[k]?"NewIcons":"Icons";
  g.font=size+"px "+family;
  g.textAlign="left";g.textBaseline="alphabetic";
  const m=g.measureText(icons[k]);
  const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  const scale=Math.min(1,size*.96/Math.max(1,w,h));
  g.save();g.translate(size/2,size/2);g.scale(scale,scale);
  g.fillText(icons[k],(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  g.restore();
}
const artGroups={
 Comedy:"comic",Psychedelic:"psychedelic",
 Everyday:"tag heart star gift box key backpack dog shopping-bag home book folder flag mail phone map-pin calendar clock car shirt",
 Kitchen:themes.Kitchen+" coffee cup bowl pizza utensils fork carrot apple jar kettle fridge stove food spoon",
 Studio:themes.Studio+" camera film audio music monitor speaker broadcast headphone lens video drone microphone",
 Tools:themes.Tools+" drill hammer wrench screw nut gear saw construction brush ruler toolbox",
 Garden:"plant tree cactus garden sprout flower leaf seed shovel watering grass sunflower",
 Animals:"cat dog fish rabbit bird paw turtle bee butterfly horse elephant duck monkey panda cow animal",
 Travel:"car truck bike bus train plane ship suitcase passport map compass road mountain tent beach",
 Safety:"alert warning danger shield lock fire extinguisher hazard radiation rescue emergency",
 Gifts:themes.Gifts,
 Cannabis:themes.Cannabis+" cannabis marijuana hemp joint smoking",
};
let matches=[],artGroup="All",artTarget=null;
function artPicker(layer=false){
  artTarget=layer?selected:null;artGroup="All";
  return '<label>Search '+Object.keys(icons).length.toLocaleString()+' graphics<input id="artSearch" type="search" placeholder="Try camera, strawberry, leaf…" oninput="searchIcons(this.value)"></label>'+
    '<div class="chips">'+["All",...Object.keys(artGroups)].map(k=>btn(k,"themeIcons(this)")).join("")+'</div>'+comedyControls()+'<div class="tiles"></div><button class="wide" id="more" onclick="more()">Show more</button>';
}
function themeIcons(el){artGroup=el.textContent;
  $("#comicOptions").hidden=artGroup!=="Comedy";
  for(const choice of $("#comicOptions").querySelectorAll("select"))choice.selectedIndex=0;
  $("#family").onchange=()=>{
    const group=$("#family").value;
    $("#actor").value="";
    for(const option of $("#actor").options)option.hidden=!!(group&&option.value&&!Object.hasOwn(cast[group],option.value));
    searchIcons($("#artSearch").value);
  };$("#artSearch").value="";searchIcons("")}
function searchIcons(q){
  const comedy=artGroup==="Comedy";
  const keys=comedy?comicFilter():Object.keys(icons),tags=artGroups[artGroup]?.split(" ")||[];
  const priority=comedy?[]:artGroup==="All"&&/cannabis|hemp|marijuana|weed/.test(q.toLowerCase())?[...woodcuts,...botanical]:artGroup==="All"?[artTarget===null?d.symbol:d.layers[artTarget]?.symbol,...artGroups.Everyday.split(" "),"camera","coffee","cable","leaf"]:artGroup==="Cannabis"?[...woodcuts,...botanical,...tags]:tags;
  const terms=q.toLowerCase().replace(/funny|comedy|cartoon/g,"comic").replace(/trippy/g,"psychedelic").replace(/hemp|marijuana|weed/g,"cannabis").trim().split(/\s+/);
  matches=[...new Set([...priority,...keys.filter(k=>artGroup==="All"||tags.some(t=>k.split("-").includes(t)))])].filter(k=>Object.hasOwn(icons,k)&&terms.every(t=>k.includes(t)));
  $("#foundArt").textContent=matches.length.toLocaleString()+" matches";
  document.querySelectorAll("#panel .chips button").forEach(b=>b.classList.toggle("picked",b.textContent===artGroup));
  $(".tiles").replaceChildren();more();
  if(!$(".tiles").children.length)$(".tiles").textContent="No matches";
}
function more(){
  for(const k of matches.splice(0,60)){
    const b=document.createElement("button"),c=bitmap(48,48);
    b.title=k;b.setAttribute("aria-label",k);
    paintSymbol(c.getContext("2d"),k,48);
    b.classList.toggle("picked",k===(artTarget===null?d.symbol:d.layers[artTarget]?.symbol));
    b.append(c);b.onclick=()=>{
      if(artTarget===null)edit("symbol",k);else updateLayer({symbol:k});
      $(".tiles .picked")?.classList.remove("picked");b.classList.add("picked");
    };
    $(".tiles").append(b);
  }
  $("#more").hidden=!matches.length;
}
