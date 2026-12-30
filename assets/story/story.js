/* Wander Valley STORY MODE — "Aakhri Mausam: Yaadon ki Diary"
   Reel theme: duniya badalne se pehle camera + journal se yaadein
   sambhalna, logon se milna, unki kahaniyan sunna. Koi dushman nahi,
   koi time pressure nahi — sirf chhote pal, bahut emotional. */
(function(){
'use strict';
var tries=0;
(function wait(){ if(window.__game&&window.__game.scene&&window.THREE)init();
  else if(++tries<300)setTimeout(wait,300); })();

function init(){
if(window.__story)return;
var G=window.__game,THREE=window.THREE,scene=G.scene;
var mode='normal'; try{mode=localStorage.getItem('wvMode')||'normal';}catch(e){}
var save={ch:0,mem:[],done:false};
try{var s=JSON.parse(localStorage.getItem('wvStory')||'null');if(s&&typeof s.ch==='number')save=s;}catch(e){}
function persist(){try{localStorage.setItem('wvStory',JSON.stringify(save));}catch(e){}}

/* ---------- story cast (downloaded CC0 models) ---------- */
var CAST={
 dadi:{file:'assets/story/dadi.glb',name:'Dadi',x:5,z:14,ry:2.6,anim:'acenar',pitch:0.82,rate:0.88},
 meera:{file:'assets/story/meera.glb',name:'Meera',x:248,z:-60,ry:-2.2,anim:'parado',pitch:1.18,rate:0.96},
 kisan:{file:'assets/story/kisan.glb',name:'Hariram Kaka',x:-224,z:-166,ry:0.7,anim:'parado',pitch:0.72,rate:0.9},
 anaya:{file:'assets/story/anaya.glb',name:'Anaya',x:-141,z:174,ry:2.9,anim:'acenar',pitch:1.28,rate:0.98},
 baba:{file:'assets/story/baba.glb',name:'Baba',x:121,z:-64,ry:-1.4,anim:'parado',pitch:0.62,rate:0.84},
 kabir:{file:'assets/story/kabir.glb',name:'Kabir',x:-131,z:16,ry:1.2,anim:'parado',pitch:0.98,rate:1.0},
 teacher:{file:'assets/story/teacher.glb',name:'Zelia Teacher',x:-690,z:42,ry:2.4,anim:'parado',pitch:1.02,rate:0.94},
 anaya2:{file:'assets/story/anaya.glb',name:'Anaya',x:252,z:-232,ry:3.0,anim:'parado',pitch:1.28,rate:0.96}
};
var castObjs={},mixers=[];
function labelSprite(text){
  var c=document.createElement('canvas');c.width=512;c.height=128;
  var x=c.getContext('2d');x.fillStyle='rgba(20,16,12,.72)';
   x.beginPath();if(x.roundRect)x.roundRect(96,28,320,72,36);else x.rect(96,28,320,72);x.fill();
  x.fillStyle='#ffe9c4';x.font='bold 44px system-ui';x.textAlign='center';
  x.fillText(text,256,78);
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));
  sp.scale.set(3.4,0.85,1);sp.position.y=2.35;return sp;
}
if(THREE.GLTFLoader){
  var loader=new THREE.GLTFLoader();
  Object.keys(CAST).forEach(function(k){
    var d=CAST[k];
    loader.load(d.file,function(g){
      var m=g.scene,bb=new THREE.Box3().setFromObject(m),sz=new THREE.Vector3();
      bb.getSize(sz);var sc=1.72/Math.max(0.01,sz.y);m.scale.setScalar(sc);
      m.position.y=-bb.min.y*sc;
      m.traverse(function(o){if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
      var grp=new THREE.Group();grp.add(m);grp.add(labelSprite(d.name));
      var y=G.standH?G.standH(d.x,d.z,999):G.groundH(d.x,d.z);
      grp.position.set(d.x,y,d.z);grp.rotation.y=d.ry;grp.visible=false;
      scene.add(grp);
      var mixer=new THREE.AnimationMixer(m),acts={};
      (g.animations||[]).forEach(function(cl){acts[cl.name]=mixer.clipAction(cl);});
      if(acts[d.anim])acts[d.anim].play();else if(acts.parado)acts.parado.play();
      castObjs[k]={grp:grp,mixer:mixer,acts:acts,def:d};
      mixers.push(mixer);
    },undefined,function(e){window.__storyCastErr=String(e&&e.message||e);});
  });
}
var lastT=performance.now();
(function animLoop(){requestAnimationFrame(animLoop);
  var now=performance.now(),dt=Math.min(0.05,(now-lastT)/1000);lastT=now;
  if(mode!=='story')return;
  mixers.forEach(function(m){m.update(dt);});
  if(cutOn)cutCamera(now/1000);
})();

/* ---------- story props: diary table, camera, cycle, lanterns ---------- */
var props=new THREE.Group();props.visible=false;scene.add(props);
function box(w,h,d,c,x,y,z,ry){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
  new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.rotation.y=ry||0;
  m.castShadow=true;props.add(m);return m;}
function cyl(r1,r2,h,c,x,y,z,rz){var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),
  new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.rotation.z=rz||0;
  m.castShadow=true;props.add(m);return m;}
(function buildProps(){
  var y=G.standH(2.5,17,999);
  box(1.5,0.09,0.95,0x8a5a33,2.5,y+0.78,17,0.4);              /* diary table */
  [[1.9,16.7],[3.1,16.7],[1.9,17.3],[3.1,17.3]].forEach(function(p){
    box(0.09,0.78,0.09,0x6d4525,p[0],y+0.39,p[1],0);});
  box(0.62,0.07,0.45,0xfff6e0,2.45,y+0.87,17,0.25);           /* diary */
  box(0.58,0.02,0.4,0xb03a2e,2.45,y+0.92,17,0.25);            /* diary cover */
  box(0.34,0.22,0.2,0x263238,3.0,y+0.95,16.8,0.5);            /* camera */
  cyl(0.07,0.07,0.14,0x111111,3.08,y+0.95,16.66,Math.PI/2);
  /* cycle (reel wali yaadon ki sawaari) */
  var cy=G.standH(-3.5,16,999);
  [[-4.15],[-2.85]].forEach(function(p){
    var t=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.035,8,24),
      new THREE.MeshLambertMaterial({color:0x263238}));
    t.position.set(p[0],cy+0.34,16);t.castShadow=true;props.add(t);});
  cyl(0.035,0.035,1.25,0xe5533d,-3.5,cy+0.62,16,1.25);
  cyl(0.035,0.035,0.75,0xe5533d,-3.85,cy+0.55,16,-0.7);
  box(0.42,0.07,0.2,0x5d4037,-3.95,cy+0.92,16,0);
  cyl(0.03,0.03,0.55,0x37474f,-2.82,cy+0.95,16,0);
  /* har chapter jagah par yaad-lantern + photo frame */
  Object.keys(CAST).forEach(function(k){
    var d=CAST[k],gy=G.standH(d.x+2.2,d.z+1.6,999);
    cyl(0.05,0.07,1.25,0x6d4525,d.x+2.2,gy+0.62,d.z+1.6,0);
    var lamp=new THREE.Mesh(new THREE.SphereGeometry(0.19,14,10),
      new THREE.MeshBasicMaterial({color:0xffd98a}));
    lamp.position.set(d.x+2.2,gy+1.38,d.z+1.6);props.add(lamp);
    box(0.85,1.05,0.07,0x8a5a33,d.x-2.3,G.standH(d.x-2.3,d.z+1.4,999)+0.85,d.z+1.4,d.ry);
    box(0.68,0.88,0.09,0xfff3d6,d.x-2.3,G.standH(d.x-2.3,d.z+1.4,999)+0.85,d.z+1.4,d.ry);
  });
})();

