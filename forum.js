function renderForum(courseId){
  const list = document.getElementById('forumList');
  if(!list) return;
  list.innerHTML = DB.forum.filter(p=>p.courseId===courseId)
    .map((p,i)=>`
      <article>
        <h4>${p.title}</h4>
        <p>${p.body}</p>
        <small>${p.user} · ${p.date}</small>
      </article>`).join('');
}
