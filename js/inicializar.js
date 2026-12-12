// js/inicializar.js
// Módulo para cargar e inicializar tema y modales de la aplicación

const THEME_STORAGE_KEY = 'taskPlannerTheme';

function aplicarTema(tema) {
    const esClaro = tema === 'light';
    document.documentElement.setAttribute('data-theme', tema);
    document.documentElement.setAttribute('data-bs-theme', tema);

    const themeSwitch = document.querySelector('#themeSwitch');
    const themeSwitchLabel = document.querySelector('#themeSwitchLabel');

    if (themeSwitch) {
        themeSwitch.checked = esClaro;
    }

    if (themeSwitchLabel) {
        if (esClaro) {
            themeSwitchLabel.innerHTML = '<i class="bi bi-sun"></i><span>Claro</span>';
        } else {
            themeSwitchLabel.innerHTML = '<i class="bi bi-moon-stars"></i><span>Oscuro</span>';
        }
    }
}

export function inicializarTema() {
    const temaGuardado = localStorage.getItem(THEME_STORAGE_KEY);
    let temaInicial = 'dark';
    if (temaGuardado === 'light') {
        temaInicial = 'light';
    }
    aplicarTema(temaInicial);

    const themeSwitch = document.querySelector('#themeSwitch');
    if (themeSwitch) {
        themeSwitch.addEventListener('change', function () {
            let nuevoTema = 'dark';
            if (themeSwitch.checked) {
                nuevoTema = 'light';
            }
            aplicarTema(nuevoTema);
            localStorage.setItem(THEME_STORAGE_KEY, nuevoTema);
        });
    }
}

const CONSEJOS_DEL_DIA = [
    'Organiza tu tiempo, alcanza tus metas.',
    'Divide una tarea grande en pasos pequeños y empieza por el primero.',
    'Completa lo más importante antes de pasar a lo urgente.',
    'La constancia diaria supera a la motivación pasajera.',
    'Una lista clara libera tu mente para enfocarte en ejecutar.',
    'Evita la multitarea: avanza una tarea a la vez con enfoque total.',
    'Planificar cinco minutos al día te ahorra horas de desorden.',
    'Hecho es mejor que perfecto; avanza y luego mejora.',
    'Anota tus pendientes apenas surjan para no olvidar detalles.',
    'Celebra cada tarea completada: cada paso suma al resultado.',
    'Revisa tus fechas límite cada mañana para evitar sorpresas.',
    'Prioriza el impacto de tus tareas, no solo su cantidad.',
    'Un descanso breve a tiempo mantiene tu productividad alta.',
    'Empieza por la tarea que más postergas y el resto será más fácil.',
    'Mantén tu espacio y tu lista ordenados para pensar con claridad.',
    'Define metas realistas para hoy y cúmplelas sin saturarte.',
    'Aprender a decir no a distracciones es decir sí a tus objetivos.',
    'Cada bloque de concentración de 25 minutos marca la diferencia.',
    'No esperes el momento ideal; créalo empezando ahora.',
    'Cerrar tareas pendientes te da energía para nuevos retos.',
    'La disciplina es recordar lo que realmente quieres lograr.',
    'Reorganiza tus prioridades cuando cambie el contexto, sin perder el rumbo.',
    'Menos tareas abiertas significan mayor calidad en lo que entregas.',
    'Haz hoy lo que tu yo de mañana te va a agradecer.',
    'Convierte tus objetivos en acciones concretas con fecha límite.',
    'La claridad en tus tareas reduce el estrés y mejora tus resultados.',
    'Avanza aunque sea un poco cada día; el progreso se acumula.',
    'Evalúa al final del día qué lograste y prepara el siguiente.',
    'Enfócate en lo que sí está bajo tu control y actúa sobre ello.',
    'Pequeños hábitos constantes construyen grandes proyectos.'
];

export function obtenerConsejoDelDia(fecha = new Date()) {
    const diasDesdeEpoca = Math.floor(
        Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86400000
    );
    const indice = ((diasDesdeEpoca % CONSEJOS_DEL_DIA.length) + CONSEJOS_DEL_DIA.length) % CONSEJOS_DEL_DIA.length;
    return CONSEJOS_DEL_DIA[indice];
}

