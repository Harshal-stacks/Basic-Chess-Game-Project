/* KnightMoves – interactions */
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- Toast ----------
const toastEl = $('#toast');
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// ---------- Mobile menu ----------
const menuBtn = $('#menuBtn');
const navMenu = $('#navMenu');
function setMenu(open) {
  navMenu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.innerHTML = open ? '&times;' : '&#9776;';
}
menuBtn.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
$$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// ---------- Feature cards ----------
$$('.card').forEach(card => {
  const go = () => showToast(card.dataset.msg);
  card.addEventListener('click', go);
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

// ---------- Account (saved in localStorage, demo only – no server) ----------
const store = {
  get() { try { return JSON.parse(localStorage.getItem('km_user')); } catch { return null; } },
  set(u) { try { u ? localStorage.setItem('km_user', JSON.stringify(u)) : localStorage.removeItem('km_user'); } catch { /* storage blocked */ } }
};
let user = store.get();

function renderAccount() {
  const on = !!user;
  $('#guestView').hidden = on;
  $('#userView').hidden = !on;
  $('#navGuest').hidden = on;
  $('#navUser').hidden = !on;
  $('#bottomName').textContent = on ? user.name : 'You';
  if (!on) return;
  $('#userName').textContent = user.name;
  $('#avatar').textContent = user.name[0].toUpperCase();
  $('#navUserBtn').textContent = user.name;
  $('#since').textContent = 'Member since ' + user.since;
  $('#statGames').textContent = user.games;
  $('#statMoves').textContent = user.moves;
}
function saveUser() { store.set(user); renderAccount(); }

// ---------- Login / Sign Up form (right panel) ----------
const form = $('#authForm');
const errorEl = $('#authError');
let mode = 'login';

function setMode(m) {
  mode = m;
  const signup = m === 'signup';
  $('#accountTitle').textContent = signup ? 'Sign up' : 'Log in';
  $('#authSubmit').textContent = signup ? 'Create account' : 'Log in';
  $('#emailRow').hidden = !signup;
  $('#authSwitchText').textContent = signup ? 'Already a member?' : 'New here?';
  $('#authSwitch').textContent = signup ? 'Log in' : 'Sign up';
  errorEl.textContent = '';
}
function openAuth(m) {
  setMode(m);
  setMenu(false);
  $('#account').scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('#username').focus({ preventScroll: true });
}
$$('[data-auth]').forEach(b => b.addEventListener('click', () => openAuth(b.dataset.auth)));
$('#navUserBtn').addEventListener('click', () => { setMenu(false); $('#account').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
$('#authSwitch').addEventListener('click', () => setMode(mode === 'signup' ? 'login' : 'signup'));

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#username').value.trim();
  const email = $('#email').value.trim();
  const pass = $('#password').value;
  if (name.length < 3) return (errorEl.textContent = 'Username must be at least 3 characters.');
  if (mode === 'signup' && !/^\S+@\S+\.\S+$/.test(email)) return (errorEl.textContent = 'Enter a valid email address.');
  if (pass.length < 6) return (errorEl.textContent = 'Password must be at least 6 characters.');
  const saved = store.get();
  user = saved && saved.name === name ? saved
    : { name, games: 0, moves: 0, since: new Date().toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) };
  form.reset();
  saveUser();
  showToast(mode === 'signup' ? `Welcome, ${name}! Your account is ready.` : `Welcome back, ${name}!`);
});
$('#logout').addEventListener('click', () => { user = null; renderAccount(); setMode('login'); showToast('You have been logged out.'); });

// ---------- Game settings (left panel) ----------
const settings = { time: 600, side: 'white', theme: 'green' };
$$('.seg').forEach(group => {
  group.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    $$('button', group).forEach(b => b.setAttribute('aria-pressed', b === btn));
    const key = group.dataset.setting;
    settings[key] = key === 'time' ? +btn.dataset.value : btn.dataset.value;
    applySettings(key);
  });
});
$('#coords').addEventListener('change', e => $('#chessboard').classList.toggle('hide-coords', !e.target.checked));

function applySettings(key) {
  if (key === 'theme') boardEl.dataset.theme = settings.theme;
  if (key === 'side' && settings.side !== 'random') { playerColor = settings.side; flipped = playerColor === 'black'; render(); }
  if (key === 'time' && !game.active) { game.t = { w: settings.time, b: settings.time }; drawClocks(); }
  if (key === 'side') drawClocks();
}

