class BombScene extends Phaser.Scene {
  constructor(){super({key:'BombScene'});this.modContainers=[];this.bomb=null;this.timerText=null;this.strikesText=null;this.progressText=null;}
  create(){
    this.cameras.main.setBackgroundColor('#0a0a0a');
    const g=this.add.graphics();
    g.fillStyle(0x1a1a2e,1);g.fillRoundedRect(-290,-250,580,500,20);
    g.lineStyle(3,0x444488,1);g.strokeRoundedRect(-290,-250,580,500,20);
    g.fillStyle(0x111122,1);g.fillRoundedRect(-270,-235,540,50,8);
    this.timerText=this.add.text(0,-210,'05:00',{fontSize:'28px',color:'#44ff44',fontFamily:'Courier New',fontStyle:'bold'}).setOrigin(0.5);
    this.add.text(-260,-225,'ID: ???',{fontSize:'10px',color:'#666688',fontFamily:'Courier New'});
    this.strikesText=this.add.text(200,-220,'ОШ 0/3',{fontSize:'11px',color:'#444488',fontFamily:'Courier New'});
    this.modContainers=[];
    for(let i=0;i<5;i++){
      const col=i%3,row=~~(i/3);
      const mc=this.add.container(-180+col*180,-155+row*170);
      this.modContainers.push(mc);
    }
  }
  updateBomb(st){
    if(!st)return;
    const m=~~(st.timeLeft/60),s=st.timeLeft%60;
    this.timerText.setText(String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'));
    this.timerText.setColor(s<=30?'#ff4444':s<=60?'#ffaa00':'#44ff44');
    this.strikesText.setText('ОШ '+st.strikes+'/'+st.maxStrikes);
    this.strikesText.setColor(st.strikes>0?'#ff4444':'#444488');
    if(st.modules)st.modules.forEach((m,i)=>{if(this.modContainers[i])this.drawMod(this.modContainers[i],m,i);});
  }
  drawMod(c,m,idx){
    c.removeAll(true);
    const bg=this.add.graphics();
    bg.fillStyle(m.done?0x1a3a1a:m.failed?0x3a1a1a:0x1a1a2e,0.9);
    bg.lineStyle(2,m.done?0x44ff44:m.failed?0xff4444:0x444488,0.8);
    bg.fillRoundedRect(-80,-65,160,130,8);bg.strokeRoundedRect(-80,-65,160,130,8);c.add(bg);
    c.add(this.add.text(-70,-58,'M'+(idx+1),{fontSize:'10px',color:'#666688',fontFamily:'Courier New'}));
    if(m.done){c.add(this.add.text(0,25,'ГОТОВО',{fontSize:'11px',color:'#44ff44',fontFamily:'Courier New'}).setOrigin(0.5));return;}
    if(m.failed){c.add(this.add.text(0,25,'ОШИБКА',{fontSize:'11px',color:'#ff4444',fontFamily:'Courier New'}).setOrigin(0.5));return;}
    if(m.type==='wires')this.wires(c,m,idx);
    else if(m.type==='arrows')this.arrows(c,m,idx);
    else if(m.type==='math')this.math(c,m,idx);
    else if(m.type==='buttons')this.buttons(c,m,idx);
    else if(m.type==='symbols')this.symbols(c,m,idx);
  }
  wires(c,m,idx){
    if(m.bulbColor){const b=this.add.graphics();b.fillStyle(m.bulbColor,1);b.fillCircle(55,-50,6);b.fillStyle(m.bulbColor,0.3);b.fillCircle(55,-50,12);c.add(b);}
    const wn={red:'Красный',blue:'Синий',yellow:'Жёлтый',white:'Белый'},wc={red:0xff4444,blue:0x4488ff,yellow:0xffff44,white:0xcccccc};
    if(m.wires)m.wires.forEach((w,i)=>{
      const y=-35+i*22,wg=this.add.graphics();wg.lineStyle(3,wc[w.color]||0x888888,w.cut?0.3:1);wg.lineBetween(-55,y,55,y);
      if(w.cut){wg.lineStyle(2,0xff4444,1);wg.lineBetween(-5,y-4,5,y+4);wg.lineBetween(-5,y+4,5,y-4);}c.add(wg);
      if(!w.cut){c.add(this.add.text(0,y-8,wn[w.color]||w.color,{fontSize:'8px',color:'#888',fontFamily:'Courier New'}).setOrigin(0.5));const hz=this.add.zone(0,y,150,18).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>bombAct(idx,'cutWire',{wireIndex:i}));c.add(hz);}
    });
  }
  arrows(c,m,idx){
    if(m.bulbColor){const b=this.add.graphics();b.fillStyle(m.bulbColor,1);b.fillCircle(55,-50,6);b.fillStyle(m.bulbColor,0.3);b.fillCircle(55,-50,12);c.add(b);}
    if(m.engravingSym)c.add(this.add.text(-60,-52,m.engravingSym,{fontSize:'14px',color:'#888'}));
    if(m.enteredCount!==undefined)c.add(this.add.text(0,-52,m.enteredCount+'/5',{fontSize:'10px',color:'#ffaa00',fontFamily:'Courier New'}).setOrigin(0.5));
    const btns=[{d:'up',x:0,y:-18,l:'↑'},{d:'left',x:-30,y:10,l:'←'},{d:'right',x:30,y:10,l:'→'},{d:'down',x:0,y:38,l:'↓'}];
    btns.forEach(b=>{
      const bg2=this.add.graphics();bg2.fillStyle(0x222244,1);bg2.fillRoundedRect(b.x-15,b.y-12,30,24,4);bg2.lineStyle(1,0x444488,0.7);bg2.strokeRoundedRect(b.x-15,b.y-12,30,24,4);c.add(bg2);
      c.add(this.add.text(b.x,b.y+1,b.l,{fontSize:'16px',color:'#aaaacc'}).setOrigin(0.5));
      const hz=this.add.zone(b.x,b.y,30,24).setInteractive({useHandCursor:true});
      hz.on('pointerdown',()=>bombAct(idx,'pressArrow',{direction:b.d}));
      hz.on('pointerover',()=>bg2.clear().fillStyle(0x333366,1).fillRoundedRect(b.x-15,b.y-12,30,24,4).lineStyle(1,0x6666aa,0.7).strokeRoundedRect(b.x-15,b.y-12,30,24,4));
      hz.on('pointerout',()=>bg2.clear().fillStyle(0x222244,1).fillRoundedRect(b.x-15,b.y-12,30,24,4).lineStyle(1,0x444488,0.7).strokeRoundedRect(b.x-15,b.y-12,30,24,4));
      c.add(hz);
    });
  }
  math(c,m,idx){
    if(m.problem)c.add(this.add.text(0,-28,m.problem,{fontSize:'12px',color:'#fff',fontFamily:'Courier New',fontStyle:'bold',align:'center',wordWrap:{width:140}}).setOrigin(0.5));
    if(m.attempts!==undefined)c.add(this.add.text(0,-6,'Поп: '+m.attempts,{fontSize:'9px',color:m.attempts<=1?'#ff4444':'#888',fontFamily:'Courier New'}).setOrigin(0.5));
    const keys=[['7','8','9'],['4','5','6'],['1','2','3'],['C','0','OK']];let inp='';
    keys.forEach((row,ri)=>row.forEach((k,ki)=>{
      const kx=-30+ki*30,ky=8+ri*22,kg=this.add.graphics();kg.fillStyle(0x222244,1);kg.fillRoundedRect(kx-10,ky-8,20,16,3);kg.lineStyle(1,0x444488,0.5);kg.strokeRoundedRect(kx-10,ky-8,20,16,3);c.add(kg);
      c.add(this.add.text(kx,ky,k,{fontSize:'10px',color:k==='OK'?'#44ff44':k==='C'?'#ff8844':'#aaaacc',fontFamily:'Courier New'}).setOrigin(0.5));
      const hz=this.add.zone(kx,ky,20,16).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>{if(k==='OK'){bombAct(idx,'submitAnswer',{answer:parseInt(inp)||0});inp='';}else if(k==='C')inp='';else inp+=k;});c.add(hz);
    }));
  }
  buttons(c,m,idx){
    if(m.buttons)m.buttons.forEach((b,i)=>{
      const col=i%3,row=~~(i/3),bx=-40+col*40,by=-35+row*38,bg=this.add.graphics();
      bg.fillStyle(b.pressed?0x333333:b.hex||0x888888,0.8);bg.fillRoundedRect(bx-12,by-12,24,24,5);bg.lineStyle(1,0xffffff,0.15);bg.strokeRoundedRect(bx-12,by-12,24,24,5);c.add(bg);
      if(b.lit){const led=this.add.graphics();led.fillStyle(0xffaa00,0.8);led.fillCircle(bx,by+18,2);led.fillStyle(0xffaa00,0.2);led.fillCircle(bx,by+18,5);c.add(led);}
      if(!b.pressed){const hz=this.add.zone(bx,by,24,24).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>bombAct(idx,'pressButton',{buttonIndex:i}));c.add(hz);}
    });
  }
  symbols(c,m,idx){
    if(m.bgColor){const cbg=this.add.graphics();cbg.fillStyle(m.bgColor.hex||0x333333,0.4);cbg.fillRoundedRect(-75,-60,150,120,6);c.add(cbg);}
    if(m.grid)m.grid.forEach((s,i)=>{
      const col=i%4,row=~~(i/4),sx=-48+col*26,sy=-42+row*24,cell=this.add.graphics();
      cell.fillStyle(s.pressed?0x333333:0x222244,0.8);cell.fillRect(sx-9,sy-9,18,18);cell.lineStyle(1,0x444488,0.4);cell.strokeRect(sx-9,sy-9,18,18);c.add(cell);
      c.add(this.add.text(sx,sy,s.vis||'?',{fontSize:'11px',color:s.pressed?'#555':'#ddd'}).setOrigin(0.5));
      if(!s.pressed){const hz=this.add.zone(sx,sy,18,18).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>bombAct(idx,'pressSymbol',{gridIndex:i}));c.add(hz);}
    });
  }
}
window.BombScene=BombScene;
