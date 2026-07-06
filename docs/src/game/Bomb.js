// ===================== МОДУЛЬ 1: ПРОВОДА =====================
const WIRE_SCHEMES = [
  { id:0, bulbColor:0xFF0000, bulbName:'красная', wires:['red','blue','yellow','white'], correct:[1,3], desc:'синий → белый' },
  { id:1, bulbColor:0x00FF00, bulbName:'зелёная', wires:['red','yellow','blue','white'], correct:[0,2], desc:'красный → синий' },
  { id:2, bulbColor:0x0000FF, bulbName:'синяя', wires:['white','red','yellow','blue'], correct:[3,1], desc:'синий(4) → красный' },
  { id:3, bulbColor:0xFFFF00, bulbName:'жёлтая', wires:['blue','white','red','yellow'], correct:[2,0], desc:'красный → синий' }
];
class ModuleWires {
  constructor(){
    this.type='wires';this.s=WIRE_SCHEMES[~~(Math.random()*4)];
    this.cut=[];this.order=[];this.done=false;this.failed=false;
  }
  state(){return{type:this.type,bulbColor:this.s.bulbColor,wires:this.s.wires.map((c,i)=>({color:c,cut:this.cut.includes(i),idx:i})),done:this.done,failed:this.failed};}
  instr(){const n={red:'красный',blue:'синий',yellow:'жёлтый',white:'белый'};return'Лампочка '+this.s.bulbName+'. Разрежь: '+this.s.correct.map(i=>n[this.s.wires[i]]).join(' → ');}
  act(wi){
    if(this.done||this.failed)return{ok:false,msg:'Уже решено'};
    if(this.cut.includes(wi))return{ok:false,msg:'Уже перерезан'};
    if(this.s.correct[this.order.length]===wi){
      this.cut.push(wi);this.order.push(wi);
      if(this.order.length===2){this.done=true;return{ok:true,resolved:true,msg:'Провода обезврежены!'};}
      return{ok:true,resolved:false,msg:'Первый провод верно!'};
    }else{this.failed=true;return{ok:false,failed:true,msg:'Неверный провод!'};}
  }
}

// ===================== МОДУЛЬ 2: СТРЕЛКИ =====================
const ARROW_COLORS=[0xFF0000,0x00FF00,0x0000FF,0xFFFF00];
const ARROW_NAMES=['красная','зелёная','синяя','жёлтая'];
const DIRS=['up','down','left','right'];
const DIR_RU={up:'вверх',down:'вниз',left:'влево',right:'вправо'};
const DIR_SYM={up:'↑',down:'↓',left:'←',right:'→'};
class ModuleArrows {
  constructor(){
    this.type='arrows';this.bi=~~(Math.random()*4);this.ei=~~(Math.random()*4);
    this.bulbColor=ARROW_COLORS[this.bi];this.engraving=DIRS[this.ei];
    this.solution=[];for(let i=0;i<5;i++)this.solution.push(DIRS[(this.bi+this.ei+i*3)%4]);
    this.entered=[];this.step=0;this.done=false;this.failed=false;
  }
  state(){return{type:this.type,bulbColor:this.bulbColor,engraving:this.engraving,engravingSym:DIR_SYM[this.engraving],enteredCount:this.entered.length,done:this.done,failed:this.failed};}
  instr(){return'Лампочка '+ARROW_NAMES[this.bi]+'. Гравировка: '+DIR_RU[this.engraving]+'. Жми: '+this.solution.map(d=>DIR_RU[d]).join(', ');}
  act(d){
    if(this.done||this.failed)return{ok:false,msg:'Уже решено'};
    if(d===this.solution[this.step]){this.entered.push(d);this.step++;if(this.step===5){this.done=true;return{ok:true,resolved:true,msg:'Стрелки введены!'};}return{ok:true,resolved:false,msg:'Верно!'};}
    else{this.failed=true;return{ok:false,failed:true,msg:'Неверная стрелка!'};}
  }
}

