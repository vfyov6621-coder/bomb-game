class BombScene extends Phaser.Scene {
  constructor(){super({key:'BombScene'});this.mcs=[];this.isDefuser=false;}
  init(d){this.isDefuser=d&&d.isDefuser;}
  create(){
    const{width,height}=this.cameras.main;
    this.cameras.main.setBackgroundColor('#0a0a0a');
    if(!this.isDefuser){this.add.text(width/2,height/2,'Вы эксперт.\nСмотрите инструкции справа\nи направляйте сапёра!',{fontSize:'20px',color:'#666',fontFamily:'Courier New',align:'center'}).setOrigin(0.5);return;}
    const g=this.add.graphics();
    g.fillStyle(0x1a1a2e,1);g.fillRoundedRect(-280,-240,560,480,20);
    g.lineStyle(3,0x444488,1);g.strokeRoundedRect(-280,-240,560,480,20);
    g.fillStyle(0x111122,1);g.fillRoundedRect(-260,-225,520,50,8);
    this.add.text(0,-200,'05:00',{fontSize:'32px',color:'#44ff44',fontFamily:'Courier New',fontStyle:'bold'}).setOrigin(0.5);
    this.add.text(-250,-215,'BOMB-???',{fontSize:'11px',color:'#666688',fontFamily:'Courier New'});
    for(let i=0;i<5;i++){const mc=this.add.container(-170+(i%3)*170,-155+Math.floor(i/3)*170);this.mcs.push(mc);}
  }
  updateBomb(d){
    if(!d||!this.isDefuser)return;
    const m=Math.floor(d.timeRemaining/60),s=d.timeRemaining%60;
    const t=this.children.getAt(1);if(t){t.setText(String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'));t.setColor(s<=30?'#ff4444':s<=60?'#ffaa00':'#44ff44');}
    if(d.bombId){const id=this.children.getAt(2);if(id)id.setText('BOMB-'+d.bombId);document.getElementById('bomb-id').textContent=d.bombId;}
    if(d.modules)d.modules.forEach((m,i)=>{if(this.mcs[i])this.renderMod(this.mcs[i],m,i);});
  }
  renderMod(c,m,idx){
    c.removeAll(true);
    const bg=this.add.graphics();
    bg.fillStyle(m.isResolved?0x1a3a1a:m.isFailed?0x3a1a1a:0x1a1a2e,0.9);
    bg.lineStyle(2,m.isResolved?0x44ff44:m.isFailed?0xff4444:0x444488,0.8);
    bg.fillRoundedRect(-80,-65,160,130,8);bg.strokeRoundedRect(-80,-65,160,130,8);c.add(bg);
    c.add(this.add.text(-70,-58,'#'+(idx+1),{fontSize:'10px',color:'#666688',fontFamily:'Courier New'}));
    if(m.isResolved){c.add(this.add.text(0,0,'',{fontSize:'24px'}).setOrigin(0.5));c.add(this.add.text(0,25,'ГОТОВО',{fontSize:'11px',color:'#44ff44',fontFamily:'Courier New'}).setOrigin(0.5));return;}
    if(m.isFailed){c.add(this.add.text(0,0,'',{fontSize:'24px'}).setOrigin(0.5));c.add(this.add.text(0,25,'ОШИБКА',{fontSize:'11px',color:'#ff4444',fontFamily:'Courier New'}).setOrigin(0.5));return;}
    if(m.type==='wires')this.rdWires(c,m,idx);
    else if(m.type==='arrows')this.rdArrows(c,m,idx);
    else if(m.type==='math')this.rdMath(c,m,idx);
    else if(m.type==='buttons')this.rdButtons(c,m,idx);
    else if(m.type==='symbols')this.rdSymbols(c,m,idx);
  }
  rdWires(c,m,idx){
    if(m.bulbColor){const b=this.add.graphics();b.fillStyle(m.bulbColor,1);b.fillCircle(55,-50,6);b.fillStyle(m.bulbColor,0.3);b.fillCircle(55,-50,12);c.add(b);}
    const wn={red:'Красный',blue:'Синий',yellow:'Жёлтый',white:'Белый'},wc={red:0xff4444,blue:0x4488ff,yellow:0xffff44,white:0xcccccc};
    if(m.wires)m.wires.forEach((w,i)=>{
      const y=-35+i*22,wg=this.add.graphics();wg.lineStyle(3,wc[w.color]||0x888888,w.isCut?0.3:1);wg.lineBetween(-55,y,55,y);
      if(w.isCut){wg.lineStyle(2,0xff4444,1);wg.lineBetween(-5,y-4,5,y+4);wg.lineBetween(-5,y+4,5,y-4);}c.add(wg);
      if(!w.isCut){c.add(this.add.text(0,y-8,wn[w.color]||w.color,{fontSize:'8px',color:'#888',fontFamily:'Courier New'}).setOrigin(0.5));const hz=this.add.zone(0,y,150,18).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>sendDefuserAction(idx,'cutWire',{wireIndex:i}));c.add(hz);}
    });
  }
  rdArrows(c,m,idx){
    if(m.bulbColor){const b=this.add.graphics();b.fillStyle(m.bulbColor,1);b.fillCircle(55,-50,6);b.fillStyle(m.bulbColor,0.3);b.fillCircle(55,-50,12);c.add(b);}
    const ar={'up':'↑','down':'↓','left':'←','right':'→'};
    if(m.engraving)c.add(this.add.text(-60,-52,ar[m.engraving]||'?',{fontSize:'14px',color:'#888'}));
    if(m.enteredCount!==undefined)c.add(this.add.text(0,-52,m.enteredCount+'/5',{fontSize:'10px',color:'#ffaa00',fontFamily:'Courier New'}).setOrigin(0.5));
    const btns=[{d:'up',x:0,y:-18,l:'↑'},{d:'left',x:-30,y:10,l:'←'},{d:'right',x:30,y:10,l:'→'},{d:'down',x:0,y:38,l:'↓'}];
    btns.forEach(b=>{
      const bg2=this.add.graphics();bg2.fillStyle(0x222244,1);bg2.fillRoundedRect(b.x-15,b.y-12,30,24,4);bg2.lineStyle(1,0x444488,0.7);bg2.strokeRoundedRect(b.x-15,b.y-12,30,24,4);c.add(bg2);
      c.add(this.add.text(b.x,b.y+1,b.l,{fontSize:'16px',color:'#aaaacc'}).setOrigin(0.5));
      const hz=this.add.zone(b.x,b.y,30,24).setInteractive({useHandCursor:true});
      hz.on('pointerdown',()=>sendDefuserAction(idx,'pressArrow',{direction:b.d}));
      hz.on('pointerover',()=>bg2.clear().fillStyle(0x333366,1).fillRoundedRect(b.x-15,b.y-12,30,24,4).lineStyle(1,0x6666aa,0.7).strokeRoundedRect(b.x-15,b.y-12,30,24,4));
      hz.on('pointerout',()=>bg2.clear().fillStyle(0x222244,1).fillRoundedRect(b.x-15,b.y-12,30,24,4).lineStyle(1,0x444488,0.7).strokeRoundedRect(b.x-15,b.y-12,30,24,4));
      c.add(hz);
    });
  }
  rdMath(c,m,idx){
    if(m.problem)c.add(this.add.text(0,-30,m.problem,{fontSize:'13px',color:'#fff',fontFamily:'Courier New',fontStyle:'bold',align:'center',wordWrap:{width:140}}).setOrigin(0.5));
    if(m.attemptsLeft!==undefined)c.add(this.add.text(0,-5,'Попыток: '+m.attemptsLeft,{fontSize:'10px',color:m.attemptsLeft<=1?'#ff4444':'#888',fontFamily:'Courier New'}).setOrigin(0.5));
    const k=[['7','8','9'],['4','5','6'],['1','2','3'],['C','0','OK']];let inp='';
    k.forEach((row,ri)=>row.forEach((k,ki)=>{
      const kx=-30+ki*30,ky=8+ri*22,kg=this.add.graphics();kg.fillStyle(0x222244,1);kg.fillRoundedRect(kx-10,ky-8,20,16,3);kg.lineStyle(1,0x444488,0.5);kg.strokeRoundedRect(kx-10,ky-8,20,16,3);c.add(kg);
      c.add(this.add.text(kx,ky,k,{fontSize:'10px',color:k==='OK'?'#44ff44':k==='C'?'#ff8844':'#aaaacc',fontFamily:'Courier New'}).setOrigin(0.5));
      const hz=this.add.zone(kx,ky,20,16).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>{if(k==='OK'){sendDefuserAction(idx,'submitAnswer',{answer:parseInt(inp)||0});inp='';}else if(k==='C')inp='';else inp+=k;});c.add(hz);
    }));
  }
  rdButtons(c,m,idx){
    const bc={red:0xff4444,blue:0x4488ff,green:0x44ff44,yellow:0xffff44,white:0xcccccc,orange:0xff8844};
    if(m.buttons)m.buttons.forEach((b,i)=>{
      const col=i%3,row=~~(i/3),bx=-40+col*40,by=-35+row*38,bg=this.add.graphics();
      bg.fillStyle(b.isPressed?0x333333:bc[b.color]||0x888888,0.8);bg.fillRoundedRect(bx-12,by-12,24,24,5);bg.lineStyle(1,0xffffff,0.15);bg.strokeRoundedRect(bx-12,by-12,24,24,5);c.add(bg);
      if(b.isLit){const led=this.add.graphics();led.fillStyle(0xffaa00,0.8);led.fillCircle(bx,by+18,2);led.fillStyle(0xffaa00,0.2);led.fillCircle(bx,by+18,5);c.add(led);}
      if(!b.isPressed){const hz=this.add.zone(bx,by,24,24).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>sendDefuserAction(idx,'pressButton',{buttonIndex:i}));c.add(hz);}
    });
  }
  rdSymbols(c,m,idx){
    const vis={circle:'○',cross:'✕',star:'★',diamond:'◇',triangle:'△',square:'□',hexagon:'⬡',crescent:'☽',arrow_up:'↑',arrow_down:'↓',infinity:'∞',anchor:'⚓',bolt:'⚡',heart:'♥',moon:'☾',key:'⚷'};
    if(m.bgColor){const cbg=this.add.graphics();cbg.fillStyle(m.bgColor.hex||0x333333,0.4);cbg.fillRoundedRect(-75,-60,150,120,6);c.add(cbg);}
    if(m.grid)m.grid.forEach((s,i)=>{
      const col=i%4,row=~~(i/4),sx=-48+col*26,sy=-42+row*24,cell=this.add.graphics();
      cell.fillStyle(s.isPressed?0x333333:0x222244,0.8);cell.fillRect(sx-9,sy-9,18,18);cell.lineStyle(1,0x444488,0.4);cell.strokeRect(sx-9,sy-9,18,18);c.add(cell);
      c.add(this.add.text(sx,sy,vis[s.symbol]||'?',{fontSize:'11px',color:s.isPressed?'#555':'#ddd'}).setOrigin(0.5));
      if(!s.isPressed){const hz=this.add.zone(sx,sy,18,18).setInteractive({useHandCursor:true});hz.on('pointerdown',()=>sendDefuserAction(idx,'pressSymbol',{gridIndex:i}));c.add(hz);}
    });
  }
}
window.BombScene=BombScene;
