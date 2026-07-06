function genProb(){
  const t=~~(Math.random()*4);
  let p,a;
  if(t===0){const x=~~(Math.random()*15)+2,aa=~~(Math.random()*8)+2,b=~~(Math.random()*20)+1;a=x;p=aa+'x + '+b+' = '+(aa*x+b)+', x = ?';}
  else if(t===1){const aa=~~(Math.random()*20)+5,b=~~(Math.random()*15)+3,c=~~(Math.random()*8)+2,d=~~(Math.random()*30)+1;a=(aa+b)*c-d;p='('+aa+' + '+b+') x '+c+' - '+d+' = ?';}
  else if(t===2){const aa=~~(Math.random()*12)+2,b=~~(Math.random()*10)+1,c=~~(Math.random()*8)+2,d=~~(Math.random()*20)+1;a=aa*aa-b*c+d;p=aa+'^2 - '+b+' x '+c+' + '+d+' = ?';}
  else{const aa=~~(Math.random()*12)+3,b=~~(Math.random()*10)+2,c=~~(Math.random()*12)+5,d=~~(Math.random()*8)+1;a=(aa+b)*(c-d);p='('+aa+' + '+b+') x ('+c+' - '+d+') = ?';}
  return{p,a};
}
class ModuleMath{
  constructor(){this.type='math';const{p,a}=genProb();this.problem=p;this.answer=a;this.attemptsLeft=3;this.isResolved=false;this.isFailed=false;}
  getState(){return{type:this.type,problem:this.problem,attemptsLeft:this.attemptsLeft,isResolved:this.isResolved,isFailed:this.isFailed};}
  getInstructions(){return'Задача: '+this.problem;}
  submitAnswer(v){
    if(this.isResolved||this.isFailed)return{success:false};
    if(v===this.answer){this.isResolved=true;return{success:true,resolved:true};}
    else{this.attemptsLeft--;if(this.attemptsLeft<=0){this.isFailed=true;return{success:false,failed:true};}return{success:false,resolved:false};}
  }
}
module.exports={ModuleMath};
