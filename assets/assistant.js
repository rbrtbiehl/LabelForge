// A model may propose text and a small set of presentation choices only.
let aiSerial=0,proposal=null;
const aiIcons="cannabis leaf flower-2 sprout sun moon-star citrus cherry grape droplet candy flame cookie coffee gift heart box tag package camera cable wrench battery zap snowflake music dog plane hard-drive mic video star triangle-alert".split(" ");
const aiFaces=["Studio","Oswald","Lora","Anton","Rye","Bungee","Orbitron","Bitter","Lobster","SpaceMono","PermanentMarker","Cinzel"];
function aiMenu(){
  proposal=null;
  dialog("Local AI",'<p>Draft a label with Ollama on this device. Only your description and the design instructions go to the local model.</p>'+
    '<label>Local model<select id="models"></select></label><label>Describe your label<textarea id="idea" rows="4" maxlength="800" placeholder="A vintage label for house coffee with a date and a coffee cup"></textarea></label>'+
    '<button class="wide primary" id="make" disabled onclick="generate()">Generate draft</button><p id="aiStatus" role="status">Looking for local models…</p><div id="result"></div>');
  const id=++aiSerial;
  if(native?.ai)native.ai(id,"");
  else aiReply(id,"","Open the installed app to use Ollama.");
}
function requestBody(model,idea){
  const choice=items=>({type:"string",enum:items});
  const properties={headline:{type:"string",maxLength:34},detail:{type:"string",maxLength:48},
    symbol:choice([...aiIcons,...woodcuts]),face:choice(aiFaces),border:choice(borders)};
  return {model,stream:false,think:false,keep_alive:"2m",options:{temperature:0.45,num_ctx:2048,num_predict:230},
    format:{type:"object",properties,required:Object.keys(properties),additionalProperties:false},
    system:"Design one monochrome 12 mm tape label. Return JSON with headline, detail, symbol, face and border. Print only the actual product name as the headline. Design instructions like vintage, jar, leaf art and label must never appear in the printed text. For a house coffee label with weight, headline is House Coffee and detail is {weight}. Prefer Rye for vintage. Use the user's wording. Do not invent facts, dates, medical claims, quantities, percentages or identifiers. Use literal placeholders {weight}, {lot}, {thc}, {cbd}, {harvest}, {strain}, {packed} for missing requested product data. Use empty detail if unnecessary. No emoji.",
    prompt:idea};
}
function generate(){
  const idea=$("#idea").value.trim(),model=$("#models").value;
  if(!idea||!model){$("#aiStatus").textContent="Enter a description and choose a model.";return}
  store("localModel",model);
  $("#make").disabled=true;
  $("#idea").disabled=true;$("#models").disabled=true;
  $("#result").replaceChildren();
  $("#aiStatus").textContent="Creating a draft locally…";
  native.ai(++aiSerial,JSON.stringify(requestBody(model,idea)));
}
function aiReply(id,raw,error){
  if(id!==aiSerial||!modal.open||!$("#aiStatus"))return;
  const status=$("#aiStatus"),models=$("#models");
  try{
    if(error)throw Error(error);
    const response=JSON.parse(raw);
    if(response.error)throw Error(response.error);
    if(Array.isArray(response.models)){
      const list=response.models.filter(m=>m.size>0&&!m.remote_host&&!m.remote_model&&!/cloud|embed/i.test(m.name));
      if(!list.length)throw Error("No local text models found.");
      for(const m of list)models.add(new Option(m.name,m.name));
      const preferred=read("localModel","qwen2.5:7b");
      if(list.some(m=>m.name===preferred))models.value=preferred;
      status.textContent="Ready • Review all wording and values before use.";
      return;
    }
    const obj=JSON.parse(response.response);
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
    status.textContent="Check the draft for accuracy. You can edit every field.";
  }catch(e){
    status.textContent=String(e.message).slice(0,250);
  }finally{$("#idea").disabled=false;models.disabled=false;$("#make").disabled=!models.value}
}