/* ---------- chapters: bahut emotional ---------- */
var HERO={name:'Aarav',pitch:0.95,rate:0.95};
var CHAPTERS=[
 {cast:'dadi',title:'Chapter 1 — Aakhri Mausam',place:'Jungle Cabin',mem:'Dadi ki chai',
  obj:'Dadi ke paas jao — unke haath ki chai, aur ek purani diary',
  lines:[
   ['dadi','Beta… tu aa gaya. Maine socha is mausam me bhi tu sheher me hi reh jayega.'],
   ['hero','Dadi, gaon chhodne ka mann hi nahi karta. Par sab kehte hain ye valley ab badal jayegi.'],
   ['dadi','Badlegi beta. Nayi sadak, naye ghar… par jo pal humne jiye hain, woh koi nahi chheen sakta.'],
   ['dadi','Ye le teri dada ji ki diary, aur ye camera. Ja, har gali, har chehra sambhal le.'],
   ['hero','Main har yaad likhunga Dadi. Ek bhi pal khone nahi dunga.'],
   ['dadi','Bas ek baat yaad rakhna — photo se zyada zaroori hai, logon ke paas baithna.']]},
 {cast:'meera',title:'Chapter 2 — Radio Wali Awaaz',place:'Rang Nagar',mem:'Meera ka geet',
  obj:'Rang Nagar me Meera se milo — radio par uski awaaz',
  lines:[
   ['meera','Aarav! Tum diary lekar ghoom rahe ho? Poora sheher baat kar raha hai.'],
   ['hero','Valley badalne wali hai Meera. Main bas sabki kahaniyan sambhal raha hoon.'],
   ['meera','To meri kahani bhi likho. Bachpan me papa ke radio par gaana sunti thi, ab main khud bolti hoon.'],
   ['hero','Tumhari awaaz is sheher ki subah hai. Woh kabhi purani nahi hogi.'],
   ['meera','(haste hue) Diary me ye bhi likhna — Meera ne aakhri mausam me bhi sabko hasaya tha.'],
   ['hero','Likh liya. Aur ye photo… tumhari hasi ke saath.']]},
 {cast:'kisan',title:'Chapter 3 — Mitti ki Khushboo',place:'Gaon',mem:'Kaka ke khet',
  obj:'Gaon me Hariram Kaka ke paas jao',
  lines:[
   ['kisan','Beta, ye khet mere dada ke dada ne boya tha. Mitti me unke haathon ki khushboo hai.'],
   ['hero','Kaka, jab yahan nayi sadak banegi to aap kya karoge?'],
   ['kisan','Sadak banegi to sheher paas aayega. Par beta, jo fasal dil me ugti hai, woh kahin nahi jaati.'],
   ['hero','Main aapke khet ki photo diary me lagaaunga, taaki kal ke bacche jaanein yahan kya tha.'],
   ['kisan','Photo se pehle ek mutthi mitti haath me lo. Mehsoos karo. Yaad aise banti hai.'],
   ['hero','(dheere se) Samajh gaya Kaka… yaad camera se nahi, dil se banti hai.']]},
 {cast:'anaya',title:'Chapter 4 — Sakura ke Neeche',place:'Sakura Machi',mem:'Anaya ka vaada',
  obj:'Sakura Machi me Anaya se milo — gulabi phoolon ke neeche',
  lines:[
   ['anaya','Tum har jagah diary lekar ja rahe ho, par apni kahani kab likhoge Aarav?'],
   ['hero','Meri kahani? Main to bas sabki yaadein jod raha hoon.'],
   ['anaya','Jhooth. Tum isliye likh rahe ho kyunki tumhe jaane se darr lagta hai. Mujhe bhi lagta hai.'],
   ['hero','Anaya… agar valley badal gayi, to hum bhi badal jayenge kya?'],
   ['anaya','Jagah badalti hai, log nahi. Vaada karo — jahan bhi jaoge, ye diary mujhe padhkar sunaoge.'],
   ['hero','Vaada. Aur pehla page tumhare naam ka hoga.']]},
 {cast:'baba',title:'Chapter 5 — Mandir ki Ghanti',place:'Dakshin Mandir',mem:'Baba ka aashirwad',
  obj:'Dakshin Mandir me Baba ke paas jao',
  lines:[
   ['baba','Beta, ghanti ki awaaz suno. Har awaaz ek pal hai, jo aata hai aur chala jaata hai.'],
   ['hero','Baba, main har pal ko rokna chahta hoon. Diary me, photo me… kahin to ruk jaye.'],
   ['baba','Pal rukta nahi beta, woh humare andar reh jaata hai. Tum diary nahi, dil bhar rahe ho.'],
   ['hero','Dadi ne bhi yahi kaha tha. Shayad main samajhne laga hoon.'],
   ['baba','Jao, aashirwad hai. Jo yaadein tum sambhal rahe ho, woh kal kisi aur ki taakat banengi.']]},
 {cast:'kabir',title:'Chapter 6 — Jheel Kinare Dost',place:'Jheel',mem:'Kabir ki hasi',
  obj:'Jheel kinare Kabir se milo — bachpan ka dost',
  lines:[
   ['kabir','Bhai! Yaad hai hum is jheel me kagaz ki naav chalate the? Tu har baar haar jaata tha!'],
   ['hero','Aur tu har baar meri naav dooba deta tha. (haste hue) Kitne saal ho gaye Kabir.'],
   ['kabir','Sheher jaakar tu bhool gaya tha hum sabko. Ab diary lekar aaya hai to maaf kar diya.'],
   ['hero','Maaf kar de yaar. Kuch logon ko hum kho dete hain, phir zindagi unhe wapas laati hai.'],
   ['kabir','Bas, ab rona mat. Photo le, aur diary me likh — Kabir ab bhi wahi pagal dost hai.'],
   ['hero','Likh liya. Ye page sabse zyada hasi wala hoga.']]},
 {cast:'teacher',title:'Chapter 7 — Teacher ki Seekh',place:'College',mem:'Teacher ki seekh',
  obj:'College me Zelia Teacher se milo',
  lines:[
   ['teacher','Aarav, tumhari diary ki baat suni. Ek teacher ke liye isse badi khushi kya hogi.'],
   ['hero','Teacher, aapne sikhaya tha — jo likha jaata hai, woh mit-ta nahi.'],
   ['teacher','Aur jo mehsoos kiya jaata hai, woh kabhi purana nahi hota. Tum dono kar rahe ho.'],
   ['hero','Kal jab ye valley badal jayegi, kya ye diary kisi kaam ki rahegi?'],
   ['teacher','Beta, kitaabein sheher nahi bachati, par sheher ko yaad zaroor rakhti hain. Jaao, aakhri page baaki hai.']]},
 {cast:'anaya2',title:'Aakhri Chapter — Suraj Doobta Hai, Yaadein Nahi',place:'Viewpoint',mem:'Aakhri sunset',
  obj:'Viewpoint par Anaya ke paas jao — aakhri sunset',
  lines:[
   ['anaya','Dekho Aarav, suraj doob raha hai. Bilkul waise hi jaise hum bachpan me dekhte the.'],
   ['hero','Diary bhar gayi Anaya. Har chehra, har gali, har hasi… sab isme hai.'],
   ['anaya','To ab darr khatm? Valley badlegi, par tumhari yaadein?'],
   ['hero','Yaadein nahi badlengi. Aur tumne kaha tha na — jagah badalti hai, log nahi.'],
   ['anaya','To vaada poora karo. Pehla page padhkar sunao.'],
   ['hero','"Aakhri mausam me maine seekha — ghar eenton se nahi, logon se banta hai…"'],
   ['anaya','(aankhein bhar aayi) Ye diary nahi Aarav… ye hum sab ka ghar hai.'],
   ['hero','Aur ye ghar hamesha rahega. Hamesha.']]}
];

