// ============================================
// Project Aurora - Advanced JavaScript
// High-Performance Task Management
// ============================================

// ============================================
// STATE MANAGEMENT
// ============================================
class TaskManager {
    constructor() {
        this.STORAGE_KEY = 'projectAuroraTasks';
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.init();
    }

    // ============================================
    // INITIALIZATION
    // ============================================
    init() {
        this.cacheDOMElements();
        this.attachEventListeners();
        this.render();
    }

    cacheDOMElements() {
        // Form Elements
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.addBtn = document.getElementById('addBtn');
        this.errorMessage = document.getElementById('errorMessage');

        // Filter & Sort Elements
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.sortBtn = document.getElementById('sortByPriority');

        // Task List Elements
        this.activeTasksList = document.getElementById('activeTasksList');
        this.completedTasksList = document.getElementById('completedTasksList');
        this.activeCount = document.getElementById('activeCount');
        this.completedCount = document.getElementById('completedCount');
    }

    attachEventListeners() {
        // Form Submission
        this.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Filter Buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.currentTarget.dataset.filter);
            });
        });

        // Sort Button
        this.sortBtn.addEventListener('click', () => {
            this.sortByPriority();
        });

        // Input Validation - Remove error on input
        this.taskInput.addEventListener('input', () => {
            this.clearError();
        });
    }

    // ============================================
    // LOCAL STORAGE OPERATIONS
    // ============================================
    loadTasks() {
        try {
            const tasksJSON = localStorage.getItem(this.STORAGE_KEY);
            const tasks = tasksJSON ? JSON.parse(tasksJSON) : [];
            console.log('📥 Loaded tasks from localStorage:', tasks.length);
            return tasks;
        } catch (error) {
            console.error('❌ Error loading tasks:', error);
            return [];
        }
    }

    saveTasks() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
            console.log('✅ Tasks saved to localStorage:', this.tasks.length);
        } catch (error) {
            console.error('❌ Error saving tasks:', error);
            // Fallback: Check if localStorage is available
            if (typeof Storage === 'undefined') {
                alert('localStorage is not supported in your browser');
            }
        }
    }

    // ============================================
    // CRUD OPERATIONS
    // ============================================
    
    // CREATE - Add Task
    addTask() {
        const text = this.taskInput.value.trim();
        const priority = parseInt(this.prioritySelect.value);

        // Input Validation & Sanitization
        if (!this.validateInput(text)) {
            return;
        }

        // Sanitize input - escape HTML
        const sanitizedText = this.sanitizeInput(text);

        // Create task object
        const task = {
            id: Date.now(), // Unique time-based ID
            text: sanitizedText,
            completed: false,
            priority: priority,
            createdAt: Date.now()
        };

        // Add to tasks array
        this.tasks.unshift(task); // Add to beginning for newest first

        // Save and render
        this.saveTasks();
        this.render();

        // Clear form
        this.taskInput.value = '';
        this.prioritySelect.value = '2'; // Reset to medium
        this.taskInput.focus();

        // Success feedback
        this.showSuccessFeedback();
    }

    // READ - Get tasks (handled in render)

    // UPDATE - Edit Task
    updateTask(id, newText) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            const sanitizedText = this.sanitizeInput(newText.trim());
            if (sanitizedText) {
                task.text = sanitizedText;
                this.saveTasks();
                this.render();
            }
        }
    }

    // UPDATE - Toggle Complete
    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    // DELETE - Remove Task
    deleteTask(id) {
        // Find the task element for animation
        const taskElement = document.querySelector(`[data-task-id="${id}"]`);
        
        if (taskElement) {
            // Add deleting class for animation
            taskElement.classList.add('deleting');
            
            // Wait for animation to complete before removing from DOM
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== id);
                this.saveTasks();
                this.render();
            }, 400); // Match animation duration
        }
    }

    // ============================================
    // VALIDATION & SANITIZATION
    // ============================================
    validateInput(text) {
        if (!text || text.length === 0) {
            this.showError('Please enter a task');
            return false;
        }

        if (text.length > 500) {
            this.showError('Task is too long (max 500 characters)');
            return false;
        }

        return true;
    }

    sanitizeInput(text) {
        // Create a temporary div to escape HTML
        const temp = document.createElement('div');
        temp.textContent = text;
        return temp.innerHTML;
    }

    showError(message) {
        this.taskInput.classList.add('error');
        this.errorMessage.textContent = message;
        this.errorMessage.classList.add('show');

        // Auto-hide error after 3 seconds
        setTimeout(() => {
            this.clearError();
        }, 3000);
    }

    clearError() {
        this.taskInput.classList.remove('error');
        this.errorMessage.classList.remove('show');
    }

    showSuccessFeedback() {
        // Subtle success animation on add button
        this.addBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.addBtn.style.transform = '';
        }, 200);
    }

    // ============================================
    // FILTERING & SORTING
    // ============================================
    setFilter(filter) {
        this.currentFilter = filter;

        // Update active filter button
        this.filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });

        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }

    sortByPriority() {
        // Sort tasks by priority (1=High, 2=Medium, 3=Low)
        this.tasks.sort((a, b) => a.priority - b.priority);
        this.saveTasks();
        this.render();

        // Visual feedback
        this.sortBtn.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            this.sortBtn.style.transform = '';
        }, 300);
    }

    // ============================================
    // RENDERING - OPTIMIZED DOM MANIPULATION
    // ============================================
    render() {
        // Clear existing lists
        this.activeTasksList.innerHTML = '';
        this.completedTasksList.innerHTML = '';

        // Get filtered tasks
        const filteredTasks = this.getFilteredTasks();

        // Separate into active and completed
        const activeTasks = filteredTasks.filter(t => !t.completed);
        const completedTasks = filteredTasks.filter(t => t.completed);

        // Render active tasks
        activeTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.activeTasksList.appendChild(taskElement);
        });

        // Render completed tasks
        completedTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.completedTasksList.appendChild(taskElement);
        });

        // Update counts
        this.updateCounts(activeTasks.length, completedTasks.length);

        // Show empty state if no tasks
        this.showEmptyState();
    }

    createTaskElement(task) {
        // Create task item container
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.taskId = task.id;

        // Create checkbox wrapper
        const checkboxWrapper = document.createElement('div');
        checkboxWrapper.className = 'task-checkbox-wrapper';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => {
            this.toggleComplete(task.id);
        });

        checkboxWrapper.appendChild(checkbox);

        // Create content wrapper
        const content = document.createElement('div');
        content.className = 'task-content';

        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text;

        // Create meta info
        const meta = document.createElement('div');
        meta.className = 'task-meta';

        // Priority badge
        const priority = document.createElement('span');
        priority.className = `task-priority priority-${task.priority}`;
        priority.innerHTML = `
            <i class="fas fa-flag"></i>
            ${this.getPriorityText(task.priority)}
        `;

        // Date stamp
        const date = document.createElement('span');
        date.className = 'task-date';
        date.innerHTML = `
            <i class="far fa-calendar"></i>
            ${this.formatDate(task.createdAt)}
        `;

        meta.appendChild(priority);
        meta.appendChild(date);

        content.appendChild(textSpan);
        content.appendChild(meta);

        // Create actions
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        // Edit button
        const editBtn = document.createElement('button');
        editBtn.className = 'task-btn edit-btn';
        editBtn.innerHTML = '<i class="fas fa-edit"></i>';
        editBtn.title = 'Edit task';
        editBtn.addEventListener('click', () => {
            this.enableEdit(taskItem, task);
        });

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-btn delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.title = 'Delete task';
        deleteBtn.addEventListener('click', () => {
            this.deleteTask(task.id);
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        // Assemble task item
        taskItem.appendChild(checkboxWrapper);
        taskItem.appendChild(content);
        taskItem.appendChild(actions);

        return taskItem;
    }

    enableEdit(taskElement, task) {
        const textSpan = taskElement.querySelector('.task-text');
        const currentText = textSpan.textContent;

        // Create input element
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-edit-input';
        input.value = currentText;

        // Replace text with input
        textSpan.replaceWith(input);
        input.focus();
        input.select();

        // Handle save
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText && newText !== currentText) {
                this.updateTask(task.id, newText);
            } else {
                // Restore original if empty or unchanged
                this.render();
            }
        };

        // Save on blur or Enter
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            }
        });

        // Cancel on Escape
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.render();
            }
        });
    }

    updateCounts(activeCount, completedCount) {
        this.activeCount.textContent = activeCount;
        this.completedCount.textContent = completedCount;
    }

    showEmptyState() {
        if (this.activeTasksList.children.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-inbox" style="font-size: 3rem; opacity: 0.3; margin-bottom: 1rem;"></i>
                <p style="color: var(--text-muted); font-size: var(--font-size-sm);">No active tasks</p>
            `;
            emptyState.style.textAlign = 'center';
            emptyState.style.padding = '2rem';
            this.activeTasksList.appendChild(emptyState);
        }

        if (this.completedTasksList.children.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-check-circle" style="font-size: 3rem; opacity: 0.3; margin-bottom: 1rem;"></i>
                <p style="color: var(--text-muted); font-size: var(--font-size-sm);">No completed tasks</p>
            `;
            emptyState.style.textAlign = 'center';
            emptyState.style.padding = '2rem';
            this.completedTasksList.appendChild(emptyState);
        }
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    getPriorityText(priority) {
        switch (priority) {
            case 1:
                return 'High';
            case 2:
                return 'Medium';
            case 3:
                return 'Low';
            default:
                return 'Medium';
        }
    }

    formatDate(timestamp) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Check localStorage availability
    if (typeof Storage === 'undefined') {
        console.error('❌ localStorage is not supported');
        alert('Your browser does not support localStorage. Tasks will not be saved.');
    }

    // Initialize Task Manager
    window.taskManager = new TaskManager();

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K to focus input
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('taskInput').focus();
        }
    });

    // Log initialization
    console.log('%c🌟 Project Aurora Initialized', 'color: #a855f7; font-size: 16px; font-weight: bold;');
    console.log(`%c📊 Loaded ${window.taskManager.tasks.length} tasks from storage`, 'color: #3b82f6;');
    console.log(`%c🔑 Storage Key: projectAuroraTasks`, 'color: #10b981;');
    
    // Test localStorage
    try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        console.log('%c✅ localStorage is working correctly', 'color: #10b981;');
    } catch (e) {
        console.error('%c❌ localStorage test failed:', 'color: #ef4444;', e);
    }
});

// ============================================
// PERFORMANCE MONITORING (Optional)
// ============================================
if ('performance' in window) {
    window.addEventListener('load', () => {
        const perfData = performance.timing;
        const loadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`%c⚡ Page loaded in ${loadTime}ms`, 'color: #10b981;');
    });
}
