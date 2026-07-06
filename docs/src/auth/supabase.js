const SUPABASE_URL = 'https://mkgxoxdnfsduyknbghfv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_UxXJHNT1GL5KHyShqrsY1g_k2MY1i2L';

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let currentUser = null;
let isRegisterMode = false;

// DOM refs
const authScreen = document.getElementById('auth-screen');
const gameScreen = document.getElementById('game-screen');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authError = document.getElementById('auth-error');
const authToggle = document.getElementById('auth-toggle');
const userInfo = document.getElementById('user-info');

function toggleAuthMode() {
  isRegisterMode = !isRegisterMode;
  authToggle.textContent = isRegisterMode ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться';
  document.querySelector('#login-form h3').textContent = isRegisterMode ? 'РЕГИСТРАЦИЯ' : 'ВХОД / РЕГИСТРАЦИЯ';
  authError.style.display = 'none';
}

async function handleAuth() {
  const email = authEmail.value.trim();
  const password = authPassword.value.trim();
  authError.style.display = 'none';

  if (!email || !password) { showAuthError('Заполните все поля'); return; }
  if (password.length < 6) { showAuthError('Пароль минимум 6 символов'); return; }

  try {
    let result;
    if (isRegisterMode) {
      result = await supabase.auth.signUp({ email, password });
      if (result.error) throw result.error;
      if (result.data?.user?.identities?.length === 0) {
        showAuthError('Этот email уже зарегистрирован');
        return;
      }
      showAuthError('Регистрация успешна! Проверьте email для подтверждения.', '#44ff44');
      return;
    } else {
      result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
    }

    currentUser = result.data.user;
    onAuthSuccess();
  } catch (e) {
    showAuthError(e.message || 'Ошибка входа');
  }
}

function showAuthError(msg, color = '#ff4444') {
  authError.textContent = msg;
  authError.style.color = color;
  authError.style.display = 'block';
}

function onAuthSuccess() {
  authScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  userInfo.textContent = currentUser.email;
  loadLeaderboard();
}

async function logout() {
  await supabase.auth.signOut();
  currentUser = null;
  gameScreen.classList.add('hidden');
  authScreen.classList.remove('hidden');
}

// Save result
async function saveResult(won, timeLeft, strikes) {
  if (!currentUser) return;
  try {
    await supabase.from('results').insert({
      user_id: currentUser.id,
      email: currentUser.email,
      won: won,
      time_left: timeLeft,
      strikes: strikes,
      created_at: new Date().toISOString()
    });
  } catch(e) { console.warn('Save error (table may not exist):', e); }
  loadLeaderboard();
}

async function loadLeaderboard() {
  const el = document.getElementById('leaderboard-entries');
  try {
    const { data } = await supabase
      .from('results')
      .select('email, won, time_left, strikes, created_at')
      .order('won', { ascending: false })
      .limit(10);
    if (data && data.length > 0) {
      document.getElementById('leaderboard').classList.remove('hidden');
      el.innerHTML = data.map(r =>
        '<div class="entry' + (r.email === currentUser?.email ? ' me' : '') + '">' +
        (r.won ? 'Победа' : 'Поражение') + ' | ' + r.email.split('@')[0] +
        ' | ' + r.time_left + 'с' +
        '</div>'
      ).join('');
    }
  } catch(e) { /* table may not exist */ }
}

// Check existing session
(async () => {
  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) {
    currentUser = data.session.user;
    onAuthSuccess();
  }
})();