/* ---------- UI ---------- */
var css=document.createElement('style');css.textContent=
'#wvModeBtns{display:flex;gap:8px;flex-wrap:wrap}'+
'#wvStoryBtn{background:linear-gradient(135deg,#ff8c3a,#e5533d);color:#fff;border:0;border-radius:999px;'+
'padding:14px 22px;font:800 17px system-ui;box-shadow:0 8px 24px rgba(229,83,61,.45);cursor:pointer}'+
'#wvStoryBtn:active{transform:scale(.96)}'+
'#wvObj{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:55;display:none;'+
'max-width:min(92vw,620px);background:rgba(24,18,14,.78);color:#ffe9c4;border:1px solid rgba(255,201,77,.55);'+
'border-radius:16px;padding:9px 16px;font:700 15px/1.35 system-ui;text-align:center;pointer-events:none;backdrop-filter:blur(4px)}'+
'#wvObj small{display:block;color:#ffc94d;font-size:12px;letter-spacing:.14em}'+
'#wvJournalBtn{position:fixed;right:12px;top:64px;z-index:55;display:none;border:0;border-radius:999px;'+
'background:rgba(24,18,14,.8);color:#ffe9c4;padding:10px 14px;font:800 14px system-ui;cursor:pointer}'+
'#wvCut{position:fixed;inset:0;z-index:70;display:none;pointer-events:none}'+
'#wvCut .bar{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .6s}'+
'#wvCut .top{top:0}#wvCut .bot{bottom:0}'+
'#wvDlg{position:absolute;left:50%;bottom:13vh;transform:translateX(-50%);width:min(92vw,680px);'+
'background:rgba(18,13,10,.86);border:1px solid rgba(255,201,77,.6);border-radius:18px;'+
'padding:14px 18px 12px;color:#fff6e6;font:600 18px/1.5 system-ui;pointer-events:auto;backdrop-filter:blur(5px)}'+
'#wvDlgName{color:#ffc94d;font-weight:900;font-size:15px;letter-spacing:.06em;margin-bottom:4px}'+
'#wvDlgBtns{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}'+
'#wvDlgBtns button{border:0;border-radius:999px;padding:9px 18px;font:800 15px system-ui;cursor:pointer}'+
'#wvNext{background:#ffb02e;color:#3a2400}#wvSkip{background:rgba(255,255,255,.16);color:#fff}'+
'#wvFlash{position:fixed;inset:0;background:#fff;opacity:0;z-index:71;pointer-events:none;transition:opacity .45s}'+
'#wvJournal{position:fixed;inset:0;z-index:72;display:none;background:rgba(10,8,6,.72);'+
'align-items:center;justify-content:center}'+
'#wvJournalCard{background:#fff6e0;color:#3a2a18;width:min(92vw,560px);max-height:82vh;overflow:auto;'+
'border-radius:20px;padding:20px 22px;font:600 16px/1.55 system-ui;box-shadow:0 24px 60px rgba(0,0,0,.5)}'+
'#wvJournalCard h2{margin:0 0 6px;font-size:22px}#wvJournalCard .mem{padding:8px 0;border-bottom:1px dashed #c9a86a}'+
'#wvJournalClose{margin-top:14px;border:0;border-radius:999px;background:#e5533d;color:#fff;'+
'padding:10px 20px;font:800 15px system-ui;cursor:pointer}';
document.head.appendChild(css);

