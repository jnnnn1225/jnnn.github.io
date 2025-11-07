// 作業管理系統 - 模組化實作
class AssignmentManager {
  // 私有屬性
  #DB_KEY = 'assign';
  #config = {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['.pdf', '.doc', '.docx', '.zip'],
    debounceDelay: 300
  };
  
  constructor() {
    this.DB = this.#initDB();
    this.elements = this.#cacheElements();
    this.#bindEvents();
  }

  // 初始化資料庫
  #initDB() {
    try {
      const data = JSON.parse(localStorage.getItem(this.#DB_KEY) || '[]');
      return {
        assign: Array.isArray(data) ? data : []
      };
    } catch {
      console.warn('資料庫初始化失敗，建立空資料集');
      return { assign: [] };
    }
  }

  // 快取 DOM 元素
  #cacheElements() {
    return {
      form: document.getElementById('assignForm'),
      fileInput: document.getElementById('assignFile'),
      noteInput: document.getElementById('assignNote'),
      courseSelect: document.getElementById('assignCourse'),
      list: document.getElementById('assignList')
    };
  }

  // 綁定事件
  #bindEvents() {
    // 表單提交
    this.elements.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.#handleSubmit();
    });

    // 事件委託：刪除按鈕
    this.elements.list?.addEventListener('click', (e) => {
      if (e.target.classList.contains('delete-btn')) {
        const id = e.target.closest('.assignment-item')?.dataset?.id;
        if (id) this.#deleteAssignment(id);
      }
    });

    // 課程篩選變更
    this.elements.courseSelect?.addEventListener('change', this.#debounce(() => {
      this.renderList(this.elements.courseSelect.value);
    }));
  }

  // 防抖函式
  #debounce(func, delay = this.#config.debounceDelay) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), delay);
    };
  }

  // 處理表單提交
  async #handleSubmit() {
    try {
      const formData = this.#validateForm();
      if (!formData) return;

      const assignment = this.#createAssignment(formData);
      await this.#saveAssignment(assignment);
      
      this.#resetForm();
      this.renderList(formData.courseId);
      this.#showNotification('作業上傳成功！', 'success');
    } catch (error) {
      console.error('提交失敗:', error);
      this.#showNotification(error.message || '上傳失敗，請稍後再試', 'error');
    }
  }

  // 表單驗證
  #validateForm() {
    const { fileInput, noteInput, courseSelect } = this.elements;
    
    if (!fileInput?.files?.length) {
      this.#showNotification('請選擇要上傳的檔案', 'warning');
      return null;
    }

    const file = fileInput.files[0];
    
    // 檔案大小驗證
    if (file.size > this.#config.maxFileSize) {
      this.#showNotification(`檔案超過 ${this.#config.maxFileSize / 1024 / 1024}MB 限制`, 'error');
      return null;
    }

    // 檔案類型驗證
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!this.#config.allowedTypes.includes(ext)) {
      this.#showNotification(`不支援的檔案類型，僅允許: ${this.#config.allowedTypes.join(', ')}`, 'error');
      return null;
    }

    return {
      file: file.name,
      note: noteInput?.value?.trim() || '',
      courseId: courseSelect?.value || 'default'
    };
  }

  // 建立作業物件
  #createAssignment({ file, note, courseId }) {
    return {
      id: this.#generateId(),
      courseId,
      file: this.#sanitize(file),
      note: this.#sanitize(note || '無備註'),
      date: new Date().toISOString(),
      timestamp: Date.now()
    };
  }

  // 非同步儲存
  async #saveAssignment(assignment) {
    return new Promise((resolve, reject) => {
      try {
        this.DB.assign.push(assignment);
        localStorage.setItem(this.#DB_KEY, JSON.stringify(this.DB.assign));
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  // 刪除作業
  async #deleteAssignment(id) {
    if (!confirm('確定要刪除此作業嗎？')) return;

    try {
      const index = this.DB.assign.findIndex(a => a.id === id);
      if (index === -1) throw new Error('作業不存在');

      this.DB.assign.splice(index, 1);
      localStorage.setItem(this.#DB_KEY, JSON.stringify(this.DB.assign));
      
      this.renderList();
      this.#showNotification('作業已刪除', 'success');
    } catch (error) {
      console.error('刪除失敗:', error);
      this.#showNotification('刪除失敗，請稍後再試', 'error');
    }
  }

  // 重置表單
  #resetForm() {
    this.elements.form?.reset();
    // 觸發自定義事件
    this.elements.form?.dispatchEvent(new Event('reset'));
  }

  // 生成唯一 ID
  #generateId() {
    return `${Date.now().toString(36)}-${crypto?.randomUUID?.() || Math.random().toString(36).slice(2)}`;
  }

  // 輸入清理（防止 XSS）
  #sanitize(input) {
    if (typeof input !== 'string') return '';
    
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  // 顯示通知
  #showNotification(message, type = 'info') {
    // 可替換為更進階的通知系統
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 24px;
      border-radius: 4px;
      color: white;
      font-weight: 500;
      z-index: 1000;
      animation: slideIn 0.3s ease;
      ${this.#getNotificationColor(type)}
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  }

  #getNotificationColor(type) {
    const colors = {
      success: 'background: #10b981;',
      error: 'background: #ef4444;',
      warning: 'background: #f59e0b;',
      info: 'background: #3b82f6;'
    };
    return colors[type] || colors.info;
  }

  // 公開方法：渲染列表
  renderList(courseId = null) {
    const { list } = this.elements;
    if (!list) return;

    try {
      let assignments = [...this.DB.assign];
      
      if (courseId && courseId !== 'default') {
        assignments = assignments.filter(a => a.courseId === courseId);
      }

      assignments.sort((a, b) => b.timestamp - a.timestamp);

      list.innerHTML = assignments.length 
        ? assignments.map(a => this.#renderItem(a)).join('')
        : '<li class="no-data">暫無作業資料</li>';
    } catch (error) {
      console.error('渲染失敗:', error);
      list.innerHTML = '<li class="error">載入資料時發生錯誤</li>';
    }
  }

  // 渲染單個項目
  #renderItem(assignment) {
    return `
      <li class="assignment-item" data-id="${assignment.id}">
        <div class="assignment-header">
          <time class="assignment-date">${this.#formatDate(assignment.date)}</time>
          <span class="assignment-course">${this.#getCourseName(assignment.courseId)}</span>
        </div>
        <div class="assignment-content">
          <strong class="assignment-file">${assignment.file}</strong>
          ${assignment.note !== '無備註' ? `<span class="assignment-note">${assignment.note}</span>` : ''}
        </div>
        <button class="delete-btn" title="刪除作業" aria-label="刪除作業">×</button>
      </li>
    `;
  }

  // 格式化日期
  #formatDate(dateString) {
    try {
      return new Date(dateString).toLocaleDateString('zh-TW', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  // 取得課程名稱
  #getCourseName(courseId) {
    const courseMap = {
      'python': 'Python程式設計',
      'javascript': 'JavaScript開發',
      'default': '一般課程'
    };
    return courseMap[courseId] || courseId || '未知課程';
  }

  // 載入範例資料（開發用）
  loadSampleData() {
    const samples = [
      {
        courseId: 'python',
        file: 'hw1_python基礎.pdf',
        note: '變數與資料型態練習'
      },
      {
        courseId: 'javascript',
        file: 'project1.zip',
        note: '待辦事項應用程式'
      }
    ];

    samples.forEach(sample => {
      this.DB.assign.push({
        ...sample,
        id: this.#generateId(),
        date: new Date().toISOString(),
        timestamp: Date.now()
      });
    });

    this.#saveAssignments();
    this.renderList();
  }

  // 批次儲存
  #saveAssignments() {
    localStorage.setItem(this.#DB_KEY, JSON.stringify(this.DB.assign));
  }
}

// 初始化應用
const assignmentManager = new AssignmentManager();

// 全域 API（如需外部呼叫）
window.AssignmentAPI = {
  render: (courseId) => assignmentManager.renderList(courseId),
  refresh: () => assignmentManager.renderList(),
  addSample: () => assignmentManager.loadSampleData()
};

// 開發模式檢測
if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
  console.info('開發模式已啟用，可使用 AssignmentAPI.addSample() 載入測試資料');
}

// 添加 CSS 動畫
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  .assignment-item { transition: opacity 0.3s; }
  .assignment-item:hover { opacity: 0.8; }
`;
document.head.appendChild(style);