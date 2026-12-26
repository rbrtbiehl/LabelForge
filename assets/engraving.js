"use strict";
// Original one-colour cuts. All coordinates are in a 100-unit design square.
const cuts=["sativa-fan","indica-fan","veined-leaf","flower-cola","twin-buds","flower-branch","seedling","seed-pair","roots","mountain-sun","moon-stars","sun-rays","crescent","crystal-cluster","rosin-drop","apothecary","mason-jar","pre-roll","terpene-citrus","berry-branch","pine-forest","lotus","crown","wings","laurel","sacred-geometry","eye","butterfly","honeycomb","botanical-wreath"];
const woodcuts=cuts.map(s=>"cannabis-engraved-"+s);
for(const k of woodcuts)icons[k]="•";
function engraving(g,key,size){
 g.save();g.scale(size/100,size/100);
 g.lineJoin="round";g.lineCap="round";
 const ink=(path,color="black")=>{g.fillStyle=color;g.fill(new Path2D(path))};
 const line=(path,width=3,color="black")=>{g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(path))};
 const circle=(x,y,r,color="black")=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 const at=(x,y,s,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);fn();g.restore()};
 function mirror(fn){fn();at(100,0,1,0,()=>{g.scale(-1,1);fn()})}
 function fan(x=50,y=67,s=1,count=3,broad=1,veins=true){
   at(x,y,s,0,()=>{
     ink("M-3 -3L-2 27L4 26L2 -3Z");
     for(let i=-count;i<=count;i++)at(0,0,[1,.91,.78,.48,.38][Math.abs(i)],i*(count===4?.49:count===2?.87:.64),()=>{
       g.scale(broad,1);
       ink("M0 2L-8 -10L-5 -10L-12 -22L-8 -21L-12 -33L-8 -31L-10 -43L-6 -40L0 -65L6 -40L10 -43L8 -31L12 -33L8 -21L12 -22L5 -10L8 -10Z");
       if(veins)ink("M-1.8 -6L0 -52L1.8 -6Z","white");
     });
   });
 }
 function bud(){
   ink("M0 0Q-24 -4 -21 -20Q-33 -30 -20 -43Q-25 -54 -12 -61Q-13 -74 0 -83Q11 -79 14 -62Q25 -57 20 -42Q33 -30 21 -20Q26 -8 0 0");
   for(const [x,y,a] of [[0,-62,0],[-11,-45,-.6],[9,-44,.7],[0,-32,0],[-14,-23,-.8],[14,-23,.8],[0,-11,.12]]){
     at(x,y,1,a,()=>{
       line("M-5 3Q-8 -5 0 -12Q7 -5 5 2",3,"white");
       circle(0,-2,1.7,"white");
     });
   }
 }
 function star(x,y,r){at(x,y,r/10,0,()=>ink("M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z"))}
 function sprig(){
   line("M45 94Q-5 61 22 14",3);
   for(let j=0;j<5;j++){
     const a=j*.38-.7;
     at(58-40*Math.cos(a),45+46*Math.sin(a),.73,a-.5,()=>ink("M0 0Q-16 -1 -15 -19Q0 -11 0 0 M1 -4Q0 -20 13 -25Q15 -11 1 -4"));
   }
 }
 const name=key.slice("cannabis-engraved-".length);
 switch(name){
 case "sativa-fan":fan(50,67,1,4,.8);break;
 case "indica-fan":fan(50,66,1,2,1.48);break;
 case "veined-leaf":fan();break;
 case "flower-cola":
   at(50,87,.98,0,bud);ink("M51 96Q12 93 3 47L22 65L20 55L50 88L81 54L78 65L97 48Q89 92 51 96");break;
 case "twin-buds":at(43,89,.89,-.32,bud);at(63,87,.65,.43,bud);line("M32 85L55 95L78 81",5);break;
 case "flower-branch":
   line("M48 95L50 23M50 69L22 49M50 76L79 55",5);
   at(50,51,.57,0,bud);at(31,54,.42,-.63,bud);at(69,56,.44,.63,bud);fan(50,84,.51,3,1,false);break;
 case "seedling":
   ink("M3 91Q45 66 97 91L97 96H3Z M48 73Q6 77 5 49Q37 44 48 73 M53 73Q93 75 94 49Q63 44 53 73");fan(50,47,.65,2);line("M50 46V85",4);break;
 case "seed-pair":
   for(const [x,y,a] of [[31,46,.5],[68,60,-.55]])at(x,y,1,a,()=>{
     ink("M0 -37Q-35 0 -17 23Q0 42 17 23Q35 0 0 -37");
     line("M-3 -22Q-18 3 -9 17M7 -9Q21 14 3 23M-1 11L6 4",4,"white")});
   break;
 case "roots":fan(50,48,.72);mirror(()=>line("M50 55L45 72L30 88M48 64L33 68L21 78L9 79M32 70L29 77M38 80L38 93",3));line("M50 58V97",4);break;
 case "mountain-sun":
   circle(52,37,31);circle(52,37,26,"white");fan(52,37,.43,3,1,false);
   ink("M1 88L27 37L39 57L53 43L63 56L77 30L99 88Z");
   ink("M14 73L27 47L34 62L26 56L23 65L21 60Z M53 76L77 39L89 69L74 52L70 66L68 59Z","white");line("M17 95H83",3);break;
 case "moon-stars":
   circle(50,50,46);
   circle(50,52,34,"white");fan(50,60,.6,3,1,false);for(const a of [0,1.57,3.14,4.71])at(50,50,1,a,()=>{
     ink("M0 -46L2 -41L6 -40L2 -38L0 -34L-2 -38L-6 -40L-2 -41Z","white")
   });break;
 case "sun-rays":
   for(let i=0;i<24;i++)at(50,50,1,i*Math.PI/12,()=>line("M0 -35V-"+(i%2?43:48),3));
   fan(50,60,.64);break;
 case "crescent":ink("M67 4C-10 -8 -20 94 48 97Q84 97 96 65C50 101 5 26 67 4");fan(66,48,.55,3,1,false);star(87,13,8);break;
 case "crystal-cluster":
   for(const [x,y,a,s] of [[30,89,-.42,.67],[69,89,.42,.66],[50,95,0,1]])at(x,y,s,a,()=>{
     const p="M-16 -8V-69L0 -89L16 -69V-8L0 0Z";ink(p,"white");line(p,4);
     line("M-16 -69L0 -60L16 -69M0 -60V-2M0 -89V-60",3);
   });break;
 case "rosin-drop":
   ink("M50 2Q12 42 13 64A37 33 0 0 0 87 64Q88 42 50 2");circle(50,61,29,"white");fan(50,68,.55,3,1,false);break;
 case "apothecary":
   ink("M39 19V10Q50 -5 61 10V19H69V31H31V19Z M33 34H67L81 45V95H19V45Z");ink("M24 48H76V90H24Z","white");fan(50,75,.45,3,1,false);break;
 case "mason-jar":
   ink("M20 5H80V20H20Z M24 23H76L86 34V88L80 95H20L14 88V34Z");ink("M20 37H80V86H20Z","white");fan(50,69,.54,3,1,false);
   for(let i=27;i<80;i+=8)line("M"+i+" 9v7",3,"white");break;
 case "pre-roll":
   ink("M6 75L77 28L92 47L14 89Z");line("M60 44L70 55M70 38L80 49",3,"white");line("M87 27C99 17 76 18 88 5M76 21Q63 16 74 7",4);fan(25,34,.4,3,1,false);break;
 case "terpene-citrus":
   circle(44,56,40);circle(44,56,34,"white");
   for(let i=0;i<8;i++)at(44,56,1,i*Math.PI/4,()=>ink("M0 -7L-10 -28Q0 -33 10 -28Z"));
   ink("M53 19Q63 -1 96 6Q91 30 73 28Z");break;
 case "berry-branch":
   for(const [x,y] of [[31,61],[67,62],[50,77]]){circle(x,y,20,"white");circle(x,y,17);at(x,y,1,0,()=>line("M-10 0Q-9 -9 -1 -10",4,"white"))}
   fan(50,38,.54,2,1.2,false);break;
 case "pine-forest":
   for(const [x,s] of [[21,.63],[79,.63],[50,1]])at(x,92,s,0,()=>ink("M-4 0V-12H-30L-13 -36H-24L-9 -58H-17L0 -88L17 -58H9L24 -36H13L30 -12H4V0Z"));break;
 case "lotus":mirror(()=>{line("M50 88Q9 84 4 51L22 55M50 88Q14 62 20 28L32 38",5)});fan(50,66,.76,2);break;
 case "crown":ink("M6 39L30 62L50 37L70 62L94 39L83 80H17Z M19 85H81V94H19Z");fan(50,31,.41,3,1,false);circle(7,30,5);circle(93,30,5);break;
 case "wings":mirror(()=>ink("M2 31L30 45L39 79L15 67L26 65L9 55L21 54L5 44L18 45Z"));fan(50,50,.57);break;
 case "laurel":mirror(sprig);fan(50,48,.47,3,1,false);break;
 case "sacred-geometry":
   for(let i=0;i<6;i++)at(50,50,1,i*Math.PI/3,()=>line("M0 -46L40 23H-40Z",2.5));circle(50,50,23,"white");fan(50,56,.43,3,1,false);break;
 case "eye":
   line("M4 50Q50 -5 96 50Q50 105 4 50Z",5);circle(50,50,26);circle(50,50,21,"white");fan(50,55,.4,3,1,false);
   for(let i=-2;i<=2;i++)at(50,50,1,i*.42,()=>line("M0 -34V-46M0 34V46",3));break;
 case "butterfly":mirror(()=>{ink("M48 46Q3 -10 5 25Q3 45 20 54Q-3 74 25 91Q43 86 48 60Z");line("M38 49L13 24M37 60L23 81",4,"white");circle(20,42,4,"white");line("M50 38L41 13",3)});line("M50 34V82",5);break;
 case "honeycomb":for(const [x,y] of [[50,31],[28,69],[72,69]])at(x,y,1,0,()=>line("M0 -24L21 -12V12L0 24L-21 12V-12Z",4));fan(50,36,.34,3,1,false);break;
 case "botanical-wreath":mirror(sprig);star(50,16,10);at(50,76,.54,0,bud);break;
 }
 g.restore();
}
