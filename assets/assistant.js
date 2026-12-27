// A model may propose text and a small set of presentation choices only.
let aiSerial=0,proposal=null;
const aiIcons="cannabis leaf flower-2 sprout sun moon-star citrus cherry grape droplet candy flame cookie coffee gift heart box tag package camera cable wrench battery zap snowflake music dog plane hard-drive mic video star triangle-alert".split(" ");
const aiFaces=["Studio","Oswald","Lora","Anton","Rye","Bungee","Orbitron","Bitter","Lobster","SpaceMono","PermanentMarker","Cinzel"];
function aiMenu(){
  proposal=null;
  dialog("Local AI",'<p>Draft with Ollama · '+(read("pair",null)?"paired desktop":"this device")+'. Editing sends quick text and style for review.</p>'+
    '<label>Local model<select id="models"></select></label><label>Describe your label<textarea id="idea" rows="4" maxlength="800" placeholder="A vintage label for house coffee with a date and a coffee cup"></textarea></label>'+
    '<button class="wide primary" id="make" disabled onclick="generate()">Generate variations</button><button id="drawIcon" disabled class="wide" onclick="drawRequest()">Draw a monochrome icon</button><button class="wide" onclick="saveStyle()">Remember current design style</button><div id="aiExtra"></div><p id="aiStatus" role="status">Looking for local models…</p><div id="result"></div>');
  aiExtras();const id=++aiSerial;
  if(native?.ai)askModel(id,"");
  else aiReply(id,"","Open the installed app to use Ollama.");
}
function requestBody(model,idea){
  const choice=items=>({type:"string",enum:items});
  const properties={headline:{type:"string",maxLength:34},detail:{type:"string",maxLength:48},
    symbol:choice([...aiIcons,...woodcuts]),face:choice(aiFaces),border:choice(borders.slice(0,29))};
  return {model,stream:false,think:false,keep_alive:"2m",options:{temperature:0.45,num_ctx:2048,num_predict:230},
    format:{type:"object",properties,required:Object.keys(properties),additionalProperties:false},
    system:"Design one monochrome 12 mm tape label. Return JSON with headline, detail, symbol, face and border. Print only the actual product name as the headline. Design instructions like vintage, jar, leaf art and label must never appear in the printed text. For a house coffee label with weight, headline is House Coffee and detail is {weight}. Prefer Rye for vintage. Use the user's wording. Do not invent facts, dates, medical claims, quantities, percentages or identifiers. Use literal placeholders {weight}, {lot}, {thc}, {cbd}, {harvest}, {strain}, {packed} for missing requested product data. Use empty detail if unnecessary. No emoji.",
    prompt:idea};
}
function generate(){
  const idea=$("#idea").value.trim(),model=$("#models").value;
  if(!idea||!model){$("#aiStatus").textContent="Enter a description and choose a model.";return}
  store("localModel",model);
  $("#make").disabled=$("#drawIcon").disabled=true;
  $("#idea").disabled=true;$("#models").disabled=true;
  $("#result").replaceChildren();
  $("#aiStatus").textContent="Creating a draft locally…";
  askModel(++aiSerial,JSON.stringify(requestBody(model,idea)));
}
function aiReply(id,raw,error){
  if(id===statsRequest&&id===aiSerial)return modelStats(raw,error);
  if(id!==aiSerial||!modal.open||!$("#aiStatus"))return;
  const status=$("#aiStatus"),models=$("#models");
  try{
    if(error)throw Error(error);
    const response=JSON.parse(raw);
    if(response.error)throw Error(response.error);
    if(Array.isArray(response.models)){
      const list=response.models.filter(m=>m.size>0&&!m.remote_host&&!m.remote_model&&!/cloud|embed/i.test(m.name));
      if(!list.length)throw Error("No local text models found.");
      for(const m of list)models.add(new Option(m.name+" · "+(m.size/1e9).toFixed(1)+" GB",m.name));
      const preferred=read("localModel","qwen2.5:7b");
      if(list.some(m=>m.name===preferred))models.value=preferred;
      status.textContent="Ready • Review all wording and values before use.";
      return;
    }
    const obj=JSON.parse(response.response);
    if(id===editSerial){showEdit(obj);return}
    if(id===artRequest){showDrawing(obj);return}
    const clean=(s,n)=>typeof s==="string"?s.replace(/[\u0000-\u001f]/g," ").trim().slice(0,n):"";
    const v={headline:clean(obj.headline,34),detail:clean(obj.detail,48),
      symbol:[...aiIcons,...woodcuts].includes(obj.symbol)?obj.symbol:"tag",face:aiFaces.includes(obj.face)?obj.face:"Studio",
      border:borders.includes(obj.border)?obj.border:"Round"};
    const prompt=$("#idea").value.toLowerCase();
    const invented=(v.headline+" "+v.detail).match(/\d+(?:[.,]\d+)?/g)||[];
    if(invented.some(n=>!prompt.includes(n)))throw Error("Draft contains unrequested numbers. Specify exact values or try again.");
    if(!v.headline)throw Error("No headline returned. Try another description.");
    const old=d, was=clipped;
    let preview;
    try{
      d={...base,...v};
      preview=render(0);
      if(clipped)throw Error("Draft too large. Try a shorter description.");
    }finally{d=old;clipped=was}
    preview.id="aiPreview";
    proposal=v;
    $("#result").append(preview);
    $("#result").insertAdjacentHTML("beforeend",btn("Use this draft","load(proposal)","primary"));
    showAlternates(v);
    status.textContent="Check the draft for accuracy. You can edit every field.";
  }catch(e){
    status.textContent=String(e.message).slice(0,250);
  }finally{$("#idea").disabled=false;models.disabled=false;$("#make").disabled=$("#drawIcon").disabled=!models.value}
}