var obj=document.createElement('div');obj.id='wvObj';document.body.appendChild(obj);
var jbtn=document.createElement('button');jbtn.id='wvJournalBtn';jbtn.textContent='📔 Diary';
document.body.appendChild(jbtn);
var cut=document.createElement('div');cut.id='wvCut';
cut.innerHTML='<div class="bar top"></div><div class="bar bot"></div>'+
 '<div id="wvDlg"><div id="wvDlgName"></div><div id="wvDlgText"></div>'+
 '<div id="wvDlgBtns"><button id="wvSkip">Skip ⏭</button><button id="wvNext">Aage ▶</button></div></div>';
document.body.appendChild(cut);
var flash=document.createElement('div');flash.id='wvFlash';document.body.appendChild(flash);
var journal=document.createElement('div');journal.id='wvJournal';
journal.innerHTML='<div id="wvJournalCard"><h2>📔 Yaadon ki Diary</h2>'+
 '<div id="wvJournalBody"></div><button id="wvJournalClose">Band karo</button></div>';
document.body.appendChild(journal);
jbtn.addEventListener('click',function(){
  var b=document.getElementById('wvJournalBody');
  if(!save.mem.length)b.innerHTML='<p>Abhi diary khaali hai. Pehli yaad Dadi ke paas milegi…</p>';
  else b.innerHTML=save.mem.map(function(m,i){
    return '<div class="mem">🌸 <b>'+m+'</b><br><small>'+CHAPTERS[i].title+' — '+CHAPTERS[i].place+'</small></div>';
  }).join('')+(save.done?'<p><b>Diary poori ho gayi. Ghar eenton se nahi, logon se banta hai. ❤️</b></p>':'');
  journal.style.display='flex';
});
document.getElementById('wvJournalClose').addEventListener('click',function(){
  journal.style.display='none';});

