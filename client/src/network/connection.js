const CONFIG = {
  serverUrl: (location.hostname==='localhost'||location.hostname==='127.0.0.1')
    ? 'ws://localhost:2567' : 'wss://bomb-defusal-server.onrender.com'
};
const GS = { room:null, sessionId:null, role:null, isReady:false, bombState:null, instructions:null };
const D = {
  roleSel: document.getElementById('role-selection'),
  waitRm: document.getElementById('waiting-room'),
  statBar: document.getElementById('status-bar'),
  instrPnl: document.getElementById('instructions-panel'),
  expChat: document.getElementById('expert-chat'),
  gameOv: document.getElementById('game-over'),
  rdyBtn: document.getElementById('ready-btn'),
  timer: document.getElementById('timer'),
  strikes: document.getElementById('strikes'),
  bombId: document.getElementById('bomb-id'),
  instrCtx: document.getElementById('instructions-content'),
  chatInp: document.getElementById('chat-input'),
  roomCd: document.getElementById('room-code'),
  resTtl: document.getElementById('result-title'),
  resMsg: document.getElementById('result-message')
};
async function connect(){
  try{
    const c=new Colyseus.Client(CONFIG.serverUrl);
    GS.room=await c.joinOrCreate('bomb_room');
    GS.sessionId=GS.room.sessionId;
    D.roomCd.textContent=GS.room.id;
    setup(); D.roleSel.classList.add('active');
  }catch(e){alert('Не удалось подключиться: '+e.message);}
}
function setup(){
  const r=GS.room;
  r.onMessage('role_assigned',d=>{GS.role=d.role;D.roleSel.classList.remove('active');D.waitRm.classList.add('active');});
  r.onMessage('error',d=>alert(d.message));
  r.onMessage('game_start',d=>{
    D.waitRm.classList.remove('active');D.statBar.classList.add('active');D.bombId.textContent=d.bombId;
    if(GS.role==='expert'){D.instrPnl.classList.add('active');D.expChat.classList.add('active');}
    beep('start');
  });
  r.onMessage('bomb_state',d=>{GS.bombState=d;if(window.bombScene)window.bombScene.updateBomb(d);});
  r.onMessage('instructions',d=>{GS.instructions=d;D.instrCtx.innerHTML=d.map((x,i)=>'<div class="instruction-item"><div class="module-type">'+({wires:'Провода',arrows:'Стрелки',math:'Математика',buttons:'Кнопки',symbols:'Символы'}[x.type]||x.type)+' (Модуль '+(i+1)+')</div><div class="module-text">'+x.instructions+'</div></div>').join('');});
  r.onMessage('time_update',d=>{const m=Math.floor(d.timeRemaining/60),s=d.timeRemaining%60;D.timer.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');D.timer.className='timer'+(s<=30?' danger':s<=60?' warning':'');});
  r.onMessage('bomb_status',d=>{D.strikes.textContent='Ошибки: '+d.strikes+'/'+d.maxStrikes;if(d.strikes>0)beep('strike');if(d.result&&d.result.message){const el=document.createElement('div');el.style.cssText='color:#ffaa00;margin-top:5px;font-size:13px;';el.textContent='> '+d.result.message;D.instrCtx.appendChild(el);}});
  r.onMessage('game_over',d=>{D.statBar.classList.remove('active');D.instrPnl.classList.remove('active');D.expChat.classList.remove('active');D.gameOv.classList.add('active');if(d.result==='defused'){D.gameOv.className='active win';D.resTtl.textContent='ПОБЕДА!';beep('win');}else{D.gameOv.className='active lose';D.resTtl.textContent='ВЗРЫВ!';beep('lose');}D.resMsg.textContent=d.message;});
}
function selectRole(r){if(GS.room)GS.room.send('join_role',{role:r});}
function toggleReady(){GS.isReady=!GS.isReady;D.rdyBtn.textContent=GS.isReady?'ГОТОВ!':'Готов';D.rdyBtn.classList.toggle('ready',GS.isReady);if(GS.room)GS.room.send('ready');}
function sendDefuserAction(mi,act,data){if(GS.room&&GS.role==='defuser')GS.room.send('defuser_action',{moduleIndex:mi,action:act,data});}
function sendChat(){const t=D.chatInp.value.trim();if(t){console.log('Expert:',t);D.chatInp.value='';}}
let actx=null;
function beep(t){
  try{if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.connect(g);g.connect(actx.destination);const n=actx.currentTime;if(t==='start'){o.frequency.value=880;g.gain.value=0.3;o.start(n);o.stop(n+0.3);}else if(t==='win'){o.frequency.value=523;g.gain.value=0.3;o.start(n);o.stop(n+1);}else if(t==='lose'){o.frequency.value=150;g.gain.value=0.5;o.start(n);o.stop(n+0.8);}else if(t==='strike'){o.frequency.value=200;g.gain.value=0.4;o.start(n);o.stop(n+0.15);}}catch(e){}
}
document.addEventListener('DOMContentLoaded',connect);
