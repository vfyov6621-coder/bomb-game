const{Room}=require('colyseus');
const{Bomb}=require('../modules/Bomb');
class GameRoom extends Room{maxClients=2;
  onCreate(){
    this.setState({phase:'waiting',bomb:null,players:{}});
    this.onMessage('join_role',(c,msg)=>{
      if(this.state.players[c.sessionId]){c.send('error',{message:'Уже присоединились'});return;}
      if(Object.values(this.state.players).some(p=>p.role===msg.role)){c.send('error',{message:'Роль занята'});return;}
      this.state.players[c.sessionId]={sessionId:c.sessionId,role:msg.role,ready:false};
      c.send('role_assigned',{role:msg.role});
      this.checkStart();
    });
    this.onMessage('defuser_action',(c,msg)=>{
      if(this.state.phase!=='playing'){c.send('error',{message:'Игра не начата'});return;}
      const p=this.state.players[c.sessionId];
      if(!p||p.role!=='defuser'){c.send('error',{message:'Только сапёр'});return;}
      const r=this.state.bomb.handleAction(msg.moduleIndex,msg.action,msg.data);
      this.toRole('defuser','bomb_state',this.state.bomb.getState());
      this.toRole('expert','bomb_status',{strikes:this.state.bomb.strikes,maxStrikes:this.state.bomb.maxStrikes,timeRemaining:this.state.bomb.timeRemaining,resolvedCount:this.state.bomb.modules.filter(m=>m.isResolved).length,totalModules:5,result:r});
      if(this.state.bomb.isDefused)this.endGame('defused','Бомба обезврежена! Победа!');
      else if(this.state.bomb.isExploded)this.endGame('exploded','Бомба взорвалась!');
    });
    this.onMessage('ready',(c)=>{if(this.state.players[c.sessionId]){this.state.players[c.sessionId].ready=true;this.checkStart();}});
    this.clock.setInterval(()=>{
      if(this.state.phase==='playing'&&this.state.bomb){this.state.bomb.tick();this.broadcast('time_update',{timeRemaining:this.state.bomb.timeRemaining});if(this.state.bomb.isExploded)this.endGame('exploded','Время вышло!');}
    },1000);
  }
  onJoin(c){c.send('welcome',{message:'Добро пожаловать!',sessionId:c.sessionId});}
  onLeave(c){delete this.state.players[c.sessionId];if(this.state.phase==='playing')this.endGame('disconnected','Игрок отключился.');}
  checkStart(){const ps=Object.values(this.state.players);if(ps.length===2&&ps.every(p=>p.ready))this.startGame();}
  startGame(){const b=new Bomb();b.activate();this.state.bomb=b;this.state.phase='playing';this.broadcast('game_start',{bombId:b.bombId,timeLimit:b.timeRemaining});this.toRole('defuser','bomb_state',b.getState());this.toRole('expert','instructions',b.getInstructions());}
  endGame(r,m){this.state.phase=r==='defused'?'defused':'exploded';this.broadcast('game_over',{result:r,message:m});this.disconnect();}
  toRole(role,ev,data){Object.values(this.state.players).forEach(p=>{if(p.role===role){const c=this.clients.find(c=>c.sessionId===p.sessionId);if(c)c.send(ev,data);}});}
}
module.exports={GameRoom};
