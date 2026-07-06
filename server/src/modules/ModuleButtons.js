const LAYOUTS=[
  {id:0,btns:['red','blue','green','yellow','white','orange'],bulbs:[1,3]},
  {id:1,btns:['green','red','yellow','blue','orange','white'],bulbs:[2,5]},
  {id:2,btns:['yellow','blue','red','white','green','orange'],bulbs:[0,4]},
  {id:3,btns:['white','orange','blue','red','yellow','green'],bulbs:[0,3]}
];
const SEQS={0:[0,2,1,3],1:[2,4,0,1],2:[1,3,5,0],3:[2,0,4,3]};
const CN={'red':'красная','blue':'синяя','green':'зелёная','yellow':'жёлтая','white':'белая','orange':'оранжевая'};
class ModuleButtons{
  constructor(){this.type='buttons';this.layout=LAYOUTS[~~(Math.random()*4)];this.seq=SEQS[this.layout.id];this.pressed=[];this.step=0;this.isResolved=false;this.isFailed=false;}
  getState(){return{type:this.type,buttons:this.layout.btns.map((c,i)=>({color:c,index:i,isLit:this.layout.bulbs.includes(i),isPressed:this.pressed.includes(i)})),isResolved:this.isResolved,isFailed:this.isFailed};}
  getInstructions(){const sc=this.seq.map(i=>CN[this.layout.btns[i]]);return'Горят лампочки под кнопками: '+this.layout.bulbs.map(i=>i+1).join(' и ')+'. Нажимай: '+sc.join(', ');}
  pressButton(i){
    if(this.isResolved||this.isFailed)return{success:false};
    if(this.pressed.includes(i))return{success:false};
    if(i===this.seq[this.step]){this.pressed.push(i);this.step++;if(this.step===4){this.isResolved=true;return{success:true,resolved:true};}return{success:true,resolved:false};}
    else{this.isFailed=true;return{success:false,failed:true};}
  }
}
module.exports={ModuleButtons};