/* ---------- bg music: original soft piano-pad (WebAudio) ---------- */
var musicOn=false,musicCtx=null,musicTimer=null;
function startMusic(){
  if(musicOn)return;musicOn=true;
  try{
    musicCtx=musicCtx||new (window.AudioContext||window.webkitAudioContext)();
    if(musicCtx.state==='suspended')musicCtx.resume();
    var chords=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,294]];
    var step=0;
    function playChord(){
      if(!musicOn||!musicCtx)return;
      var t=musicCtx.currentTime,ch=chords[step%chords.length];step++;
      ch.forEach(function(f,i){
        var o=musicCtx.createOscillator(),g=musicCtx.createGain();
        o.type=i?'sine':'triangle';o.frequency.value=f;
        g.gain.setValueAtTime(0,t+i*0.35);
        g.gain.linearRampToValueAtTime(0.045,t+i*0.35+0.5);
        g.gain.exponentialRampToValueAtTime(0.0001,t+4.6);
        o.connect(g);g.connect(musicCtx.destination);
        o.start(t+i*0.35);o.stop(t+4.8);
      });
      /* halki upar wali dhun */
      var mel=[523.3,587.3,659.3,587.3][step%4];
      var o2=musicCtx.createOscillator(),g2=musicCtx.createGain();
      o2.type='sine';o2.frequency.value=mel;
      g2.gain.setValueAtTime(0,t+1.2);
      g2.gain.linearRampToValueAtTime(0.028,t+1.7);
      g2.gain.exponentialRampToValueAtTime(0.0001,t+4.4);
      o2.connect(g2);g2.connect(musicCtx.destination);o2.start(t+1.2);o2.stop(t+4.6);
    }
    playChord();musicTimer=setInterval(playChord,4200);
  }catch(e){}
}
function stopMusic(){musicOn=false;if(musicTimer)clearInterval(musicTimer);musicTimer=null;}

