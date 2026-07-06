let gameInstance = null;
let phaserGame = null;
let currentRole = null;
let currentBomb = null;

function startGame(role) {
  currentRole = role;
  document.getElementById('role-panel').classList.add('hidden');
  document.getElementById('toggle-view').classList.remove('hidden');

  // Создаём бомбу
  currentBomb = new Bomb();

  // Обновляем инструкции
  renderInstructions(currentBomb.getInstructions());

  // Обновляем роль в панели
  document.getElementById('role-label').textContent = role === 'defuser' ? 'САПЁР (бомба)' : 'ЭКСПЕРТ';

  // Показываем правильную панель
  if (role === 'defuser') {
    document.getElementById('toggle-view').textContent = 'Показать инструкции';
    initPhaser();
  } else {
    document.getElementById('toggle-view').textContent = 'Показать бомбу';
    // Скрываем канвас, показываем инструкции
  }

  // Коллбэки бомбы
  currentBomb.onUpdate = (st) => {
    updateUI(st);
    if (phaserGame && currentRole === 'defuser') {
      const scene = phaserGame.scene.getScene('BombScene');
      if (scene) scene.updateBomb(st);
    }
  };

  currentBomb.onEnd = (result, msg, timeLeft, strikes) => {
    showGameOver(result, msg);
    saveResult(result === 'defused', timeLeft, strikes);
  };

  currentBomb.start();
  updateUI(currentBomb.getState());
}

let showingAlternate = false;

function toggleView() {
  showingAlternate = !showingAlternate;
  const canvas = document.querySelector('canvas');
  const sidePanel = document.getElementById('side-panel');
  const toggleBtn = document.getElementById('toggle-view');

  if (currentRole === 'defuser') {
    // Сапёр переключается на инструкции
    if (showingAlternate) {
      canvas.style.display = 'none';
      sidePanel.style.display = 'flex';
      toggleBtn.textContent = 'Показать бомбу';
      document.getElementById('role-label').textContent = 'ИНСТРУКЦИИ';
      renderInstructions(currentBomb.getInstructions());
    } else {
      canvas.style.display = 'block';
      sidePanel.style.display = 'none';
      toggleBtn.textContent = 'Показать инструкции';
      document.getElementById('role-label').textContent = 'САПЁР (бомба)';
    }
  } else {
    // Эксперт переключается на бомбу
    if (showingAlternate) {
      if (!phaserGame) initPhaser();
      const canvas = document.querySelector('canvas');
      if (canvas) canvas.style.display = 'block';
      sidePanel.style.display = 'none';
      toggleBtn.textContent = 'Показать инструкции';
      document.getElementById('role-label').textContent = 'САПЁР (бомба)';
      if (phaserGame && currentBomb) {
        const scene = phaserGame.scene.getScene('BombScene');
        if (scene) scene.updateBomb(currentBomb.getState());
      }
    } else {
      const canvas = document.querySelector('canvas');
      if (canvas) canvas.style.display = 'none';
      sidePanel.style.display = 'flex';
      toggleBtn.textContent = 'Показать бомбу';
      document.getElementById('role-label').textContent = 'ЭКСПЕРТ';
      renderInstructions(currentBomb.getInstructions());
    }
  }
}

function initPhaser() {
  if (phaserGame) return;
  const cfg = {
    type: Phaser.AUTO,
    parent: 'canvas-container',
    width: 800,
    height: 600,
    backgroundColor: '#0a0a0a',
    scene: [BombScene],
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
  };
  phaserGame = new Phaser.Game(cfg);
}

function bombAct(modIdx, action, data) {
  if (!currentBomb) return;
  const r = currentBomb.act(modIdx, action, data);
  const scene = phaserGame?.scene.getScene('BombScene');
  if (scene) scene.updateBomb(currentBomb.getState());
  updateUI(currentBomb.getState());
  renderInstructions(currentBomb.getInstructions());
  if (!r.ok && r.msg) {
    // Показываем сообщение об ошибке
    const errEl = document.createElement('div');
    errEl.style.cssText = 'color:#ff4444;margin-top:5px;font-size:12px;';
    errEl.textContent = '⚠ ' + r.msg;
    document.getElementById('instructions-content').prepend(errEl);
    setTimeout(() => errEl.remove(), 2000);
  }
}

function renderInstructions(instructions) {
  const names = { wires:'ПРОВОДА', arrows:'СТРЕЛКИ', math:'МАТЕМАТИКА', buttons:'КНОПКИ', symbols:'СИМВОЛЫ' };
  document.getElementById('instructions-content').innerHTML = instructions.map(i =>
    '<div class="instruction-item' + (i.done?' resolved':'') + (i.failed?' failed':'') + '">' +
    '<div class="mod-title">Модуль ' + (i.idx+1) + ': ' + (names[i.type]||i.type) + '</div>' +
    '<div class="mod-text">' + i.instr + '</div>' +
    '</div>'
  ).join('');
}

function updateUI(st) {
  const m = ~~(st.timeLeft/60), s = st.timeLeft%60;
  const timer = document.getElementById('timer');
  timer.textContent = String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
  timer.className = 'timer' + (s<=30?' danger':s<=60?' warning':'');
  document.getElementById('strikes').textContent = 'Ошибки: ' + st.strikes + '/' + st.maxStrikes;
  document.getElementById('progress').textContent = st.resolved + '/' + st.total + ' модулей';
}

function showGameOver(result, msg) {
  const go = document.getElementById('game-over');
  go.classList.add('active');
  if (result === 'defused') {
    go.classList.add('win'); go.classList.remove('lose');
    document.getElementById('result-title').textContent = 'ПОБЕДА!';
  } else {
    go.classList.add('lose'); go.classList.remove('win');
    document.getElementById('result-title').textContent = 'ВЗРЫВ!';
  }
  document.getElementById('result-message').textContent = msg;
}
