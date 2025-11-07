document.body.insertAdjacentHTML('afterbegin',`
<header>
  <h1><a href="home.html">EduPlatform</a></h1>
  <button id="menuBtn" aria-label="選單">☰</button>
  <nav id="nav">
    <a href="home.html">儀表板</a>
    <a href="courses.html">探索課程</a>
    <a href="profile.html">會員中心</a>
    <a href="quiz.html">隨堂測驗</a>
    <a href="assign.html">作業</a>
    <a href="forum.html">討論區</a>
    <a href="certificate.html">證書</a>
    <a href="index.html" class="logout">登出</a>
  </nav>
</header>
`);

const btn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
btn.addEventListener('click',()=> {
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
});

// 登出
const USER = localStorage.getItem('uid') || 'guest';
document.querySelectorAll('.logout').forEach(a=>{
  a.addEventListener('click',()=>{
    localStorage.removeItem('uid');
    location.href='index.html';
  });
});

// 主題切換
function applyTheme(){
  const prefers = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  const saved = localStorage.getItem('theme');
  const theme = saved || prefers;
  document.documentElement.setAttribute('data-theme', theme);
}
applyTheme();
document.getElementById('themeBtn')?.addEventListener('click',()=>{
  const now = document.documentElement.getAttribute('data-theme');
  const next = now==='dark'?'light':'dark';
  localStorage.setItem('theme', next);
  applyTheme();
});