/* ---------- voice ---------- */
function speak(text,pitch,rate){
  try{
    if(!window.speechSynthesis)return;
    speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(text.replace(/\([^)]*\)/g,''));
    u.lang='hi-IN';u.pitch=pitch||1;u.rate=rate||0.95;u.volume=1;
    var vs=speechSynthesis.getVoices();
    var hi=vs.filter(function(v){return /hi/i.test(v.lang);})[0];
    if(hi)u.voice=hi;
    speechSynthesis.speak(u);
  }catch(e){}
}

/* ---------- cutscene ---------- */
var cutOn=false,cutCh=null,cutLine=0,cutTarget=null;
function cutCamera(t){
  if(!cutTarget)return;
  var p=G.player.position,c=cutTarget;
  var mx=(p.x+c.x)/2,mz=(p.z+c.z)/2;
  var my=Math.max(p.y,G.standH(c.x,c.z,999))+1.35;
  var a=Math.atan2(c.x-p.x,c.z-p.z)+Math.PI/2+Math.sin(t*0.25)*0.35,r=6.8;
  G.camera.position.set(mx+Math.sin(a)*r,my+1.7,mz+Math.cos(a)*r);
  G.camera.lookAt(mx,my,mz);
}
function showLine(){
  var ch=CHAPTERS[cutCh],line=ch.lines[cutLine];
  var who=line[0]==='hero'?HERO:CAST[ch.cast];
  document.getElementById('wvDlgName').textContent=
    (line[0]==='hero'?'🧑 ':'🌸 ')+who.name+'  •  '+ch.title;
  var el=document.getElementById('wvDlgText'),txt=line[1],i=0;
  el.textContent='';
  var tw=setInterval(function(){i+=2;el.textContent=txt.slice(0,i);
    if(i>=txt.length)clearInterval(tw);},24);
  el.onclick=function(){clearInterval(tw);el.textContent=txt;};
  speak(txt,who.pitch,who.rate);
  var co=castObjs[ch.cast];
  if(co&&co.acts.acenar&&line[0]!=='hero'){
    Object.keys(co.acts).forEach(function(k){co.acts[k].stop();});
    co.acts.acenar.reset().play();
  }
}
function startCutscene(idx){
  cutCh=idx;cutLine=0;cutOn=true;
  var ch=CHAPTERS[idx],d=CAST[ch.cast];cutTarget=d;
  /* player ko saamne khada karo, munh character ki ore */
  var px=d.x+Math.sin(d.ry)*2.6,pz=d.z+Math.cos(d.ry)*2.6;
  G.player.position.set(px,G.standH(px,pz,999)+0.05,pz);
  G.player.rotation.y=Math.atan2(d.x-px,d.z-pz);
  cut.style.display='block';obj.style.display='none';
  showLine();
}
function endCutscene(skipped){
  cutOn=false;cut.style.display='none';
  try{speechSynthesis.cancel();}catch(e){}
  var ch=CHAPTERS[cutCh];
  /* photo flash + diary me yaad */
  flash.style.opacity='0.92';
  setTimeout(function(){flash.style.opacity='0';},90);
  if(save.mem.indexOf(ch.mem)<0)save.mem.push(ch.mem);
  save.ch=Math.min(CHAPTERS.length,cutCh+1);
  if(save.ch>=CHAPTERS.length)save.done=true;
  persist();
  var co=castObjs[ch.cast];
  if(co&&co.acts.parado){Object.keys(co.acts).forEach(function(k){co.acts[k].stop();});
    co.acts.parado.reset().play();}
  updateObjective();
  if(save.done){
    obj.innerHTML='<small>📔 DIARY POORI</small>Story khatm — par yaadein hamesha rahengi. ❤️ Diary button se padho.';
    obj.style.display='block';
    setTimeout(function(){obj.style.display='none';},9000);
  }
}
document.getElementById('wvNext').addEventListener('click',function(){
  if(!cutOn)return;
  cutLine++;
  if(cutLine>=CHAPTERS[cutCh].lines.length)endCutscene(false);
  else showLine();
});
document.getElementById('wvSkip').addEventListener('click',function(){
  if(cutOn)endCutscene(true);
});

