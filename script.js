// 任务数据结构：{ id, text, completed }
let tasks = [];

// 当前筛选状态：'all', 'pending', 'completed'
let currentFilter = 'all';

// DOM 元素
const taskListEl = document.getElementById('taskList');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// 从 localStorage 加载数据
function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    } else {
        // 示例初始数据
        tasks = [
            { id: 1, text: '学习 JavaScript', completed: false },
            { id: 2, text: '完成待办项目', completed: true }
        ];
    }
    render();
}

// 保存到 localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 根据当前筛选获取要显示的任务
function getFilteredTasks() {
    if (currentFilter === 'pending') {
        return tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        return tasks.filter(task => task.completed);
    }
    return tasks; // 'all'
}

// 渲染任务列表
function render() {
    const filtered = getFilteredTasks();
    if (filtered.length === 0) {
        taskListEl.innerHTML = '<li class="task-item" style="justify-content:center;color:#aaa;">暂无任务</li>';
        return;
    }

    taskListEl.innerHTML = filtered.map(task => `
        <li class="task-item" data-id="${task.id}">
            <input type="checkbox" class="task-check" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            <button class="task-edit">✏️</button>
            <button class="task-delete">🗑️</button>
        </li>
    `).join('');

    // 绑定事件（事件委托方式，在父级监听）
    // 注意：编辑按钮会触发编辑模式，需要在后面单独处理
    // 我们会在全局监听，但为了清晰，先添加事件委托
}

// 辅助函数：防止 XSS
function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}
// 添加任务
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('请输入任务内容');
        return;
    }
    const newId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
    tasks.push({
        id: newId,
        text: text,
        completed: false
    });
    saveTasks();
    taskInput.value = '';
    render();
}

// 删除任务
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    render();
}

// 切换完成状态
function toggleComplete(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        render();
    }
}

// 事件委托监听（在任务列表上）
taskListEl.addEventListener('click', (e) => {
    const target = e.target;
    const li = target.closest('.task-item');
    if (!li) return;
    const taskId = parseInt(li.dataset.id);

    if (target.classList.contains('task-delete')) {
        deleteTask(taskId);
    } else if (target.classList.contains('task-check')) {
        toggleComplete(taskId);
    } else if (target.classList.contains('task-edit')) {
        // 编辑功能稍后单独实现
        editTask(taskId);
    }
});

// 添加按钮监听
addBtn.addEventListener('click', addTask);
// 按回车添加
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// 初始化
loadTasks();
// 编辑任务
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    // 找到当前显示的任务项（注意筛选可能隐藏了某些任务，但我们只在当前显示的项上编辑）
    const li = document.querySelector(`.task-item[data-id='${id}']`);
    const textSpan = li.querySelector('.task-text');
    const currentText = task.text;

    // 创建输入框
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;
    input.className = 'edit-input';

    // 替换 span 为 input
    textSpan.replaceWith(input);
    input.focus();

    // 保存编辑的函数
    function saveEdit() {
        const newText = input.value.trim();
        if (newText !== '') {
            task.text = newText;
            saveTasks();
        }
        render(); // 重新渲染整个列表
    }

    // 按回车保存
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
    });
    // 失去焦点时保存
    input.addEventListener('blur', saveEdit);
}
function setFilter(filter) {
    currentFilter = filter;
    // 更新按钮样式
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    render();
}

// 绑定筛选按钮
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});