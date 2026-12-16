// Shared engine for every game in this repo. A game is one data object passed to CyberGame(); see artex/index.html.
// Two ways to play, chosen by the data:
//   lanes (default)  four enemy types walk in, the player matches one defence to each (keys 1-4)
//   judge (G.cases)  one situation at a time, the player decides "looks fine" or "something's off" (keys 1-2)
// Colour, shape and key come from a type's position in G.types.
function CyberGame(G){
var FONT='Calibri,Carlito,"Segoe UI",Arial,sans-serif';
var COLS=[{col:"#FF4D6D",dark:"#A3122E",ink:"#2A0010"},{col:"#FFC43D",dark:"#A66A00",ink:"#2A1B00"},
          {col:"#B98BFF",dark:"#5B2FB0",ink:"#1C0A3D"},{col:"#3DDC97",dark:"#0E7A4C",ink:"#00291A"}];
var TYPES=G.types.map(function(t,i){return Object.assign({},COLS[i],t)});
var W=640,H=380,GY=300;

function el(tag,text,cls){var e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function nice(s){return s.charAt(0)+s.slice(1).toLowerCase()}
function font(px){return "bold "+px+"px "+FONT}

var root=document.getElementById("game");
root.appendChild(el("h1",G.title));
var cv=el("canvas");cv.width=W;cv.height=H;cv.setAttribute("role","img");
cv.setAttribute("aria-label","Pixel-art scene: on the left, the "+G.boss+" sends "+G.enemy+"s toward "+G.base+" on the right, guarded by your character.");
root.appendChild(cv);
var g=cv.getContext("2d");g.imageSmoothingEnabled=false;
var panel=el("div",null,"panel");panel.setAttribute("aria-live","polite");root.appendChild(panel);
var tools=el("div",null,"tools");root.appendChild(tools);
var JUDGE=!!G.cases,TOTAL=JUDGE?Math.min(12,G.cases.length):0,cur=null,done=0;
var BTNS=JUDGE?[{col:"#3DDC97",ink:"#00291A",toolEmoji:"✅",stop:"Looks fine"},{col:"#FF4D6D",ink:"#2A0010",toolEmoji:"🚩",stop:"Something’s off"}]:TYPES;
if(JUDGE)tools.style.gridTemplateColumns="repeat(2,1fr)";
var toolBtns=BTNS.map(function(t,i){
  var b=el("button",null,"tool");b.type="button";b.disabled=true;b.style.background=t.col;b.style.color=t.ink;
  b.appendChild(el("kbd","Key "+(i+1)));
  var e=el("span",t.toolEmoji,"em");e.setAttribute("aria-hidden","true");b.appendChild(e);
  b.appendChild(document.createTextNode(t.stop));
  b.addEventListener("click",function(){use(i)});tools.appendChild(b);return b});
root.appendChild(el("h2",JUDGE?"The four slips, and the habit for each":"Who’s who, and how to stop them","lg-h"));
var legend=el("div",null,"legend"),legCv=[];root.appendChild(legend);
TYPES.forEach(function(t,i){
  var c=el("div",null,"lg");c.style.borderColor=t.col;
  var head=el("div",null,"lg-head");var pic=el("canvas",null,"lg-cv");pic.width=140;pic.height=84;pic.setAttribute("aria-hidden","true");legCv.push(pic);head.appendChild(pic);head.appendChild(el("span",t.emoji,"lg-em"));head.appendChild(el("span",nice(t.name),"lg-name"));c.appendChild(head);
  c.appendChild(el("p","What it does: "+t.job));
  var s=el("p");s.appendChild(el("b",JUDGE?"The habit: "+t.toolEmoji+" "+t.stop:"Stop it with: "+t.toolEmoji+" "+t.stop+" (key "+(i+1)+")"));c.appendChild(s);
  c.appendChild(el("p",t.why,"sub"));legend.appendChild(c)});

var BOT=["...BBBB...","..BBBBBB..",".BBWBBWBB.",".BBEBBEBB.",".BBBBBBBB.","..BDDDDB..",".BBBBBBBB.",".B.BBBB.B."];
var LEGS=[["...B..B...","..BB..BB.."],["...B..B...","...BB..BB."]];
var BOSS=[".....YY.....",".....PP.....","..PPPPPPPP..",".PPKKPPKKPP.",".PPRRPPRRPP.",".PPPPPPPPPP.",".PPDDDDDDPP.",".PPPPPPPPPP.","PPPPPPPPPPPP","PP.PPPPPP.PP","...PP..PP...","..PPP..PPP.."];
var HERO=["...HHHH...","..HHHHHH..","..HSSSSH..","..SESSES..","..SSSSSS..",".CTTTTTT..","CCCTTTTTT.","CCCTTTTTS.","CCCTTTT...",".C.LLLL...","...L..L...","..LL..LL.."];
var BASE=["MMMMMMMMMM","MNNNNNNNNM","MNGNNNNANM","MNNNNNNNNM","MMMMMMMMMM","MNNNNNNNNM","MNGNNNNANM","MNNNNNNNNM","MMMMMMMMMM","MNNNNNNNNM","MNGNNNNANM","MNNNNNNNNM","MMMMMMMMMM","MM......MM"];
var PAGE=["MMMMMM..","MNNNNMM.","MNNNNNMM","MNGGGNNM","MNNNNNNM","MNGGGGNM","MNNNNNNM","MNGGGNNM","MNNNNNNM","MNNNNNNM","MMMMMMMM"];
var HEART=[".RR.RR.","RRRRRRR","RRRRRRR",".RRRRR.","..RRR..","...R..."];
// A game may bring its own sprites (G.art) and colours (G.theme); these are the defaults.
var ART=Object.assign({boss:BOSS,bot:BOT,legs:LEGS,base:BASE},G.art);
var TH=Object.assign({sky:"#8EDBFF",band1:"#B9EAFF",band2:"#E1F6FF",sun:"#FFD93D",cloud:"#FFFFFF",hill:"#9BE8B0",ground:"#6FDB8F",line:"#8FE9A8",edge:"#1E7A46",
  hud:"#1E1147",hudShadow:"#FFFFFF",bossP:"#8B5CF6",bossD:"#3B1D8F",bossK:"#FF8AD8",bossY:"#FF8A00",baseM:"#5F6B8A",baseN:"#1C2340"},G.theme);

function spr(rows,pal,px,py,s){
  px=Math.round(px);py=Math.round(py);
  for(var r=0;r<rows.length;r++){var row=rows[r];
    for(var c=0;c<row.length;c++){var ch=row[c];if(ch==="."||!pal[ch])continue;
      g.fillStyle=pal[ch];g.fillRect(px+c*s,py+r*s,s,s);}}
}
// one enemy: body, legs, and the shape that marks its slot, so level 2 (no colours) is still readable
function enemy(type,x,top,pal,step,acc){
  var body=ART.bot.concat(ART.legs[step]),cx=x+30;
  spr(body,pal,x,top,6);
  if(type===0){g.fillStyle="#1E1147";g.fillRect(cx-3,top-12,6,12);g.fillStyle=acc;g.fillRect(cx-9,top-21,18,9)}
  if(type===1){g.fillStyle="#1E1147";g.fillRect(x+3,top-3,54,6);g.fillRect(x+15,top-15,30,12)}
  if(type===2){g.fillStyle="#FFB800";g.fillRect(x+60,top+21,15,15);g.fillRect(x+75,top+26,18,6);g.fillRect(x+84,top+32,6,6);g.fillStyle="#7A4E00";g.fillRect(x+64,top+25,6,6)}
  if(type===3){spr(body,pal,x-36,top+30,3)}
}
function label(t,cx,y,col){
  g.font=font(14);g.textAlign="center";g.textBaseline="alphabetic";
  g.fillStyle="#FFFFFF";g.fillText(t,cx+1,y+1);
  g.fillStyle=col;g.fillText(t,cx,y);
}

var clouds=[{x:40,y:58},{x:230,y:92},{x:420,y:50},{x:560,y:104}];
var state="title",level=1,bots=[],queue=[],spawnT=0,hearts=3,blocked=0,seen={},parts=[],beam=null,bubble=null,shake=0,clock=0,hurt=0,lastMsg="";

function setTools(on){toolBtns.forEach(function(b){b.disabled=!on})}
function card(title,lines,btn,cb,list){
  setTools(false);panel.textContent="";
  panel.appendChild(el("h2",title));
  lines.forEach(function(l){panel.appendChild(el("p",l))});
  if(list){var ul=el("ul");list.forEach(function(l){ul.appendChild(el("li",l))});panel.appendChild(ul)}
  var b=el("button",btn,"go");b.type="button";b.addEventListener("click",cb);panel.appendChild(b);b.focus({preventScroll:true});
}
function playPanel(){
  panel.textContent="";
  if(JUDGE){if(cur){panel.appendChild(el("h2","Answer "+(done+1)+" of "+TOTAL));panel.appendChild(el("p",cur.c.text));panel.appendChild(el("p","Fine to use, or is something off?","sub"))}
    else{panel.appendChild(el("h2","Here comes the next one"));panel.appendChild(el("p",G.idle,"sub"))}return}
  var f=front();
  if(f){var t=TYPES[f.type];panel.appendChild(el("h2","Closest "+G.enemy+": "+t.emoji+" "+nice(t.name)));panel.appendChild(el("p","What it does: "+t.job))}
  else{panel.appendChild(el("h2","All clear for a moment"));panel.appendChild(el("p",G.idle,"sub"))}
  if(lastMsg)panel.appendChild(el("p",lastMsg,"sub"));
}
function front(){var f=null;bots.forEach(function(b){if(!f||b.x>f.x)f=b});return f}
function shuffle(a){for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=a[k];a[k]=a[j];a[j]=t}return a}

function titleScreen(){
  state="title";bots=[];var xs=[112,214,290,376];
  [0,3,1,2].forEach(function(k,n){bots.push({type:k,x:xs[n],demo:true})});
  card(G.intro.title,G.intro.lines,"Start level 1",newGame);
}
function newGame(){hearts=3;blocked=0;seen={};lastMsg="";startLevel(1)}
function startLevel(n){
  level=n;bots=[];parts=[];
  if(JUDGE){queue=shuffle(G.cases.slice()).slice(0,TOTAL);done=0;cur=null;spawnT=.4;state="play";setTools(true);playPanel();return}
  queue=n===1?[0,0,1,0,2,1,3,2,3,0]:shuffle([0,0,0,1,1,1,2,2,2,3,3,3]);
  spawnT=.6;state="play";setTools(true);playPanel();
}
function spawn(){
  var type=queue.shift(),t=TYPES[type];
  bots.push({type:type,x:118});
  bubble={text:G.newJob+t.name,t:1.6};
  if(!seen[type]){
    seen[type]=1;state="card";
    card("New "+G.enemy+": "+t.emoji+" "+nice(t.name),["What it does: "+t.job,"How to stop it: "+t.toolEmoji+" "+t.stop+". "+t.why],"Got it",function(){state="play";setTools(true);playPanel()});
  }else playPanel();
}
function burst(x,y,col){for(var k=0;k<16;k++)parts.push({x:x,y:y,vx:(Math.random()-.5)*260,vy:-Math.random()*220-30,t:.6,col:k%3?col:"#FFFFFF"})}

// judge mode: every answer ends in a card that explains it, so reading the reason is never timed
function verdict(right,head){
  var c=cur.c,x=cur.x,t=c.kind==null?null:TYPES[c.kind];cur=null;done++;
  if(right){blocked++;burst(x+30,GY-40,t?t.col:"#3DDC97")}else{hearts--;shake=.35;hurt=.5}
  var over=hearts<=0||done>=TOTAL;
  state="card";
  card(head,[c.why,t?"The slip: "+t.emoji+" "+nice(t.name)+". The habit: "+t.toolEmoji+" "+t.stop+".":"Nothing was wrong with this one."],
    over?"See how you did":"Next answer",function(){
      if(over)finish(hearts>0);else{state="play";spawnT=.3;setTools(true);playPanel()}});
}
function use(tool){
  if(state!=="play")return;
  if(JUDGE){
    if(!cur||tool>1)return;
    var ok=(tool===1)===(cur.c.kind!=null);
    beam={x:cur.x+30,col:BTNS[tool].col,t:.16};verdict(ok,ok?"Right call":"Not quite");return}
  var f=front();
  if(!f){lastMsg="Nothing in range yet.";playPanel();return}
  var t=TYPES[f.type];
  beam={x:f.x+30,col:COLS[tool].col,t:.16};
  if(f.type===tool){
    bots.splice(bots.indexOf(f),1);blocked++;burst(f.x+30,GY-30,level===2?"#6C6C8A":t.col);
    lastMsg=t.win;bubble={text:G.blocked,t:1.4};
  }else{
    lastMsg="That doesn’t stop a "+t.name.toLowerCase()+". "+t.hint;f.flash=.25;
  }
  playPanel();
}

function update(dt){
  clock+=dt;
  if(bubble){bubble.t-=dt;if(bubble.t<=0)bubble=null}
  if(beam){beam.t-=dt;if(beam.t<=0)beam=null}
  if(shake>0)shake-=dt;if(hurt>0)hurt-=dt;
  parts=parts.filter(function(p){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=600*dt;return p.t>0});
  if(state!=="play")return;
  if(JUDGE){
    if(!cur){spawnT-=dt;if(spawnT<=0){cur={c:queue.shift(),x:118};bubble={text:G.newJob+(done+1),t:1.6};playPanel()}return}
    cur.x+=290/Math.max(8,14-done*.5)*dt;  // 14 seconds to decide at first, down to 8
    if(cur.x>=408)verdict(false,"Too slow");
    return}
  var speed=level===1?40:58,max=level===1?1:3;
  spawnT-=dt;
  if(queue.length&&spawnT<=0&&bots.length<max){spawn();spawnT=level===1?1.1:2.4;if(state!=="play")return}
  for(var k=bots.length-1;k>=0;k--){
    var b=bots[k];b.x+=speed*dt;if(b.flash)b.flash-=dt;
    if(b.x>=408){
      var t=TYPES[b.type];bots.splice(k,1);hearts--;shake=.35;hurt=.5;
      lastMsg="A "+t.name.toLowerCase()+" got through. “"+t.stop+"” would have stopped it.";
      if(hearts<=0){finish(false);return}
      playPanel();
    }
  }
  if(!queue.length&&!bots.length){
    if(level===1){
      state="card";
      card(G.adapt.title,[G.adapt.line,
        "Level 2: the "+G.enemy+"s have lost their colours and now arrive faster and in groups. Use each one’s name, emoji and shape to choose your defence."
      ],"Start level 2",function(){startLevel(2)});
    }else finish(true);
  }
}
function finish(won){
  state="end";bots=[];
  card(JUDGE?(won?"Done. "+blocked+" of "+TOTAL+" right":"Out of lives. "+blocked+" right so far"):won?"Safe. You stopped "+blocked+" "+G.enemy+"s":"Breached after "+blocked+" stopped",
    [won?G.winLine:G.loseLine],"Play again",newGame,G.takeaways);
}

function draw(){
  g.save();
  if(shake>0)g.translate(Math.round((Math.random()-.5)*8),Math.round((Math.random()-.5)*6));
  g.fillStyle=TH.sky;g.fillRect(-10,-10,W+20,H+20);g.fillStyle=TH.band1;g.fillRect(0,210,W,45);g.fillStyle=TH.band2;g.fillRect(0,255,W,45);
  g.fillStyle=TH.sun;[[312,56,40,8],[300,64,64,8],[292,72,80,24],[300,96,64,8],[312,104,40,8]].forEach(function(r){g.fillRect(r[0],r[1],r[2],r[3])});
  clouds.forEach(function(c){var x=Math.round((c.x+clock*6)%(W+80))-80;g.fillStyle=TH.cloud;g.fillRect(x,c.y+8,56,12);g.fillRect(x+8,c.y,26,10);g.fillRect(x+30,c.y+4,18,8)});
  g.fillStyle=TH.hill;[[0,268,210,32],[44,252,120,16],[370,262,270,38],[436,246,150,16]].forEach(function(r){g.fillRect(r[0],r[1],r[2],r[3])});
  g.fillStyle=TH.ground;g.fillRect(0,GY,W,H-GY);
  g.fillStyle=TH.line;for(var y=GY+16;y<H;y+=16)g.fillRect(0,y,W,2);
  for(var x=0;x<W;x+=40)g.fillRect(x,GY,2,H-GY);
  g.fillStyle=TH.edge;g.fillRect(0,GY,W,4);

  var blink=bubble&&Math.floor(clock*8)%2;
  spr(ART.boss,{P:TH.bossP,D:TH.bossD,K:TH.bossK,R:blink?"#FFFFFF":"#FF3B3B",Y:TH.bossY},10,GY-96,8);
  label(G.boss.toUpperCase(),58,GY+24,"#1E1147");
  if(bubble){
    g.font=font(13);var w=Math.ceil(g.measureText(bubble.text).width)+16;
    g.fillStyle="#1E1147";g.fillRect(8,112,w+8,36);g.fillRect(48,152,14,14);g.fillRect(52,170,10,10);g.fillRect(55,184,7,7);g.fillStyle="#FFFFFF";g.fillRect(12,116,w,28);g.fillRect(51,155,8,8);g.fillRect(54,172,6,6);
    g.fillStyle="#1E1147";g.textAlign="left";g.textBaseline="alphabetic";g.fillText(bubble.text,20,135);
  }

  var lightOn=Math.floor(clock*3)%2;
  spr(ART.base,{M:hurt>0?"#FF3B3B":TH.baseM,N:TH.baseN,G:lightOn?"#3DFF9A":"#1F7A4D",A:hurt>0?"#FF3B3B":"#FFC43D"},552,GY-112,8);
  label(G.base.toUpperCase(),592,GY+24,"#1C2340");
  spr(HERO,{H:"#3B2414",S:"#F2B98A",E:"#1E1147",T:"#19C2B4",C:"#6BE6FF",L:"#2B3A8C"},474,GY-84,7);
  label("YOU",509,GY+44,"#0B6B62");

  var f=front();
  bots.forEach(function(b){
    var t=TYPES[b.type],grey=level===2&&!b.demo;
    var step=b.demo?0:Math.floor(b.x/10)%2,bob=b.demo?0:step*3;
    var pal={B:b.flash>0?"#FFFFFF":(grey?"#6C6C8A":t.col),D:grey?"#3F3F5C":t.dark,W:"#FFFFFF",E:"#1E1147"};
    var top=GY-60-bob,cx=b.x+30;
    enemy(b.type,b.x,top,pal,step,grey?"#6C6C8A":t.col);
    g.font=font(13);var tw=Math.ceil(g.measureText(t.name).width),lx=Math.round(cx-tw/2-6);
    g.fillStyle="#1E1147";g.fillRect(lx,top-46,tw+12,17);g.fillStyle=grey?"#FFFFFF":t.col;g.fillRect(lx,top-29,tw+12,3);
    g.textAlign="center";g.textBaseline="alphabetic";g.fillText(t.name,cx,top-33);
    g.font='24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.fillStyle="#1E1147";g.fillText(t.emoji,cx,top-52);
    if(b===f&&state==="play"){var ay=GY-154+Math.round(Math.sin(clock*8)*2);g.fillStyle="#D4145F";g.fillRect(cx-9,ay,18,6);g.fillRect(cx-4,ay+6,8,5)}
  });

  if(cur){
    spr(PAGE,{M:"#1E1147",N:"#FFFFFF",G:"#9AA4C7"},cur.x+6,GY-66,6);
    var py=GY-96+Math.round(Math.sin(clock*8)*2);g.fillStyle="#D4145F";g.fillRect(cur.x+21,py,18,6);g.fillRect(cur.x+26,py+6,8,5);
  }
  if(beam){g.fillStyle=beam.col;for(var bx=beam.x;bx<468;bx+=14)g.fillRect(Math.round(bx),GY-40,10,8)}
  parts.forEach(function(p){g.fillStyle=p.col;g.fillRect(Math.round(p.x),Math.round(p.y),7,7)});

  for(var h=0;h<3;h++)spr(HEART,{R:h<hearts?"#FF2E63":"#A9C3D6"},W-38-h*34,12,4);
  g.font=font(18);g.textAlign="left";g.textBaseline="alphabetic";
  g.fillStyle=TH.hudShadow;var sc=(JUDGE?"RIGHT ":"STOPPED ")+blocked,lv=JUDGE?"ANSWER "+(cur?done+1:Math.max(done,1))+"/"+TOTAL:"LEVEL "+level;g.fillText(sc,16,30);g.fillStyle=TH.hud;g.fillText(sc,14,28);
  if(state!=="title"){g.fillStyle=TH.hudShadow;g.fillText(lv,16,52);g.fillStyle=TH.dark?"#FF8AD8":"#D4145F";g.fillText(lv,14,50)}
  g.restore();
}

var last=0;
function loop(ts){var dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);draw();requestAnimationFrame(loop)}
document.addEventListener("keydown",function(e){
  var i="1234".indexOf(e.key);
  if(e.key.length===1&&i>=0){e.preventDefault();use(i)}
});
// legend pictures: same drawing code as the scene, pointed at each card's small canvas
legCv.forEach(function(c,i){var scene=g,t=TYPES[i];g=c.getContext("2d");
  enemy(i,40,24,{B:t.col,D:t.dark,W:"#FFFFFF",E:"#1E1147"},0,t.col);g=scene});
titleScreen();
requestAnimationFrame(loop);
}