// ===================== МОДУЛЬ 3: МАТЕМАТИКА =====================
function genMath(){
  const t=~~(Math.random()*4);
  let p,a;
  if(t===0){const x=~~(Math.random()*15)+2,aa=~~(Math.random()*8)+2,b=~~(Math.random()*20)+1;a=x;p=aa+'x + '+b+' = '+(aa*x+b)+', x = ?';}
  else if(t===1){const aa=~~(Math.random()*20)+5,b=~~(Math.random()*15)+3,c=~~(Math.random()*8)+2,d=~~(Math.random()*30)+1;a=(aa+b)*c-d;p='('+aa+' + '+b+') × '+c+' - '+d+' = ?';}
  else if(t===2){const aa=~~(Math.random()*12)+2,b=~~(Math.random()*10)+1,c=~~(Math.random()*8)+2,d=~~(Math.random()*20)+1;a=aa*aa-b*c+d;p=aa+'² - '+b+' × '+c+' + '+d+' = ?';}
  else{const aa=~~(Math.random()*12)+3,b=~~(Math.random()*10)+2,c=~~(Math.random()*12)+5,d=~~(Math.random()*8)+1;a=(aa+b)*(c-d);p='('+aa+' + '+b+') × ('+c+' - '+d+') = ?';}
  return{p,a};
}
class ModuleMath {
  constructor(){
    this.type='math';const{p,a}=genMath();this.problem=p;this.answer=a;
    this.attempts=3;this.done=false;this.failed=false;
  }
  state(){return{type:this.type,problem:this.problem,attempts:this.attempts,done:this.done,failed:this.failed};}
  instr(){return'Задача: '+this.problem;}
  act(v){
    if(this.done||this.failed)return{ok:false,msg:'Уже решено'};
    if(v===this.answer){this.done=true;return{ok:true,resolved:true,msg:'Ответ верный!'};}
    else{this.attempts--;if(this.attempts<=0){this.failed=true;return{ok:false,failed:true,msg:'Кончились попытки!'};}return{ok:false,resolved:false,msg:'Неверно! Осталось попыток: '+this.attempts};}
  }
}

// ===================== МОДУЛЬ 4: КНОПКИ =====================
const BTN_LAYOUTS=[
  {btns:['red','blue','green','yellow','white','orange'],bulbs:[1,3],seq:[0,2,1,3]},
  {btns:['green','red','yellow','blue','orange','white'],bulbs:[2,5],seq:[2,4,0,1]},
  {btns:['yellow','blue','red','white','green','orange'],bulbs:[0,4],seq:[1,3,5,0]},
  {btns:['white','orange','blue','red','yellow','green'],bulbs:[0,3],seq:[2,0,4,3]}
];
const CLR_RU={red:'красная',blue:'синяя',green:'зелёная',yellow:'жёлтая',white:'белая',orange:'оранжевая'};
const CLR_HEX={red:0xff4444,blue:0x4488ff,green:0x44ff44,yellow:0xffff44,white:0xcccccc,orange:0xff8844};
class ModuleButtons {
  constructor(){
    this.type='buttons';this.l=BTN_LAYOUTS[~~(Math.random()*4)];
    this.pressed=[];this.step=0;this.done=false;this.failed=false;
  }
  state(){return{type:this.type,buttons:this.l.btns.map((c,i)=>({color:c,hex:CLR_HEX[c],idx:i,lit:this.l.bulbs.includes(i),pressed:this.pressed.includes(i)})),done:this.done,failed:this.failed};}
  instr(){return'Горят под кнопками: '+this.l.bulbs.map(i=>i+1).join(', ')+'. Жми: '+this.l.seq.map(i=>CLR_RU[this.l.btns[i]]).join(', ');}
  act(i){
    if(this.done||this.failed)return{ok:false,msg:'Уже решено'};
    if(this.pressed.includes(i))return{ok:false,msg:'Уже нажата'};
    if(i===this.l.seq[this.step]){this.pressed.push(i);this.step++;if(this.step===4){this.done=true;return{ok:true,resolved:true,msg:'Все кнопки нажаты!'};}return{ok:true,resolved:false,msg:'Верно!'};}
    else{this.failed=true;return{ok:false,failed:true,msg:'Неверная кнопка!'};}
  }
}

