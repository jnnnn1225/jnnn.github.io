function renderProgress(){
  const list = document.getElementById('progressList');
  if(!list) return;
  list.innerHTML = Object.entries(DB.progress)
    .map(([k,v])=>`<li>${k} <progress value="${v}" max="100"></progress> ${v}%</li>`).join('');
}
renderProgress();

