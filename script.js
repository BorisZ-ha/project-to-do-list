const todoInput = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const addButton = document.getElementById('add-btn');
const sortButton = document.getElementById('sort-btn');
const themeToggle = document.getElementById('theme-toggle');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('#filter-all, #filter-active, #filter-completed');
const storedTask = localStorage.getItem('task');

let tasks = storedTask ? JSON.parse(storedTask) : [];
let currentFilter = 'all';
let isSorted = false;
let sortDirection = 'asc'; 

function addTasks() {
    const text = todoInput.value;
    const date = dateInput.value;

    if (text === '') {
        return;
    }

    const newTasks = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false
    };
    tasks.push(newTasks);

    todoInput.value = '';
    dateInput.value = '';

    renderTasks(false);  
    saveTasks();
}

function renderTasks(sort = false) {
    todoList.innerHTML = '';
    let filteredTasks = tasks;
    
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => task.completed === false);
    }
    else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed === true);
    }
    
    let displayTasks = [...filteredTasks];
    
    if (sort || isSorted) {
        displayTasks.sort((a, b) => {
            const dateA = a.date || '';
            const dateB = b.date || '';
            
            if (!dateA) return 1;
            if (!dateB) return -1;
            
            const comparison = dateA.localeCompare(dateB);
           
            return sortDirection === 'desc' ? -comparison : comparison;
        });
    }
    
    displayTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';

        if (task.completed) {
            li.classList.add('completed');
        }

        li.innerHTML =
            ` <div class="task-content">
            <input type="checkbox" 
                   ${task.completed ? 'checked' : ''} 
                   onclick="toggleTask(${task.id})">
            
            <div class="task-info">
                <span>${task.text}</span>
                <span class="task-date">${task.date ? task.date : ''}</span>
            </div>
        </div>
        
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button> `;

        todoList.appendChild(li);
    });
}

function saveTasks() {
    localStorage.setItem('task', JSON.stringify(tasks));
}

function toggleTask(id) {
    const taskItem = tasks.find(t => t.id === id);
    if (taskItem) {
        taskItem.completed = !taskItem.completed;
        renderTasks(false);  
        saveTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks(false);  
    saveTasks();
}

renderTasks();

// Event listeners
addButton.addEventListener('click', addTasks);
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});


document.getElementById('filter-all').classList.add('active');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        if (button.id === 'filter-all') {
            currentFilter = 'all';
        } else if (button.id === 'filter-active') {
            currentFilter = 'active';
        } else if (button.id === 'filter-completed') {
            currentFilter = 'completed';
        }
        renderTasks(false);  
    });
});

sortButton.addEventListener('click', () => {
    if (!isSorted) {
       
        isSorted = true;
        sortDirection = 'asc';
    } else {
       
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    }
    sortButton.style.opacity = isSorted ? '1' : '0.6';
    renderTasks();
});

async function fetchInitialTasks() {
    if (tasks.length > 0) return;

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
        const data = await response.json();
        const apiTasks = data.map(item => {
            return {
                id: item.id,
                text: item.title,
                date: '31-12-2023',
                completed: item.completed
            };
        });
        tasks = apiTasks;
        saveTasks();
        renderTasks();
    }
    catch (error) {
        console.error('Error loading tasks:', error);
    }
    
}
fetchInitialTasks();


