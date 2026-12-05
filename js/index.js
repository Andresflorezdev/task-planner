const taskManager = new TaskManager();

// Tareas de prueba existentes: se conservan y se cargan en TaskManager.
const tareasIniciales = [
    {
        nombre: "Rediseño de interfaz de usuario",
        descripcion: "Actualizar los componentes visuales del dashboard principal según la nueva guía de estilos.",
        fechaAnterior: "2026-10-15",
        fecha: "2026-12-01",
        categoria: "Urgente"
    },
    {
        nombre: "Integración de API REST",
        descripcion: "Configurar los endpoints de autenticación y consumo de datos con tokens seguros de acceso.",
        fechaAnterior: "2026-10-16",
        fecha: "2026-12-02",
        categoria: "Estudio"
    },
    {
        nombre: "Optimización de consultas",
        descripcion: "Revisar peticiones lentas en la base de datos y optimizar la carga para mejorar tiempos de respuesta.",
        fechaAnterior: "2026-10-18",
        fecha: "2026-12-20",
        categoria: "Urgente"
    },
    {
        nombre: "Implementación de autenticación",
        descripcion: "Desarrollar el módulo de inicio de sesión y registro de usuarios con validación de credenciales.",
        fechaAnterior: "2026-10-20",
        fecha: "2026-12-24",
        categoria: "Urgente"
    },
    {
        nombre: "Documentación del proyecto",
        descripcion: "Elaborar la documentación técnica del sistema, incluyendo funcionalidades, endpoints y estructura del proyecto.",
        fechaAnterior: "2026-10-22",
        fecha: "2026-12-29",
        categoria: "Trabajo"
    },
    {
        nombre: "Pruebas funcionales del sistema",
        descripcion: "Ejecutar casos de prueba para verificar el funcionamiento de los módulos y registrar posibles defectos.",
        fechaAnterior: "2026-10-24",
        fecha: "2027-01-05",
        categoria: "Estudio"
    }
];

function loadInitialTasks() {
    tareasIniciales.forEach(function (tarea) {
        taskManager.addTask(
            tarea.nombre,
            tarea.descripcion,
            tarea.fecha,
            'PORHACER',
            tarea.categoria
        );
    });
}

function migrarFechasDeTareasDePrueba() {
    let huboCambios = false;

    tareasIniciales.forEach(function (tareaInicial) {
        const tareaGuardada = taskManager.tasks.find(function (tarea) {
            return tarea.name === tareaInicial.nombre && tarea.dueDate === tareaInicial.fechaAnterior;
        });

        if (tareaGuardada) {
            tareaGuardada.dueDate = tareaInicial.fecha;
            huboCambios = true;
        }
    });

    if (huboCambios) {
        taskManager.updateOverdueTasks();
        taskManager.save();
    }
}

taskManager.load();
migrarFechasDeTareasDePrueba();

if (taskManager.tasks.length === 0
    && localStorage.getItem(TaskManager.TASKS_STORAGE_KEY) === null
    && localStorage.getItem(TaskManager.LEGACY_TASKS_STORAGE_KEY) === null) {
    loadInitialTasks();
    taskManager.save();
}

document.getElementById('currentYear').textContent = new Date().getFullYear();

console.info('Tareas cargadas en TaskManager:');
console.table(taskManager.tasks);