/* ---------- objective + trigger ---------- */
function updateObjective(){
  if(mode!=='story'){obj.style.display='none';jbtn.style.display='none';return;}
  jbtn.style.display='block';
  if(save.done){obj.style.display='none';return;}
  var ch=CHAPTERS[save.ch];
  obj.innerHTML='<small>📔 '+ch.title.toUpperCase()+' • YAAD '+(save.mem.length)+'/'+CHAPTERS.length+'</small>'+ch.obj;
  obj.style.display='block';
  var d=CAST[ch.cast];
  if(G.setWaypoint)G.setWaypoint(d.x,d.z);
}
setInterval(function(){
  if(mode!=='story'||cutOn||save.done)return;
  if(!document.body.classList.contains('lobby')===false)return;
  var ch=CHAPTERS[save.ch];if(!ch)return;
  var d=CAST[ch.cast],p=G.player.position;
  if(Math.hypot(p.x-d.x,p.z-d.z)<7.5)startCutscene(save.ch);
},600);

/* ---------- lobby: Story Mode + Normal Mode ---------- */
function setStoryVisible(on){
  props.visible=on;
  Object.keys(castObjs).forEach(function(k){castObjs[k].grp.visible=on;});
  /* model der se load ho to bhi dikhe */
  var iv=setInterval(function(){
    Object.keys(castObjs).forEach(function(k){castObjs[k].grp.visible=(mode==='story');});
    if(Object.keys(castObjs).length>=7)clearInterval(iv);
  },800);
  setTimeout(function(){clearInterval(iv);},20000);
}
function beginStory(){
  mode='story';try{localStorage.setItem('wvMode','story');}catch(e){}
  setStoryVisible(true);startMusic();updateObjective();
  /* chapter jagah ke paas se shuru (pehla chapter cabin hi hai) */
  if(!save.done&&save.ch===0){
    G.player.position.set(0,G.standH(0,20,999)+0.05,20);
  }
}
function beginNormal(){
  mode='normal';try{localStorage.setItem('wvMode','normal');}catch(e){}
  setStoryVisible(false);stopMusic();updateObjective();
  if(G.clearWaypoint)G.clearWaypoint(false);
}
var _lc=document.querySelector('#charCards .charCard img');if(_lc)_lc.src='assets/story/main-ladka.jpg';
var lobbyBtns=document.getElementById('lobbyBtns');
var playBtn=document.getElementById('lobbyPlay');
if(lobbyBtns&&playBtn){
  playBtn.textContent='▶ NORMAL MODE';
  var sb=document.createElement('button');sb.id='wvStoryBtn';
  sb.textContent='📔 STORY MODE'+(save.ch>0&&!save.done?' (Chapter '+(save.ch+1)+')':'');
  lobbyBtns.insertBefore(sb,playBtn);
  sb.addEventListener('click',function(){
    mode='story';try{localStorage.setItem('wvMode','story');}catch(e){}
    startMusic();
    playBtn.click();
    var iv=setInterval(function(){
      if(!document.body.classList.contains('lobby')&&
         !document.getElementById('continueBox').classList.contains('show')){
        clearInterval(iv);beginStory();
      }
    },500);
    setTimeout(function(){clearInterval(iv);},30000);
  });
  playBtn.addEventListener('click',function(){
    if(mode!=='story')beginNormal();
  });
}
if(mode==='story')setStoryVisible(true);

window.__story={mode:function(){return mode;},chapter:function(){return save.ch;},
  memories:function(){return save.mem.slice();},done:function(){return save.done;},
  chapters:CHAPTERS.length,castLoaded:function(){return Object.keys(castObjs);},
  cutOn:function(){return cutOn;},music:function(){return musicOn;},
  startChapter:function(i){mode='story';setStoryVisible(true);startCutscene(i);},
  next:function(){document.getElementById('wvNext').click();},
  reset:function(){save={ch:0,mem:[],done:false};persist();updateObjective();}};
console.log('[STORY] Aakhri Mausam taiyaar — '+CHAPTERS.length+' chapter');
}
})();
