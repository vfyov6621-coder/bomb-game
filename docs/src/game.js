const origSelectRole=window.selectRole;
window.selectRole=function(r){if(origSelectRole)origSelectRole(r);if(!window.game)initGame(r==='defuser');};
function initGame(isD){
  const cfg={type:Phaser.AUTO,parent:'game-container',width:800,height:600,backgroundColor:'#0a0a0a',scene:[BombScene],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}};
  const g=new Phaser.Game(cfg);window.game=g;
  const trySet=()=>{const s=g.scene.getScene('BombScene');if(s){s.init({isDefuser:isD});s.create();window.bombScene=s;}};
  g.events.on('ready',trySet);setTimeout(trySet,500);
}
