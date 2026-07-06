const BULB_COLORS=[0xFF0000,0x00FF00,0x0000FF,0xFFFF00];
const ENGRAVINGS=['up','down','left','right'];
const DIR_LABELS={'up':'вверх','down':'вниз','left':'влево','right':'вправо'};
const ENG_LABELS={'up':'вверх','down':'вниз','left':'влево','right':'вправо'};
const SOL={};
for(let bi=0;bi<4;bi++)for(let ei=0;ei<4;ei++){const k=bi+'_'+ei,s=[];for(let i=0;i<5;i++)s.push(['up','down','left','right'][(bi+ei+i*3)%4]);SOL[k]=s;}
class ModuleArrows{
  constructor(){
    this.type='arrows';this.bulbIndex=~~(Math.random()*4);this.engravingIndex=~~(Math.random()*4);
    this.bulbColor=BULB_COLORS[this.bulbIndex];this.engraving=ENGRAVINGS[this.engravingIndex];
    this.solution=SOL[this.bulbIndex+'_'+this.engravingIndex];
    this.enteredSequence=[];this.currentStep=0;this.isResolved=false;this.isFailed=false;
  }
  getState(){return{type:this.type,bulbColor:this.bulbColor,engraving:this.engraving,engravingLabel:ENG_LABELS[this.engraving],enteredCount:this.enteredSequence.length,currentStep:this.currentStep,isResolved:this.isResolved,isFailed:this.isFailed};}
  getInstructions(){const n=['красная','зелёная','синяя','жёлтая'];return`Лампочка ${n[this.bulbIndex]}. Гравировка: ${ENG_LABELS[this.engraving]}. Комбинация: ${this.solution.map(d=>DIR_LABELS[d]).join(', ')}`;}
  pressArrow(d){
    if(this.isResolved||this.isFailed)return{success:false};
    if(d===this.solution[this.currentStep]){this.enteredSequence.push(d);this.currentStep++;if(this.currentStep===5){this.isResolved=true;return{success:true,resolved:true};}return{success:true,resolved:false};}
    else{this.isFailed=true;return{success:false,failed:true};}
  }
}
module.exports={ModuleArrows};
