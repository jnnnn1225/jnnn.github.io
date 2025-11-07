/* ===========================
   Header 導覽列插入與控制
=========================== */
document.body.insertAdjacentHTML('afterbegin', `
<header class="site-header">
  <h1 class="logo">
    <a href="home.html" title="返回首頁">EduPlatform</a>
  </h1>
  <button id="menuBtn" class="menu-btn" aria-label="主選單" aria-expanded="false">☰</button>
  <nav id="nav" class="nav-menu">
    <a href="home.html">儀表板</a>
    <a href="courses.html">探索課程</a>
    <a href="profile.html">會員中心</a>
    <a href="quiz.html">隨堂測驗</a>
    <a href="index.html" class="logout">登出</a>
  </nav>
</header>
`);

// === 元件控制 ===
const menuBtn = document.querySelector('#menuBtn');
const navMenu = document.querySelector('#nav');

// 防呆：元素存在時才綁定
if (menuBtn && navMenu) {
  menuBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', isOpen);
  });
}

// === 可選進階（點外面收起）===
document.addEventListener('click', e => {
  if (!navMenu?.classList.contains('open')) return;
  const insideHeader = e.target.closest('.site-header');
  if (!insideHeader) {
    navMenu.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', false);
  }
});