// ===================== МОДУЛЬ 5: СИМВОЛЫ =====================
const SYM_NAMES=['circle','cross','star','diamond','triangle','square','hexagon','crescent','arrow_up','arrow_down','infinity','anchor','bolt','heart','moon','key'];
const SYM_VIS={circle:'○',cross:'✕',star:'★',diamond:'◇',triangle:'△',square:'□',hexagon:'⬡',crescent:'☽',arrow_up:'↑',arrow_down:'↓',infinity:'∞',anchor:'⚓',bolt:'⚡',heart:'♥',moon:'☾',key:'⚷'};
const SYM_RU={circle:'круг',cross:'крест',star:'звезда',diamond:'ромб',triangle:'треугольник',square:'квадрат',hexagon:'шестиугольник',crescent:'полумесяц',arrow_up:'стрелка вверх',arrow_down:'стрелка вниз',infinity:'бесконечность',anchor:'якорь',bolt:'молния',heart:'сердце',moon:'луна',key:'ключ'};
const BG_COLORS=[{name:'тёмно-серый',hex:0x333333},{name:'бордовый',hex:0x4A1A1A},{name:'тёмно-синий',hex:0x1A1A4A},{name:'тёмно-зелёный',hex:0x1A4A1A}];
const COL_NAMES=['левый','второй','третий','правый'];
function genSymSol(bg,col){const ind=[];const used=new Set();let s=bg*4+col;while(ind.length<4){const idx=(s*7+13+ind.length*31)%16;if(!used.has(idx)){used.add(idx);ind.push(idx);}s=(s*3+1)%97;}return ind;}
class ModuleSymbols {
  constructor(){
    this.type='symbols';this.bgi=~~(Math.random()*4);this.col=~~(Math.random()*4);
    this.bg=BG_COLORS[this.bgi];this.colName=COL_NAMES[this.col];
    this.grid=[...SYM_NAMES].sort(()=>Math.random()-.5);
    this.correct=genSymSol(this.bgi,this.col);
    this.pressed=[];this.step=0;this.done=false;this.failed=false;
  }
  state(){return{type:this.type,bgColor:this.bg,columnName:this.colName,grid:this.grid.map((s,i)=>({symbol:s,vis:SYM_VIS[s],idx:i,pressed:this.pressed.includes(i)})),done:this.done,failed:this.failed};}
  instr(){return'Фон: '+this.bg.name+'. Колонка: '+this.colName+'. Жми: '+this.correct.map(i=>SYM_RU[this.grid[i]]).join(', ');}
  act(i){
    if(this.done||this.failed)return{ok:false,msg:'Уже решено'};
    if(this.pressed.includes(i))return{ok:false,msg:'Уже нажат'};
    if(i===this.correct[this.step]){this.pressed.push(i);this.step++;if(this.step===4){this.done=true;return{ok:true,resolved:true,msg:'Все символы верны!'};}return{ok:true,resolved:false,msg:'Верно!'};}
    else{this.failed=true;return{ok:false,failed:true,msg:'Неверный символ!'};}
  }
}

// ===================== БОМБА =====================
window.Bomb = class Bomb {
  constructor(){
    this.modules=[new ModuleWires(),new ModuleArrows(),new ModuleMath(),new ModuleButtons(),new ModuleSymbols()];
    for(let i=this.modules.length-1;i>0;i--){const j=~~(Math.random()*(i+1));[this.modules[i],this.modules[j]]=[this.modules[j],this.modules[i]];}
    this.timeLimit=300;this.timeLeft=this.timeLimit;this.strikes=0;this.maxStrikes=3;
    this.done=false;this.exploded=false;this.active=false;this.interval=null;
    this.id='B'+Math.random().toString(36).substring(2,7).toUpperCase();
    this.onUpdate=null;this.onEnd=null;
  }

  getState(){
    return{
      id:this.id,timeLeft:this.timeLeft,strikes:this.strikes,maxStrikes:this.maxStrikes,
      done:this.done,exploded:this.exploded,active:this.active,
      modules:this.modules.map(m=>m.state()),
      resolved:this.modules.filter(m=>m.done).length,
      total:5
    };
  }

  getInstructions(){
    return this.modules.map((m,i)=>({idx:i,type:m.type,instr:m.instr(),done:m.done,failed:m.failed}));
  }

  start(){
    this.active=true;
    if(this.interval)clearInterval(this.interval);
    this.interval=setInterval(()=>{
      if(!this.active||this.done||this.exploded){clearInterval(this.interval);return;}
      this.timeLeft--;
      if(this.timeLeft<=0){this.exploded=true;this.active=false;this.end('exploded','Время вышло! Бомба взорвалась!');}
      if(this.modules.every(m=>m.done)){this.done=true;this.active=false;this.end('defused','Бомба обезврежена! Победа!');}
      this.tick();
    },1000);
  }

  tick(){
    if(this.onUpdate)this.onUpdate(this.getState());
  }

  act(modIdx,action,data){
    const m=this.modules[modIdx];if(!m)return{ok:false};
    let r;
    switch(m.type){
      case'wires':r=m.act(data.wireIndex);break;
      case'arrows':r=m.act(data.direction);break;
      case'math':r=m.act(data.answer);break;
      case'buttons':r=m.act(data.buttonIndex);break;
      case'symbols':r=m.act(data.gridIndex);break;
    }
    if(r.failed){this.strikes++;if(this.strikes>=this.maxStrikes){this.exploded=true;this.active=false;this.end('exploded','Слишком много ошибок! Бомба взорвалась!');}}
    if(this.modules.every(m=>m.done)){this.done=true;this.active=false;this.end('defused','Бомба обезврежена! Победа!');}
    this.tick();
    return r;
  }

  end(result,msg){
    clearInterval(this.interval);
    if(this.onEnd)this.onEnd(result,msg,this.timeLeft,this.strikes);
  }
};
