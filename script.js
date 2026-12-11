
// ToDoの追加・完了・削除
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dateInput = document.getElementById('todo-date');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const calendarGrid = document.getElementById('calendar-grid');
const currentMonthLabel = document.getElementById('current-month');

const prevMonthButton = document.getElementById('prev-month');
const nextMonthButton = document.getElementById('next-month');

// 日付をYYYY-MM-DD形式にする
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// 今日の日付
const today = new Date();
const todayString = formatDate(today);

// 初期設定
dateInput.value = todayString;

let todos = loadTodos();

let currentDate = new Date(
  today.getFullYear(),
  today.getMonth(),
  1
);

let selectedDate = todayString;

// 初期表示
render();


// ToDo追加
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const todoDate = dateInput.value || null;

  todos.push({
    id: crypto.randomUUID(),
    text,
    completed: false,
    date: todoDate
  });

  input.value = '';

  saveAndRender();

  input.focus();
});


// 前の月へ移動
prevMonthButton.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});


// 次の月へ移動
nextMonthButton.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});


// localStorageから読み込み
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}


// 保存して再描画
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}


// 全体の描画
function render() {
  renderTodoList();
  renderCalendar();
}


// ToDo一覧の描画
function renderTodoList() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');

    item.className =
      'todo-item' + (todo.completed ? ' completed' : '');

    // 完了チェックボックス
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    // ToDoの文字
    const content = document.createElement('div');
    content.className = 'todo-content';

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    content.append(text);

    // 日付表示
    if (todo.date) {
      const dateLabel = document.createElement('span');

      dateLabel.className = 'todo-date-label';
      dateLabel.textContent = todo.date;

      content.append(dateLabel);
    }

    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除する';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();
    });

    item.append(check, content, deleteButton);

    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}


// カレンダーの描画
function renderCalendar() {
  calendarGrid.replaceChildren();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // 月の表示
  currentMonthLabel.textContent =
    `${year}年${month + 1}月`;

  // 月の最初の日と最後の日
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // カレンダーの開始日（日曜日）
  const startDate = new Date(
    year,
    month,
    1 - firstDay.getDay()
  );

  // 必要な週数を計算
  const totalDays = Math.ceil(
    (firstDay.getDay() + lastDay.getDate()) / 7
  ) * 7;

  for (let i = 0; i < totalDays; i++) {
    const date = new Date(startDate);

    date.setDate(startDate.getDate() + i);

    const dateString = formatDate(date);

    const dayButton = document.createElement('button');

    dayButton.type = 'button';
    dayButton.className = 'calendar-day';

    // 前月・翌月の日付
    if (date.getMonth() !== month) {
      dayButton.classList.add('other-month');
    }

    // 今日
    if (dateString === todayString) {
      dayButton.classList.add('today');
    }

    // 選択中の日付
    if (dateString === selectedDate) {
      dayButton.classList.add('selected');
    }

    dayButton.setAttribute(
      'aria-label',
      `${year}年${date.getMonth() + 1}月${date.getDate()}日`
    );

    // 日付の数字
    const dayNumber = document.createElement('span');

    dayNumber.className = 'day-number';
    dayNumber.textContent = date.getDate();

    dayButton.append(dayNumber);

    // その日のToDoを取得
    const dayTodos = todos.filter(
      todo => todo.date === dateString
    );

    // ToDoをカレンダー内に表示
    for (const todo of dayTodos.slice(0, 3)) {
      const task = document.createElement('span');

      task.className =
        'calendar-task' +
        (todo.completed ? ' completed-task' : '');

      task.textContent = todo.text;

      dayButton.append(task);
    }

    // 4件以上ある場合
    if (dayTodos.length > 3) {
      const more = document.createElement('span');

      more.className = 'calendar-task';
      more.textContent = `ほか ${dayTodos.length - 3}件`;

      dayButton.append(more);
    }

    // 日付を選択
    dayButton.addEventListener('click', () => {
      selectedDate = dateString;

      // ToDo追加フォームの日付欄にも反映
      dateInput.value = dateString;

      currentDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        1
      );

      renderCalendar();
    });

    calendarGrid.append(dayButton);
  }
}
