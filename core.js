import {THREE_URL,DEFAULT_SETTINGS,GAME_VERSION} from "./assets.js";
import {Player} from "./player.js";
import {buildWorld} from "./world.js";
import {loadSave,saveGame,loadSettings,exportSave,importSave} from "./save.js";
import {openSettings} from "./settings.js";
import {normalizeProfile,advanceTime} from "../الجزء الثاني/systems.js";
import {openGamePanel} from "../الجزء الثاني/integration.js";
import {addAmbientActors,addTraffic,createSound} from "../الجزء الثاني/ambient.js";

const $=id=>document.getElementById(id),loading=$("loading");
let state=normalizeProfile(loadSave()||{});state.settings=loadSettings(DEFAULT_SETTINGS);
let THREE,renderer,scene,camera,player,pedestrians,traffic,sound;
const keys={forward:false,back:false,left:false,right:false};
function setPanel(title,html){$("panelTitle").textContent=title;$("panelContent").innerHTML=html;$("overlay").classList.add("open")}
function changed(){state.player={x:player?.group.position.x??state.player.x,z:player?.group.position.z??state.player.z};saveGame(state);refreshHud()}
function refreshHud(){ $("money").textContent=state.money.toLocaleString("ar-EG")+" ج.م";$("clock").textContent=String(state.hour).padStart(2,"0")+":"+String(state.minute).padStart(2,"0");$("status").textContent=`طاقة ${Math.round(state.energy)}% · جوع ${Math.round(state.hunger)}%`; }
function refreshSettings(){
 if(renderer){renderer.shadowMap.enabled=!!state.settings.shadows;const ratio=state.settings.graphics==="low"?1:state.settings.graphics==="high"?1.5:1.2;renderer.setPixelRatio(Math.min(devicePixelRatio||1,ratio));}
 sound?.update();saveGame(state);
}
function showMenu(){setPanel("القائمة",`<div class="menu-grid">
<button class="menu-card" id="settingsOpen"><b>⚙ الإعدادات</b><small>الجرافيك والصوت</small></button>
<button class="menu-card" id="saveNow"><b>💾 حفظ اللعبة</b><small>حفظ التقدم الحالي</small></button>
<button class="menu-card" id="exportNow"><b>⇧ تصدير نسخة</b><small>نسخة احتياطية JSON</small></button>
<button class="menu-card" id="talkShop"><b>💬 تحدث مع شخص</b><small>عم محمود</small></button>
<button class="menu-card" id="eventsOpen"><b>🎉 أحداث المدينة</b><small>مكافآت يومية</small></button>
<button class="menu-card" id="policeOpen"><b>🚦 المرور</b><small>المخالفات والتسوية</small></button>
<button class="menu-card" id="importSave"><b>⇩ استيراد حفظ</b><small>استعادة نسخة JSON</small></button></div><input id="saveFile" type="file" accept="application/json" hidden><p class="muted">NOVA LIFE v${GAME_VERSION} · حفظ محلي على هذا المتصفح.</p>`);
 $("settingsOpen").onclick=()=>openSettings(state,refreshSettings);
 $("saveNow").onclick=()=>{changed();$("saveNow").innerHTML="<b>✓ تم الحفظ</b><small>على هذا الجهاز</small>";};
 $("exportNow").onclick=()=>{changed();exportSave(state)};
 $("talkShop").onclick=()=>openGamePanel("talk",state,changed);
 $("eventsOpen").onclick=()=>openGamePanel("events",state,changed);
 $("policeOpen").onclick=()=>openGamePanel("police",state,changed);
 $("importSave").onclick=()=>$("saveFile").click();
 $("saveFile").onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!importSave(data))throw Error("invalid");location.reload()}catch{alert("ملف الحفظ غير صالح أو غير متوافق.");}finally{e.target.value=""}};
}
function bindControls(){
 $("menuBtn").onclick=showMenu;$("closePanel").onclick=()=>$("overlay").classList.remove("open");
 $("overlay").addEventListener("click",e=>{if(e.target.id==="overlay")e.currentTarget.classList.remove("open")});
 document.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>openGamePanel(b.dataset.panel,state,changed));
 document.querySelectorAll("[data-move]").forEach(b=>{const k=b.dataset.move;const on=e=>{e.preventDefault();keys[k]=true};const off=e=>{e.preventDefault();keys[k]=false};b.addEventListener("pointerdown",on);["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,off));});
 const map={KeyW:"forward",ArrowUp:"forward",KeyS:"back",ArrowDown:"back",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right"};
 addEventListener("keydown",e=>{if(map[e.code]&&!e.repeat){keys[map[e.code]]=true;e.preventDefault();if(sound)sound.beep(440,.025)}});
 addEventListener("keyup",e=>{if(map[e.code])keys[map[e.code]]=false});addEventListener("blur",()=>Object.keys(keys).forEach(k=>keys[k]=false));
}
async function boot(){
 try{
  THREE=await import(THREE_URL);
  const canvas=$("game");renderer=new THREE.WebGLRenderer({canvas,antialias:state.settings.graphics!=="low",alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,state.settings.graphics==="low"?1:1.2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=!!state.settings.shadows;
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,180);camera.position.set(0,6,11);
  buildWorld(THREE,scene);pedestrians=addAmbientActors(THREE,scene);traffic=addTraffic(THREE,scene);player=new Player(THREE,scene);
  player.group.position.set(Number(state.player.x)||0,0,Number(state.player.z)||4);
  sound=createSound(state.settings);bindControls();refreshHud();
  let last=performance.now(),saveClock=0,gameClock=0,frameCount=0,fpsClock=0;
  const fps=$("fps");
  function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;gameClock+=dt;saveClock+=dt;fpsClock+=dt;frameCount++;
   player.update(dt,keys);pedestrians.update(dt);traffic.update(dt);
   const p=player.group.position;camera.position.lerp(new THREE.Vector3(p.x,6.1,p.z+10.5),.08);camera.lookAt(p.x,2.8,p.z+2.6);
   if(gameClock>=30){advanceTime(state,1);gameClock=0;refreshHud();}
   if(saveClock>=20){changed();saveClock=0;}
   if(fpsClock>=1){fps.textContent=`${frameCount} FPS`;fps.style.display=state.settings.showFps?"block":"none";frameCount=0;fpsClock=0;}
   renderer.render(scene,camera);
  }
  requestAnimationFrame(animate);
  addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
  refreshSettings();refreshHud();loading.classList.add("done");setTimeout(()=>loading.remove(),450);
 }catch(err){console.error(err);loading.innerHTML='<b>NOVA LIFE</b><span>تعذر تحميل محرك الرسومات. تأكد من الإنترنت وحدّث الصفحة.</span><button id="retry" class="action">إعادة المحاولة</button>'; $("retry").onclick=()=>location.reload();}
}
boot();