export function inicializarConsejoDelDia(fecha = new Date()) {
    const quoteElement = document.querySelector('#dailyQuote');
    if (quoteElement) {
        quoteElement.textContent = `“${obtenerConsejoDelDia(fecha)}”`;
    }
}

export async function cargarModales(ruta = 'html/modals.html') {
    try {
        const respuesta = await fetch(ruta);
        if (!respuesta.ok) {
            throw new Error(`HTTP error ${respuesta.status}`);
        }
        const htmlModales = await respuesta.text();
        const contenedorModales = document.querySelector("#modalsContainer");
        if (contenedorModales) {
            contenedorModales.innerHTML = htmlModales;
        }
    } catch (error) {
        console.warn(`Aviso: ${ruta} se carga por fetch; asegúrate de abrir el proyecto con Live Server.`, error);
    }
}

export function inicializarModales({ onCrearTarea, onEditarTarea, onEliminarTarea, fechaMinima, validarTarea }) {
    const formularioNuevaTarea = document.querySelector("#newTaskForm");
    const alertaError = document.querySelector("#alertError");
    const campoFechaTarea = document.querySelector("#newTaskDateInput");

    if (campoFechaTarea && fechaMinima) {
        campoFechaTarea.min = fechaMinima;
    }

    if (formularioNuevaTarea) {
        formularioNuevaTarea.addEventListener('submit', function (event) {
            event.preventDefault();

            const datosTarea = {
                nombre: document.querySelector("#newTaskNameInput").value,
                descripcion: document.querySelector("#newTaskDescInput").value,
                fecha: document.querySelector("#newTaskDateInput").value,
                categoria: document.querySelector("#newTaskCategoryInput").value
            };

            if (validarTarea && !validarTarea(datosTarea, alertaError)) {
                alertaError.classList.remove('d-none');
                return;
            }

            if (alertaError) {
                alertaError.classList.add('d-none');
            }

            if (typeof onCrearTarea === 'function') {
                onCrearTarea(datosTarea);
            }

            formularioNuevaTarea.reset();

            const elementoModal = document.querySelector("#newTaskModal");
            const instanciaModal = bootstrap.Modal.getInstance(elementoModal);
            if (instanciaModal) {
                const botonNuevaTarea = document.querySelector('[data-bs-target="#newTaskModal"]');
                elementoModal.addEventListener('hidden.bs.modal', function devolverFoco() {
                    if (botonNuevaTarea) botonNuevaTarea.focus();
                }, { once: true });

                if (elementoModal.contains(document.activeElement)) {
                    document.activeElement.blur();
                }

                instanciaModal.hide();
            }
        });
    }

    const formularioEditarTarea = document.querySelector('#editTaskForm');
    if (formularioEditarTarea) {
        formularioEditarTarea.addEventListener('submit', function (event) {
            event.preventDefault();
            const alertaEdicion = document.querySelector('#editTaskAlertError');
            const datosTarea = {
                nombre: document.querySelector('#editTaskNameInput').value,
                descripcion: document.querySelector('#editTaskDescInput').value,
                fecha: document.querySelector('#editTaskDateInput').value,
                categoria: document.querySelector('#editTaskCategoryInput').value
            };

            if (validarTarea && !validarTarea(datosTarea, alertaEdicion, true)) {
                alertaEdicion.classList.remove('d-none');
                return;
            }
            alertaEdicion.classList.add('d-none');
            if (typeof onEditarTarea === 'function') {
                onEditarTarea(Number(document.querySelector('#editTaskIdInput').value), datosTarea);
            }
            const modalElement = document.querySelector('#editTaskModal');
            bootstrap.Modal.getInstance(modalElement)?.hide();
        });
    }

    const botonConfirmarEliminar = document.querySelector('#confirmDeleteTask');
    if (botonConfirmarEliminar) {
        botonConfirmarEliminar.addEventListener('click', function (event) {
            const taskId = Number(event.currentTarget.dataset.taskId);

            if (typeof onEliminarTarea === 'function') {
                onEliminarTarea(taskId);
            }

            const deleteModalElement = document.querySelector('#deleteTaskModal');
            const deleteModalInstance = bootstrap.Modal.getInstance(deleteModalElement);
            if (deleteModalInstance) {
                deleteModalInstance.hide();
            }
        });
    }
}
