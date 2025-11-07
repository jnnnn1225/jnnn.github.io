const DB = {
  courses: [
    {id:'python', name:'Python 入門', hours:6, level:'初階'},
    {id:'uiux', name:'UI/UX 設計思維', hours:8, level:'中階'},
    {id:'data', name:'資料分析實戰', hours:10, level:'進階'},
    {id:'js', name:'JavaScript 基礎', hours:5, level:'初階'},
    {id:'ml', name:'機器學習入門', hours:12, level:'進階'}
  ],
  progress: JSON.parse(localStorage.getItem('progress')) || {
    python: 85,
    uiux: 60,
    data: 30,
    js: 0,
    ml: 0
  },
  assign: JSON.parse(localStorage.getItem('assign')) || [],
  forum: JSON.parse(localStorage.getItem('forum')) || [],
  quizHistory: JSON.parse(localStorage.getItem('quizHistory')) || []
};
