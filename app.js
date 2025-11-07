/* ===========================
   0. 工具區
=========================== */
const $  = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const storage = {
  get: (key, def) => JSON.parse(localStorage.getItem(key)) ?? def,
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  del: key => localStorage.removeItem(key)
};

/* ===========================
   1. 使用者登入狀態
=========================== */
const USER = localStorage.getItem('uid') || 'guest';

function logout() {
  storage.del('uid');
  location.href = 'index.html';
}

/* ===========================
   2. 主題切換（手動 / 系統）
=========================== */
function getSystemTheme() {
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  const next = theme || storage.get('theme') || getSystemTheme();
  document.documentElement.setAttribute('data-theme', next);
}

function toggleTheme() {
  const now = document.documentElement.getAttribute('data-theme');
  const next = now === 'dark' ? 'light' : 'dark';
  storage.set('theme', next);
  applyTheme(next);
}

// 初始化主題
applyTheme();
$('#themeBtn')?.addEventListener('click', toggleTheme);

/* ===========================
   3. 假資料庫 (LocalStorage 模擬)
=========================== */
const DB = {
  progress: storage.get('progress', { python: 85, uiux: 60, data: 30 }),
  assign: storage.get('assign', []),
  forum: storage.get('forum', [])
};

/* ===========================
   4. 進度條渲染
=========================== */
function renderProgress() {
  const list = $('#progressList');
  if (!list) return;
  list.innerHTML = Object.entries(DB.progress)
    .map(([k, v]) => `
      <li>
        ${k} 
        <progress value="${v}" max="100"></progress> 
        ${v}%
      </li>`)
    .join('');
}
renderProgress();

/* ===========================
   5. 作業繳交表單
=========================== */
$('#assignForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const file = $('#assignFile').files[0]?.name || '未命名';
  const note = $('#assignNote').value.trim();
  if (!file && !note) return alert('請填寫或上傳內容！');

  DB.assign.push({
    file,
    note,
    date: new Date().toISOString().slice(0, 10)
  });
  storage.set('assign', DB.assign);

  alert('✅ 已上傳！');
  e.target.reset();
});

/* ===========================
   6. 討論區功能
=========================== */
$('#forumForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const title = $('#forumTitle').value.trim();
  const body  = $('#forumBody').value.trim();
  if (!title || !body) return alert('請輸入標題與內容');

  DB.forum.unshift({
    title, body, user: USER,
    date: new Date().toLocaleDateString()
  });
  storage.set('forum', DB.forum);
  renderForum();
  e.target.reset();
});

function renderForum() {
  const list = $('#forumList');
  if (!list) return;
  if (DB.forum.length === 0) {
    list.innerHTML = '<p class="empty">尚無貼文</p>';
    return;
  }
  list.innerHTML = DB.forum.map(p => `
    <article class="card">
      <h4>${p.title}</h4>
      <p>${p.body}</p>
      <small>${p.user} · ${p.date}</small>
    </article>
  `).join('');
}
renderForum();

/* ===========================
   7. 證書頁資料填入
=========================== */
if (location.pathname.includes('certificate')) {
  $('#certName')?.textContent = USER;
  $('#certDate')?.textContent = new Date().toLocaleDateString();
}

/* ===========================
   8. 登出按鈕綁定
=========================== */
$$('.logout').forEach(btn => btn.addEventListener('click', logout));
