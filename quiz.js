const quizData = [
  {q:'下列何者為正確變數？', options:['my_var','2myVar','my-Var'], correct:'my_var'},
  {q:'Python 註解符號？', options:['#','//','/* */'], correct:'#'}
];

function renderQuiz(){
  const form = document.getElementById('quizForm');
  if(!form) return;
  form.innerHTML = quizData.map((item,i)=>`
    <fieldset>
      <legend>${i+1}. ${item.q}</legend>
      ${item.options.map(o=>`<label><input type="radio" name="q${i}" value="${o}" required>${o}</label>`).join('')}
    </fieldset>
  `).join('')+ '<button type="submit" class="btn btn-primary">提交</button>';
}

document.getElementById('quizForm')?.addEventListener('submit', e=>{
  e.preventDefault();
  let score=0;
  quizData.forEach((item,i)=>{
    const ans = e.target[`q${i}`].value;
    if(ans===item.correct) score++;
  });
  alert(`測驗完成！得分 ${score}/${quizData.length}`);
});
renderQuiz();
