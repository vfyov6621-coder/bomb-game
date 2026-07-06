const SCHEMES = [
  { id:0, bulbColor:0xFF0000, wires:['red','blue','yellow','white'], correctCut:[1,3], instructions:'Лампочка красная. Разрежь синий провод, затем белый.' },
  { id:1, bulbColor:0x00FF00, wires:['red','yellow','blue','white'], correctCut:[0,2], instructions:'Лампочка зелёная. Разрежь красный провод, затем синий.' },
  { id:2, bulbColor:0x0000FF, wires:['white','red','yellow','blue'], correctCut:[3,1], instructions:'Лампочка синяя. Разрежь последний синий провод, затем красный.' },
  { id:3, bulbColor:0xFFFF00, wires:['blue','white','red','yellow'], correctCut:[2,0], instructions:'Лампочка жёлтая. Разрежь красный провод, затем синий.' }
];
class ModuleWires {
  constructor() {
    this.type='wires'; this.scheme=SCHEMES[Math.floor(Math.random()*4)];
    this.cutWires=[]; this.cutOrder=[]; this.isResolved=false; this.isFailed=false;
  }
  getState(){return {type:this.type,bulbColor:this.scheme.bulbColor,wires:this.scheme.wires.map((w,i)=>({color:w,isCut:this.cutWires.includes(i),index:i})),isResolved:this.isResolved,isFailed:this.isFailed};}
  getInstructions(){return this.scheme.instructions;}
  cutWire(wi){
    if(this.isResolved||this.isFailed)return{success:false};
    if(this.cutWires.includes(wi))return{success:false};
    const next=this.cutOrder.length;
    if(this.scheme.correctCut[next]===wi){
      this.cutWires.push(wi);this.cutOrder.push(wi);
      if(this.cutOrder.length===2){this.isResolved=true;return{success:true,resolved:true};}
      return{success:true,resolved:false};
    }else{this.isFailed=true;return{success:false,failed:true};}
  }
}
module.exports={ModuleWires};
