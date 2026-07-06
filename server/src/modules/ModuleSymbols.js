const BG=[{name:'тёмно-серый',hex:0x333333},{name:'бордовый',hex:0x4A1A1A},{name:'тёмно-синий',hex:0x1A1A4A},{name:'тёмно-зелёный',hex:0x1A4A1A}];
const COLS=['левый','второй','третий','правый'];
const NAMES=['circle','cross','star','diamond','triangle','square','hexagon','crescent','arrow_up','arrow_down','infinity','anchor','bolt','heart','moon','key'];
const VIS={circle:'○',cross:'✕',star:'★',diamond:'◇',triangle:'△',square:'□',hexagon:'⬡',crescent:'☽',arrow_up:'↑',arrow_down:'↓',infinity:'∞',anchor:'⚓',bolt:'⚡',heart:'♥',moon:'☾',key:'⚷'};
const LB={circle:'круг',cross:'крест',star:'звезда',diamond:'ромб',triangle:'треугольник',square:'квадрат',hexagon:'шестиугольник',crescent:'полумесяц',arrow_up:'стрелка вверх',arrow_down:'стрелка вниз',infinity:'бесконечность',anchor:'якорь',bolt:'молния',heart:'сердце',moon:'луна',key:'ключ'};
const SOL={};
for(let b=0;b<4;b++)for(let c=0;c<4;c++){const k=b+'_'+c,ind=[],used=new Set();let s=b*4+c;while(ind.length<4){const idx=(s*7+13+ind.length*31)%16;if(!used.has(idx)){used.add(idx);ind.push(idx);}s=(s*3+1)%97;}SOL[k]=ind;}
class ModuleSymbols{
  constructor(){this.type='symbols';this.bgIdx=~~(Math.random()*4);this.colIdx=~~(Math.random()*4);this.bgColor=BG[this.bgIdx];this.columnName=COLS[this.colIdx];this.grid=[...NAMES].sort(()=>Math.random()-.5);this.correct=SOL[this.bgIdx+'_'+this.colIdx];this.pressed=[];this.step=0;this.isResolved=false;this.isFailed=false;}
  getState(){return{type:this.type,bgColor:this.bgColor,columnIndex:this.colIdx,grid:this.grid.map((s,i)=>({symbol:s,visual:VIS[s],index:i,isPressed:this.pressed.includes(i)})),isResolved:this.isResolved,isFailed:this.isFailed};}
  getInstructions(){return'Фон: '+this.bgColor.name+'. Колонка: '+this.columnName+'. Нажми: '+this.correct.map(i=>LB[this.grid[i]]).join(', ');}
  pressSymbol(i){
    if(this.isResolved||this.isFailed)return{success:false};
    if(this.pressed.includes(i))return{success:false};
    if(i===this.correct[this.step]){this.pressed.push(i);this.step++;if(this.step===4){this.isResolved=true;return{success:true,resolved:true};}return{success:true,resolved:false};}
    else{this.isFailed=true;return{success:false,failed:true};}
  }
}
module.exports={ModuleSymbols};