function saveStyle(){
  const style={face:d.face==="Imported"?"Studio":d.face,border:d.border,side:d.side,tone:d.tone,align:d.align};
  if(store("preferredStyle",style))$("#aiStatus").textContent="Saved your current font, frame, alignment, side and ink.";
}
function showAlternates(v){
  const options=[
    {...v,face:"SpaceMono",border:"Square",side:"Right"},
    {...v,face:"Bungee",border:"None",tone:"White on black"},
    {...v,face:"Lora",border:"Double",type:"None"},
    {...v,face:"Oswald",border:"Round",side:"Right"},
    {...v,face:"Rye",border:"Dashed",side:"Left"}
  ];
  const preferred=read("preferredStyle",null);
  if(preferred)options.unshift({...v,...preferred});
  const old=d,was=clipped;
  try{
    for(const obj of options){
      d={...base,...obj};
      let c;try{c=render(0)}catch{continue}
      if(clipped)continue;
      const b=document.createElement("button");b.className="wide";
      b.append(c,document.createTextNode("Use "+obj.face+" · "+obj.border));
      b.onclick=()=>load(obj);$("#result").append(b);
    }
  }finally{d=old;clipped=was}
}
function drawRequest(){
  const model=$("#models").value,idea=$("#idea").value.trim();
  if(!model||!idea)return notice("Choose a model and describe the icon");
  const coord={type:"integer",minimum:0,maximum:96};
  const properties={kind:{type:"string",enum:["oval","box","line"]},color:{type:"string",enum:["black","white"]},x:coord,y:coord,u:coord,v:coord};
  const shape={type:"object",properties,required:Object.keys(properties),additionalProperties:false};
  const payload={model,stream:false,think:false,keep_alive:"2m",options:{temperature:.35,num_ctx:4096,num_predict:1050},
    format:{type:"object",properties:{shapes:{type:"array",items:shape,minItems:1,maxItems:16}},required:["shapes"],additionalProperties:false},
    system:"Draw a bold, recognizable black and white icon with at most 16 primitives on a white 96 by 96 canvas. Coordinates x,y and u,v are opposite corners of a solid oval or solid box, or endpoints of a thick line. Layer white shapes over black silhouettes to cut out details. Use margins of 4 pixels. No text. Return shapes only.",prompt:idea};
  $("#make").disabled=$("#drawIcon").disabled=true;
  $("#aiStatus").textContent="Drawing locally…";$("#result").replaceChildren();
  artRequest=++aiSerial;askModel(artRequest,JSON.stringify(payload));
}
let artRequest=-1;
function showDrawing(obj){
  if(!Array.isArray(obj.shapes)||!obj.shapes.length||obj.shapes.length>16)throw Error("Try a simpler shape");
  const c=bitmap(96,96),x=c.getContext("2d");
  x.fillStyle="white";x.fillRect(0,0,96,96);x.lineWidth=6;x.lineCap="round";
  for(const {kind,color,x:a,y:b,u,v} of obj.shapes){
    if(![a,b,u,v].every(n=>Number.isInteger(n)&&n>=0&&n<=96)||!["white","black"].includes(color))throw Error("Invalid drawing");
    x.fillStyle=x.strokeStyle=color;
    if(kind==="box")x.fillRect(a,b,u-a,v-b);
    else if(kind==="oval"){x.beginPath();x.ellipse((a+u)/2,(b+v)/2,Math.abs(a-u)/2,Math.abs(b-v)/2,0,0,Math.PI*2);x.fill()}
    else if(kind==="line"){x.beginPath();x.moveTo(a,b);x.lineTo(u,v);x.stroke()}
    else throw Error("Invalid primitive");
  }
  mono(c,128,false);
  if(!x.getImageData(0,0,96,96).data.some(v=>v===0))throw Error("Blank drawing. Try a different prompt.");
  const b=document.createElement("button"),art=c.toDataURL();
  b.textContent="Add to current design";b.onclick=()=>{
    if(d.layers.length){modal.close();addLayer("Logo",{art})}else load({...d,type:"Logo",art});
  };
  $("#result").append(c,b);$("#aiStatus").textContent="Review the generated icon before using it.";
}
