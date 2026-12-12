class TaskManager {
    static TASKS_STORAGE_KEY = 'tasks';
    static CURRENT_ID_STORAGE_KEY = 'currentId';
    static LEGACY_TASKS_STORAGE_KEY = 'taskPlannerTasks';

    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
    }

    addTask(name, description, dueDate, status = 'PORHACER', category = 'Urgente') {
        this.currentId++;

        const task = {
            id: this.currentId,
            name,
            description,
            dueDate,
            category,
            status
        };

        this.tasks.push(task);
        return task;
    }

    setTaskStatus(taskId, status) {
        let taskFound = false;

        for (let task of this.tasks) {
            if (task.id === taskId) {
                task.status = status;
                taskFound = true;
                break;
            }
        }

        return taskFound;
    }

    updateTask(taskId, { name, description, dueDate, category }) {
        const task = this.tasks.find(function (currentTask) {
            return Number(currentTask.id) === Number(taskId);
        });

        if (!task) return false;

        task.name = name;
        task.description = description;
        task.dueDate = dueDate;
        task.category = category;
        if (task.status !== 'COMPLETADA') {
            task.status = dueDate < TaskManager.getTodayDate() ? 'VENCIDA' : 'PORHACER';
        }
        return true;
    }

    updateOverdueTasks(today = TaskManager.getTodayDate()) {
        let hasChanges = false;

        this.tasks.forEach(function (task) {
            if (task.status === 'COMPLETADA') return;

            if (task.dueDate < today && task.status !== 'VENCIDA') {
                task.status = 'VENCIDA';
                hasChanges = true;
            } else if (task.dueDate >= today && task.status === 'VENCIDA') {
                task.status = 'PORHACER';
                hasChanges = true;
            }
        });

        return hasChanges;
    }

    static getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    deleteTask(taskId) {
        const idToNumber = Number(taskId);
        const newTasks = [];

        for (let currentTask of this.tasks) {
            if (currentTask.id !== idToNumber) {
                newTasks.push(currentTask);
            }
        }

        this.tasks = newTasks;
        return true;
    }

    save() {
        localStorage.setItem(TaskManager.TASKS_STORAGE_KEY, JSON.stringify(this.tasks));
        localStorage.setItem(TaskManager.CURRENT_ID_STORAGE_KEY, String(this.currentId));
    }

    load() {
        let tasksJson = localStorage.getItem(TaskManager.TASKS_STORAGE_KEY);
        if (tasksJson === null) {
            tasksJson = localStorage.getItem(TaskManager.LEGACY_TASKS_STORAGE_KEY);
        }

        if (tasksJson) {
            try {
                const tasks = JSON.parse(tasksJson);
                if (!Array.isArray(tasks)) throw new TypeError('Las tareas guardadas no son un arreglo.');
                this.tasks = tasks;
            } catch (error) {
                console.error('No fue posible cargar las tareas guardadas.', error);
                this.tasks = [];
            }
        }

        const currentId = localStorage.getItem(TaskManager.CURRENT_ID_STORAGE_KEY);
        const highestTaskId = this.tasks.reduce(function (highestId, task) {
            return Math.max(highestId, Number(task.id) || 0);
        }, 0);
        if (currentId !== null && currentId !== '') {
            this.currentId = Math.max(Number(currentId) || 0, highestTaskId);
        } else {
            this.currentId = highestTaskId;
        }

        this.updateOverdueTasks();

        if (tasksJson !== null) {
            this.save();
        }

        return this.tasks;
    }

    render() {
        if (typeof renderizarTareas === 'function') {
            renderizarTareas();
        }
    }
}
