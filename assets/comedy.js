"use strict";
// Line art in a 100-dot square. Leave a shared face area inside each silhouette.
const cast={
 Animals:{
 cat:"M12 54L11 10L35 29Q50 25 65 29L90 10L88 54Q98 92 50 92Q2 92 12 54Z|M22 82L4 86M21 73L3 70M78 82L96 86M79 73L97 70M24 30L19 23",
 dog:"M16 40Q15 14 50 19Q85 14 84 40V69Q81 94 50 92Q19 94 16 69Z|M17 24Q2 17 4 67Q8 82 16 63M83 24Q98 17 96 67Q92 82 84 63M37 22L44 30L52 21",
 bunny:"M16 51Q15 33 32 31C5 -5 39 -10 43 31H57C61 -10 95 -5 68 31Q85 33 84 51V72Q81 92 50 92Q19 92 16 72Z|M30 12L36 25M70 12L64 25M14 68L6 65M86 68L94 65",
 bear:"M18 36C-12 21 20 -7 32 21Q50 17 68 21C80 -7 112 21 82 36Q105 91 50 93Q-5 91 18 36Z|M14 22Q16 14 23 21M86 22Q84 14 77 21",
 frog:"M11 49Q6 21 27 19Q40 17 44 29H56Q60 17 73 19Q94 21 89 49Q108 91 50 91Q-8 91 11 49Z|M21 30L28 28M72 28L79 30M12 69L18 72M88 69L82 72",
 fox:"M16 47L7 6L39 28H61L93 6L84 47L96 64L50 96L4 64Z|M24 35L17 20L30 32M76 35L83 20L70 32M10 59L19 62M90 59L81 62",
 mouse:"M20 45C-25 26 26 -15 36 25Q50 21 64 25C74 -15 125 26 80 45Q94 71 50 94Q6 71 20 45Z|M12 27Q9 13 23 18M88 27Q91 13 77 18M17 66L4 63M83 66L96 63",
 panda:"M16 33Q4 8 31 15Q50 9 69 15Q96 8 84 33C112 114 -12 114 16 33Z||M14 37Q-3 5 31 14ZM86 37Q103 5 69 14ZM9 45Q27 54 15 73ZM91 45Q73 54 85 73Z",
 owl:"M13 67L10 16L37 31L50 24L63 31L90 16L87 67Q83 93 50 92Q17 93 13 67Z|M22 34L35 37M78 34L65 37M26 80L30 85M74 80L70 85M40 88L43 95M60 88L57 95",
 octopus:"M11 70Q4 10 50 12Q96 10 89 70C105 103 78 91 76 80C70 104 55 92 50 81C45 92 30 104 24 80C22 91 -5 103 11 70Z|M26 31Q33 21 45 21",
 whale:"M7 58Q6 21 41 23Q81 20 83 59L96 49L92 78Q69 96 33 85Q5 81 7 58Z|M40 21Q28 3 20 12M40 21Q51 1 60 11M30 87Q44 104 52 84",
 crab:"M17 37Q50 19 83 37L88 72Q51 92 12 72Z|M29 34L25 21M71 34L75 21M14 52Q-2 42 8 19L17 29L22 16M86 52Q102 42 92 19L83 29L78 16M14 66L5 73M23 78L16 88M86 66L95 73M77 78L84 88",
 bat:"M17 42L8 19L34 31H66L92 19L83 42L98 47L84 78L75 72L50 92L25 72L16 78L2 47Z|M9 48L16 63M91 48L84 63M43 82L50 89L57 82",
 fish:"M5 54Q21 9 74 35L94 21V88L74 73Q21 101 5 54Z|M30 30L44 15L61 30M86 43V65M37 81L53 92L62 80",
 penguin:"M12 59Q10 8 50 8Q90 8 88 59L94 76L82 72Q83 91 50 91Q17 91 18 72L6 76Z|M25 89L19 95H33M75 89L81 95H67|M13 52Q12 7 50 8Q88 7 87 52Q70 15 50 36Q30 15 13 52",
 snail:"M15 58Q11 33 36 30H64Q89 33 85 58V78L97 89H6Z|M28 31L19 10M72 31L81 10M14 10H24M76 10H86M15 81H86"
 },
 Snacks:{
 toast:"M17 41C-6 20 19 12 50 12C81 12 106 20 83 41V90H17Z|M27 34Q17 22 44 22M26 80H35",
 burger:"M9 39Q11 9 50 10Q89 9 91 39V76Q91 91 76 91H24Q9 91 9 76Z|M10 36H90M10 77H35L45 84L55 77H90M33 24L38 21M52 20L56 23M69 26L72 24",
 pizza:"M6 25Q50 5 94 25L50 96Z|M12 34Q50 17 88 34M40 36L44 34M59 34L63 36",
 taco:"M5 68C2 -2 98 -2 95 68L91 83H9Z|M9 38L8 25L20 25L25 13L37 17L46 8L55 15L65 9L74 21L85 19L91 34M14 74L21 76M79 76L86 74",
 popcorn:"M13 33H87L77 93H23Z|M15 32Q-2 13 24 16Q24 0 42 11Q51 -4 63 13Q83 1 79 18Q97 15 86 32M32 81V91M50 82V91M68 81V91",
 fries:"M10 31Q50 41 90 31L79 94H21Z|M17 31L10 13L23 10L29 31L32 5H44L46 33L53 13H64L65 32L75 6L87 10L81 32",
 cupcake:"M9 57Q0 40 18 33Q15 17 38 19Q56 4 53 3Q82 11 80 32Q99 41 91 57L80 92H20Z|M20 79H80M34 80V90M50 80V90M66 80V90M29 30Q42 24 54 27",
 coffee:"M9 28H80V66Q79 89 44 89Q9 89 9 66Z|M81 39Q111 38 81 68M6 94H91M26 19Q20 13 26 6M45 19Q39 13 45 6M64 19Q58 13 64 6",
 apple:"M50 27Q7 5 10 57Q15 104 50 86Q85 104 90 57Q93 5 50 27Z|M50 27L43 6M51 20Q54 1 76 6Q67 20 51 20",
 pear:"M16 50C33 35 31 15 50 15C69 15 67 35 84 50Q107 95 50 94Q-7 95 16 50Z|M50 14L56 4M52 13Q33 17 28 5",
 pineapple:"M12 55Q12 27 50 27Q88 27 88 55Q88 94 50 94Q12 94 12 55Z|M35 27L16 12L39 17L50 3L59 17L82 12L64 27M29 80L38 87M71 80L62 87",
 strawberry:"M11 41Q16 19 50 21Q84 19 89 41Q83 80 50 95Q17 80 11 41Z|M27 31L39 19L20 10L44 13L51 4L56 15L81 9L64 19L73 30L51 22ZM22 54V58M78 54V58M50 84V86",
 mushroom:"M5 50C6 -8 94 -8 95 50L80 59V90H20V59Z|M21 57H5M79 57H95|M25 30Q30 15 39 25Q40 38 25 30M59 16Q80 20 71 31Q57 31 59 16",
 milk:"M15 30L28 11H69L85 30V92H15Z|M15 30H85M58 30L69 11M22 84H78",
 egg:"M50 6C82 6 119 95 50 95C-19 95 18 6 50 6Z|M33 31L39 21",
 bread:"M8 45Q15 0 40 18Q50 7 60 18Q85 0 92 45V77Q50 101 8 77Z|M31 18L35 31M69 18L65 31"
 },
 Oddballs:{
 ghost:"M12 91V44C12 -5 88 -5 88 44V91L68 80L50 94L32 80Z|M26 35L33 26",
 robot:"M10 24H90V87H10Z|M50 24V8M43 8H57M3 43V66M97 43V66M26 31H35M65 31H74",
 alien:"M5 45C5 -4 95 -4 95 45Q95 70 50 96Q5 70 5 45Z|M35 20L27 6M65 20L73 6M25 6H30M70 6H75",
 devil:"M15 36Q4 24 9 5L31 24Q50 15 69 24L91 5Q96 24 85 36Q103 91 50 92Q-3 91 15 36Z|M20 31L27 29M80 31L73 29",
 skull:"M10 47Q9 9 50 9Q91 9 90 47V69L77 73L71 93H29L23 73L10 69Z|M38 83V93M50 83V93M62 83V93",
 slime:"M10 65Q7 37 26 36Q31 12 50 24Q76 1 81 39Q97 41 90 69Q107 95 58 86Q33 99 6 87Z|M28 28L26 22M12 22L7 16",
 cactus:"M19 95V33C19 4 81 4 81 33V95Z|M18 68Q3 71 5 44M82 58Q97 59 95 33M35 26L40 31M60 31L65 26M49 82V90",
 flame:"M15 37L32 45Q23 21 49 4Q43 21 66 34L78 13Q119 94 50 94Q2 92 15 37Z|M36 83L50 79L64 83",
 cloud:"M15 80Q-8 58 13 43Q8 18 32 27Q47 -3 67 24Q91 18 88 43Q109 57 85 80Z|M27 88L23 95M53 88L49 95M79 88L75 95",
 star:"M50 5L65 31L96 39L76 62L80 93L50 80L20 93L24 62L4 39L35 31Z",
 moon:"M8 50A42 42 0 1 0 92 50A42 42 0 1 0 8 50Z|M26 30L30 23L37 25M65 29L74 33M28 77L34 81M69 74L74 71",
 pumpkin:"M50 25Q12 11 7 54Q5 98 50 87Q95 98 93 54Q88 11 50 25Z|M44 20L43 7H57L56 21M30 24L23 37M70 24L77 37M29 81L33 86M71 81L67 86",
 blob:"M11 84Q3 57 13 41Q16 17 39 23Q73 1 85 37L94 83Q71 97 51 85Q30 96 11 84Z|M31 28L22 15M63 19L71 7",
 monster:"M10 28L23 32L19 14L39 24L50 6L65 26L82 13L78 32L91 28V89H10Z|M19 80H31M69 80H81",
 flower:"M32 25C21 1 50 -4 51 19C67 -3 88 9 75 30C102 19 102 52 87 55C110 74 88 91 71 79C70 106 38 97 40 83C18 104 4 80 16 67C-7 63 1 34 21 41Q6 16 32 25Z",
 bomb:"M11 57Q11 30 38 22V14H62V22Q89 30 89 57Q89 94 50 94Q11 94 11 57Z|M50 14Q51 2 73 10M82 9L91 4M81 15L93 20"
 },
 Gear:{
 tv:"M7 25H93V84H7Z|M35 7L50 24L65 7M23 85L17 94M77 85L83 94M15 33H85",
 camera:"M6 29H30L36 17H64L70 29H94V86H6Z|M12 20H23M73 37H84M14 78H86",
 battery:"M18 20H82V92H18Z|M37 18V8H63V18M45 30H55M50 25V35M45 83H55",
 phone:"M18 6H82V94H18Z|M18 23H82M18 80H82M42 15H58M48 87H52",
 gamepad:"M5 85L14 37Q17 18 34 25H66Q83 18 86 37L95 85Q86 99 71 77H29Q14 99 5 85Z|M34 27V34M66 27V34",
 cassette:"M6 17H94V89H6Z|M16 27H84M28 88L33 79H67L72 88M12 75H17M83 75H88",
 disk:"M10 8H76L90 22V92H10Z|M25 8V29H73V8M59 14V25M26 92V80H74V92",
 alarm:"M12 53A38 38 0 1 0 88 53A38 38 0 1 0 12 53Z|M9 25Q0 6 28 6ZM91 25Q100 6 72 6ZM26 86L20 94M74 86L80 94",
 kettle:"M13 36Q50 11 82 36V79Q47 97 13 79Z|M27 28Q50 -14 73 28M13 44L3 38L13 67M84 38Q105 55 84 66",
 toolbox:"M6 28H94V89H6Z|M30 28V13H70V28M6 37H94M29 81H36M64 81H71",
 bucket:"M8 28H92L79 93H21Z|M8 28Q50 -17 92 28M12 36H88",
 suitcase:"M7 23H93V86H7Z|M34 23V10H66V23M18 23V86M82 23V86M25 87V93M75 87V93",
 train:"M13 34Q12 10 50 10Q88 10 87 34V81H13Z|M27 82L16 95M73 82L84 95M20 91H80M28 26H72",
 lightbulb:"M28 78C-31 -8 131 -8 72 78Z|M32 85H68M39 93H61",
 magnet:"M11 88V45C11 -3 89 -3 89 45V88H61V77H39V88Z|M13 72H24M76 72H87M41 26Q50 21 59 26",
 parcel:"M9 29L25 10H75L91 29V91H9Z|M9 29H91M42 11L38 29H62L58 11M18 82H31"
 }};