// ---------- Chessboard ----------
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const GLYPH = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F\uFE0E' };
const NAMES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const boardEl = $('#chessboard');
let board, selected, whiteTurn, flipped = false, playerColor = 'white', gameOver = false;
const game = { active: false, timer: null, t: { w: 600, b: 600 } };

const fenToBoard = fen => fen.split('/').flatMap(row => [...row].flatMap(c => (/\d/.test(c) ? Array(+c).fill(null) : [c])));
const isWhite = p => p === p.toUpperCase();
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function resetBoard() { board = fenToBoard(START); selected = null; whiteTurn = true; gameOver = false; render(); }

function render() {
  boardEl.innerHTML = '';
  const order = [...Array(64).keys()];
  if (flipped) order.reverse();
  order.forEach((i, pos) => {
    const r = Math.floor(i / 8), c = i % 8;
    const sq = document.createElement('button');
    sq.className = 'sq ' + ((r + c) % 2 ? 'dark' : 'light') + (i === selected ? ' selected' : '');
    sq.dataset.index = i;
    const piece = board[i];
    let html = '';
    if (pos % 8 === 0) html += `<span class="coord rank">${8 - r}</span>`;
    if (pos >= 56) html += `<span class="coord file">${'abcdefgh'[c]}</span>`;
    if (piece) {
      const side = isWhite(piece) ? 'w' : 'b';
      html += `<span class="pc ${side}">${GLYPH[piece.toLowerCase()]}</span>`;
      sq.setAttribute('aria-label', `${side === 'w' ? 'White' : 'Black'} ${NAMES[piece.toLowerCase()]}`);
    } else sq.setAttribute('aria-label', 'Empty square');
    sq.innerHTML = html;
    boardEl.appendChild(sq);
  });
  if (!gameOver) $('#boardStatus').textContent = (whiteTurn ? 'White' : 'Black') + ' to move';
  drawClocks();
}

boardEl.addEventListener('click', e => {
  const sq = e.target.closest('.sq');
  if (!sq || gameOver) return;
  const i = +sq.dataset.index;
  const piece = board[i];
  const own = piece && isWhite(piece) === whiteTurn;

  if (selected === null) {
    if (own) { selected = i; render(); }
    else if (piece) showToast(`It's ${whiteTurn ? "White's" : "Black's"} turn.`);
    return;
  }
  if (i === selected) { selected = null; render(); return; }
  if (own) { selected = i; render(); return; }

  const captured = board[i];
  board[i] = board[selected];
  board[selected] = null;
  selected = null;
  whiteTurn = !whiteTurn;
  if (user) { user.moves++; saveUser(); }
  render();
  if (captured && captured.toLowerCase() === 'k') endGame(`${whiteTurn ? 'Black' : 'White'} captured the king.`);
});

// ---------- Clocks & game flow ----------
function drawClocks() {
  const mine = playerColor === 'white' ? 'w' : 'b', theirs = mine === 'w' ? 'b' : 'w';
  $('#timeBottom').textContent = fmt(game.t[mine]);
  $('#timeTop').textContent = fmt(game.t[theirs]);
  const turn = whiteTurn ? 'w' : 'b';
  $('#clockBottom').classList.toggle('active', game.active && turn === mine);
  $('#clockTop').classList.toggle('active', game.active && turn === theirs);
}
function tick() {
  const k = whiteTurn ? 'w' : 'b';
  if (--game.t[k] <= 0) { game.t[k] = 0; drawClocks(); endGame(`${whiteTurn ? 'White' : 'Black'} ran out of time.`); }
  else drawClocks();
}
function endGame(msg) {
  clearInterval(game.timer);
  game.active = false; gameOver = true;
  $('#boardStatus').textContent = msg;
  drawClocks();
  showToast(msg + ' Press Reset to play again.');
}
function resetGame() {
  clearInterval(game.timer);
  game.active = false;
  game.t = { w: settings.time, b: settings.time };
  resetBoard();
}

$('#playNow').addEventListener('click', () => {
  playerColor = settings.side === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : settings.side;
  flipped = playerColor === 'black';
  resetGame();
  game.active = true;
  game.timer = setInterval(tick, 1000);
  if (user) { user.games++; saveUser(); }
  render();
  showToast(`Game started: ${fmt(settings.time)} each, you play ${playerColor}.`);
  if (matchMedia('(max-width:1060px)').matches) $('#boardWrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
$('#resetBoard').addEventListener('click', () => { resetGame(); showToast('Board reset.'); });
$('#flipBoard').addEventListener('click', () => { flipped = !flipped; render(); });

// ---------- Init ----------
$('#year').textContent = new Date().getFullYear();
setMode('login');
resetGame();
renderAccount();
