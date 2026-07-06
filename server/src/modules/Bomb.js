const{ModuleWires}=require('./ModuleWires');
const{ModuleArrows}=require('./ModuleArrows');
const{ModuleMath}=require('./ModuleMath');
const{ModuleButtons}=require('./ModuleButtons');
const{ModuleSymbols}=require('./ModuleSymbols');
class Bomb{
  constructor(){
    this.modules=[new ModuleWires(),new ModuleArrows(),new ModuleMath(),new ModuleButtons(),new ModuleSymbols()];
    for(let i=this.modules.length-1;i>0;i--){const j=~~(Math.random()*(i+1));[this.modules[i],this.modules[j]]=[this.modules[j],this.modules[i]];}
    this.timeRemaining=300;this.isDefused=false;this.isExploded=false;this.isActive=false;this.strikes=0;this.maxStrikes=3;
    this.bombId='B'+Math.random().toString(36).substring(2,7).toUpperCase();
  }
  getState(){return{bombId:this.bombId,timeRemaining:this.timeRemaining,isDefused:this.isDefused,isExploded:this.isExploded,isActive:this.isActive,strikes:this.strikes,maxStrikes:this.maxStrikes,modules:this.modules.map(m=>m.getState()),resolvedCount:this.modules.filter(m=>m.isResolved).length,failedCount:this.modules.filter(m=>m.isFailed).length,totalModules:5};}
  getInstructions(){return this.modules.map((m,i)=>({moduleIndex:i,type:m.type,instructions:m.getInstructions()}));}
  activate(){this.isActive=true;}
  tick(){
    if(!this.isActive||this.isExploded||this.isDefused)return;
    this.timeRemaining--;if(this.timeRemaining<=0){this.isExploded=true;this.isActive=false;return;}
    if(this.modules.every(m=>m.isResolved)){this.isDefused=true;this.isActive=false;}
    if(this.modules.some(m=>m.isFailed)){this.isExploded=true;this.isActive=false;}
  }
  handleAction(mi,act,data){
    const m=this.modules[mi];if(!m)return{success:false};
    let r;
    switch(m.type){
      case'wires':r=m.cutWire(data.wireIndex);break;
      case'arrows':r=m.pressArrow(data.direction);break;
      case'math':r=m.submitAnswer(data.answer);break;
      case'buttons':r=m.pressButton(data.buttonIndex);break;
      case'symbols':r=m.pressSymbol(data.gridIndex);break;
      default:return{success:false};
    }
    if(r.failed){this.strikes++;if(this.strikes>=this.maxStrikes){this.isExploded=true;this.isActive=false;}}
    if(this.modules.every(m=>m.isResolved)){this.isDefused=true;this.isActive=false;}
    return r;
  }
}
module.exports={Bomb};