const heads=Object.assign({},...Object.values(cast));
const looks=["wide","sleepy","angry","cool","dizzy","love","wink","suspicious","starry","laughing","sideeye","shocked","delighted","robot","vacant","wonky","pirate","square","closed","spark","squint","glare"];
const mouths=["grin","tongue","gasp","smirk","frown","teeth","pout","whistle"];
const comicKeys=[];
// Interleave the categories and expressions for a varied first page.
const families=Object.keys(cast);
for(let pass=0;pass<176;pass++)for(let j=0;j<64;j++){
 const name=Object.keys(cast[families[j%4]])[Math.floor(j/4)],m=(pass+j*13)%176;
 const key=["comic",name,looks[m%22],mouths[Math.floor(m/22)]].join("-");
 icons[key]="•";comicKeys.push(key);
}
function comic(g,key,size){
 const [,name,look,mouth]=key.split("-");
 const path=(s,fill=false,w=4,color="black")=>{
  if(!s)return;
  g.lineWidth=w;g.strokeStyle=g.fillStyle=color;
  if(fill)g.fill(new Path2D(s));else g.stroke(new Path2D(s));
 };
 const dot=(x,y,r,c="black")=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()};
 g.save();g.scale(size/100,size/100);g.lineCap=g.lineJoin="round";
 const [outline,detail,black]=heads[name].split("|");
 path(outline,true,0,"white");path(outline,false,4.6);path(detail);path(black,true);
 g.translate(name==="coffee"?44:50,name==="pizza"?49:51);
 if(["pizza","star","fish","magnet"].includes(name))g.scale(.8,.85);
 if(look==="cool")path("M-6 -1H6");
 for(const sign of [-1,1]){
  g.save();g.translate(14*sign,0);g.scale(sign,1);
  switch(look){
  case "delighted":path("M-10 4L0 -7L10 4",false,5);break;
  case "robot":path("M-10 -7H10V7H-10Z",true);path("M-5 0H6",false,3,"white");break;
  case "vacant":dot(0,0,8);dot(0,0,5,"white");break;
  case "wonky":dot(0,0,sign===1?11:4);if(sign===1)dot(0,-3,4,"white");break;
  case "pirate":if(sign<0)dot(0,0,4);else{dot(0,0,10);path("M-16 -12L17 8")}break;
  case "square":path("M-8 -8H8V8H-8Z");dot(0,0,3);break;
  case "closed":path("M-9 0H9",false,5);break;
  case "spark":path("M0 -11L3 -3L11 0L3 3L0 10L-3 3L-11 0L-3 -3Z",true);break;
  case "squint":path("M8 -6L-7 1L8 6");break;
  case "glare":path("M-10 -5H10M-6 -4Q0 13 6 -4");break;
  case "wide":dot(0,0,7);dot(-2,-2,2.5,"white");break;
  case "sleepy":path("M-8 0Q0 8 8 0M-5 -6L5 -6");break;
  case "angry":path("M-9 -1L8 -10",false,5);dot(1,3,4);break;
  case "cool":path("M-11 -6H11L8 5Q0 14 -8 5Z",true);path("M3 -2L0 2",false,2,"white");break;
  case "dizzy":path("M-7 -7L7 7M-7 7L7 -7",false,5);break;
  case "love":path("M0 9C-22 -5 -7 -15 0 -6C7 -15 22 -5 0 9",true);break;
  case "wink":if(sign===1)path("M8 -6L-7 1L8 5");else dot(0,0,6);break;
  case "suspicious":path("M-8 -5L8 -1",false,5);dot(0,3,3);if(sign===1)path("M-4 -11L7 -9",false,3);break;
  case "starry":path("M0 -12L3 -4L12 -4L5 2L7 10L0 6L-7 10L-5 2L-12 -4L-3 -4Z",true);break;
  case "laughing":path("M-8 3Q0 -11 8 3",false,5);break;
  case "sideeye":dot(0,0,10);dot(0,0,7,"white");dot(sign*3,0,4);break;
  case "shocked":dot(0,0,10);dot(0,0,6,"white");dot(0,0,2);break;
  }
  g.restore();
 }
 if(mouth==="teeth"){path("M-13 13H13V22H-13Z");path("M0 14V21",false,2)}
 if(mouth==="pout")path("M-9 17L0 14L9 17L0 22Z",true);
 if(mouth==="whistle"){dot(7,17,6);dot(7,17,2.5,"white");path("M-10 14L1 17")}
 if(mouth==="grin")path("M-13 12H13Q0 35 -13 12Z",true);
 if(mouth==="tongue"){path("M-12 13H12M-5 14V19Q0 29 6 19V14");path("M0 15V19",false,2)}
 if(mouth==="gasp")dot(0,17,6);
 if(mouth==="smirk")path("M-10 18L3 17L11 11",false,5);
 if(mouth==="frown")path("M-11 21Q0 8 11 21",false,4);
 g.restore();
}
function comedyControls(){
 const select=(id,all,list)=>'<select aria-label="'+all+'" id="'+id+'" onchange="searchIcons($(\'#artSearch\').value)"><option value="">'+all+'</option>'+list.map(t=>'<option>'+t+'</option>').join("")+'</select>';
 return '<div id="comicOptions" hidden><div class="grid">'+select("family","All groups",families)+select("actor","Character",Object.keys(heads).sort())+
 select("look","Expression",looks)+select("mouth","Mouth",mouths)+'</div></div><p id="foundArt"></p>';
}
function comicFilter(){
 const family=$("#family").value,actor=$("#actor").value,eyes=$("#look").value,mouth=$("#mouth").value;
 return comicKeys.filter(key=>{
   const [,k,e,m]=key.split("-");
   return (!family||Object.hasOwn(cast[family],k))&&(!actor||actor===k)&&(!eyes||eyes===e)&&(!mouth||mouth===m);
 });
}
