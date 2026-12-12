import { cargarModales, inicializarModales, inicializarTema, inicializarConsejoDelDia } from './inicializar.js';

const contenedorTareas = document.querySelector("#taskContainer");
const buscadorTareas = document.querySelector("#taskSearch");

function normalizarTextoBusqueda(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase();
}

function obtenerFechaActual() {
    const fechaActual = new Date();
    const año = fechaActual.getFullYear();
    const mes = String(fechaActual.getMonth() + 1).padStart(2, '0');
    const dia = String(fechaActual.getDate()).padStart(2, '0');

    return año + '-' + mes + '-' + dia;
}

function validarTarea(tarea, alertaError, permitirFechaVencida = false) {
    if (!tarea.nombre.trim() || !tarea.descripcion.trim() || !tarea.fecha.trim() || !tarea.categoria.trim()) {
        alertaError.textContent = 'Por favor, completa todos los campos correctamente.';
        return false;
    }

    if (!permitirFechaVencida && tarea.fecha < obtenerFechaActual()) {
        alertaError.textContent = 'La fecha límite no puede ser anterior a la fecha actual.';
        return false;
    }

    return true;
}

async function iniciarModales() {
    await cargarModales();

    inicializarModales({
        fechaMinima: obtenerFechaActual(),
        validarTarea: validarTarea,
        onCrearTarea: function (datosTarea) {
            taskManager.addTask(
                datosTarea.nombre.trim(),
                datosTarea.descripcion.trim(),
                datosTarea.fecha,
                'PORHACER',
                datosTarea.categoria
            );

            console.info('Tarea registrada. Estado actual de TaskManager:');
            console.table(taskManager.tasks);

            taskManager.render();
            taskManager.save();
        },
        onEditarTarea: function (taskId, datosTarea) {
            taskManager.updateTask(taskId, {
                name: datosTarea.nombre.trim(),
                description: datosTarea.descripcion.trim(),
                dueDate: datosTarea.fecha,
                category: datosTarea.categoria
            });
            taskManager.save();
            taskManager.render();
        },
        onEliminarTarea: function (taskId) {
            taskManager.deleteTask(taskId);
            taskManager.save();
            taskManager.render();
        }
    });
}

function actualizarWidgetsLaterales() {
    const progressStats = document.querySelector('#progressStats');
    const progressBarContainer = document.querySelector('#progressBarContainer');
    const progressBar = document.querySelector('#progressBar');
    const progressPct = document.querySelector('#progressPct');
    const nextTasksList = document.querySelector('#nextTasksList');

    const totalTareas = taskManager.tasks.length;
    const tareasCompletadas = taskManager.tasks.filter(function (tarea) {
        return tarea.status === 'COMPLETADA';
    }).length;
    let porcentaje = 0;
    if (totalTareas > 0) {
        porcentaje = Math.round((tareasCompletadas / totalTareas) * 100);
    }

    if (progressStats) {
        let palabraTarea = 'tareas';
        if (totalTareas === 1) {
            palabraTarea = 'tarea';
        }
        progressStats.textContent = `${tareasCompletadas} de ${totalTareas} ${palabraTarea}`;
    }
    if (progressBarContainer) {
        progressBarContainer.setAttribute('aria-valuenow', String(porcentaje));
    }
    if (progressBar) {
        progressBar.style.width = `${porcentaje}%`;
    }
    if (progressPct) {
        progressPct.textContent = `${porcentaje} % completado`;
    }

    if (nextTasksList) {
        nextTasksList.innerHTML = '';

        const proximasTareas = taskManager.tasks
            .filter(function (tarea) {
                return tarea.status !== 'COMPLETADA';
            })
            .sort(function (a, b) {
                if (a.dueDate !== b.dueDate) {
                    return a.dueDate.localeCompare(b.dueDate);
                }
                return a.id - b.id;
            })
            .slice(0, 3);

        if (proximasTareas.length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.className = 'next-tasks-item';
            emptyItem.innerHTML = '<i class="bi bi-check2-circle"></i><span>No hay tareas pendientes</span>';
            nextTasksList.appendChild(emptyItem);
        } else {
            proximasTareas.forEach(function (tarea) {
                const item = document.createElement('li');
                item.className = 'next-tasks-item';

                const icon = document.createElement('i');
                if (tarea.status === 'VENCIDA') {
                    icon.className = 'bi bi-exclamation-circle text-warning';
                } else {
                    icon.className = 'bi bi-circle';
                }

                const textSpan = document.createElement('span');
                textSpan.textContent = tarea.name;
                textSpan.title = `${tarea.name} (${tarea.dueDate})`;

                item.appendChild(icon);
                item.appendChild(textSpan);
                nextTasksList.appendChild(item);
            });
        }
    }
}

function ajustarAlturaPanelTareas() {
    const panelTareas = document.querySelector('.center-board');
    const consejoDelDia = document.querySelector('.widgets-container > .widget-card:last-child');
    const esDistribucionDesktop = window.matchMedia('(min-width: 768px) and (min-height: 501px)').matches;

    if (!esDistribucionDesktop) {
        panelTareas.style.height = '';
        return;
    }

    const alturaPanel = consejoDelDia.getBoundingClientRect().bottom
        - panelTareas.getBoundingClientRect().top;
    panelTareas.style.height = `${Math.ceil(alturaPanel)}px`;
}

function renderizarTareas() {
    if (taskManager.updateOverdueTasks()) {
        taskManager.save();
    }

    contenedorTareas.innerHTML = '';

    const terminoBusqueda = normalizarTextoBusqueda(buscadorTareas.value.trim());
    const tareasVisibles = taskManager.tasks.slice().reverse().filter(function (tarea) {
        const contenidoTarea = [
            tarea.name,
            tarea.description,
            tarea.category,
            tarea.status,
            tarea.dueDate
        ].join(' ');

        return normalizarTextoBusqueda(contenidoTarea).includes(terminoBusqueda);
    });

    if (tareasVisibles.length === 0) {
        const mensajeVacio = document.createElement('p');
        mensajeVacio.className = 'text-center text-muted py-4';
        mensajeVacio.textContent = terminoBusqueda
            ? 'No se encontraron tareas que coincidan con la búsqueda.'
            : 'No hay tareas para mostrar.';
        contenedorTareas.appendChild(mensajeVacio);
    }

    tareasVisibles.forEach((tarea) => {
        let claseEtiqueta = 'bg-secondary';

        if (tarea.category === 'Urgente') {
            claseEtiqueta = 'bg-danger';
        } else if (tarea.category === 'Estudio') {
            claseEtiqueta = 'bg-success';
        } else if (tarea.category === 'Personal') {
            claseEtiqueta = 'bg-info';
        } else if (tarea.category === 'Trabajo') {
            claseEtiqueta = 'bg-primary';
        }

        let textoEstado = '';
        let claseEstado = 'd-none';
        if (tarea.status === 'COMPLETADA') {
            textoEstado = 'Completada';
            claseEstado = 'bg-success';
        } else if (tarea.status === 'VENCIDA') {
            textoEstado = 'Vencida';
            claseEstado = 'bg-warning text-dark';
        }

        const columnaTarea = document.createElement('div');
        columnaTarea.className = 'task-list-item';
        columnaTarea.dataset.taskId = tarea.id;

        columnaTarea.innerHTML = `
        <div class="task-row">
            <input type="checkbox" class="form-check-input" aria-label="Marcar ${tarea.name} como completada">
            <div class="task-content">
                <div class="task-heading">
                    <h5 class="task-title"></h5>
                    <div class="task-badges">
                        <span class="badge ${claseEtiqueta} task-category"></span>
                        <span class="badge ${claseEstado} task-status-badge">${textoEstado}</span>
                    </div>
                </div>
                <p class="task-desc"></p>
                <div class="task-meta">
                    <span><i class="bi bi-calendar3"></i>${tarea.dueDate}</span>
                </div>
                <div class="task-actions">
                    <button type="button" class="btn btn-view-task view-button" aria-label="Ver tarea completa ${tarea.name}">
                        <i class="bi bi-eye"></i>
                        <span>Ver tarea</span>
                    </button>
                    <button type="button" class="btn btn-view-task edit-button" aria-label="Editar ${tarea.name}">
                        <i class="bi bi-pencil"></i>
                        <span>Editar</span>
                    </button>
                    <button type="button" class="btn btn-delete-task delete-button" aria-label="Eliminar ${tarea.name}">
                        <i class="bi bi-trash3"></i>
                        <span>Eliminar</span>
                    </button>
                </div>
            </div>
        </div>
        `;

        columnaTarea.querySelector('.task-title').textContent = tarea.name;
        columnaTarea.querySelector('.task-desc').textContent = tarea.description;
        columnaTarea.querySelector('.task-category').textContent = tarea.category;

        const checkbox = columnaTarea.querySelector('.form-check-input');
        if (tarea.status === 'COMPLETADA') {
            checkbox.checked = true;
        }

        checkbox.addEventListener('change', function () {
            if (checkbox.checked) {
                taskManager.setTaskStatus(tarea.id, 'COMPLETADA');
            } else {
                taskManager.setTaskStatus(tarea.id, 'PORHACER');
            }

            columnaTarea.classList.toggle('task-completed', checkbox.checked);
            columnaTarea.classList.toggle('is-completed', checkbox.checked);
            taskManager.save();
            taskManager.render();
        });

        if (tarea.status === 'COMPLETADA') {
            columnaTarea.classList.add('task-completed');
            columnaTarea.classList.add('is-completed');
        }

        contenedorTareas.appendChild(columnaTarea);
    });

    actualizarWidgetsLaterales();
    ajustarAlturaPanelTareas();
}

contenedorTareas.addEventListener('click', function (event) {
    const editButton = event.target.closest('.edit-button');
    if (editButton) {
        const taskCard = editButton.closest('[data-task-id]');
        const taskId = Number(taskCard?.dataset.taskId);
        const task = taskManager.tasks.find(function (currentTask) {
            return Number(currentTask.id) === taskId;
        });
        if (!task) return;

        document.querySelector('#editTaskIdInput').value = task.id;
        document.querySelector('#editTaskNameInput').value = task.name;
        document.querySelector('#editTaskDescInput').value = task.description;
        document.querySelector('#editTaskDateInput').value = task.dueDate;
        document.querySelector('#editTaskCategoryInput').value = task.category;
        document.querySelector('#editTaskAlertError').classList.add('d-none');
        bootstrap.Modal.getOrCreateInstance(document.querySelector('#editTaskModal')).show();
        return;
    }

    const viewButton = event.target.closest('.view-button');
    if (viewButton) {
        const taskCard = viewButton.closest('[data-task-id]');
        if (!taskCard) return;

        const taskId = Number(taskCard.dataset.taskId);
        const task = taskManager.tasks.find(function (currentTask) {
            return currentTask.id === taskId;
        });

        if (!task) return;

        document.querySelector('#viewTaskModalLabel').textContent = task.name;
        document.querySelector('#viewTaskDesc').textContent = task.description;
        document.querySelector('#viewTaskDate').textContent = task.dueDate;

        const viewCategory = document.querySelector('#viewTaskCategory');
        viewCategory.textContent = task.category;
        let badgeClass = 'bg-secondary';
        if (task.category === 'Urgente') badgeClass = 'bg-danger';
        else if (task.category === 'Estudio') badgeClass = 'bg-success';
        else if (task.category === 'Personal') badgeClass = 'bg-info';
        else if (task.category === 'Trabajo') badgeClass = 'bg-primary';
        viewCategory.className = `badge view-modal-badge ${badgeClass} text-white`;

        const viewStatus = document.querySelector('#viewTaskStatus');
        if (task.status === 'COMPLETADA') {
            viewStatus.textContent = 'Completada';
            viewStatus.className = 'badge view-modal-badge badge-status-completed';
        } else if (task.status === 'VENCIDA') {
            viewStatus.textContent = 'Vencida';
            viewStatus.className = 'badge view-modal-badge bg-warning text-dark';
        } else {
            viewStatus.textContent = 'Por hacer';
            viewStatus.className = 'badge view-modal-badge badge-status-pending';
        }

        const viewModal = bootstrap.Modal.getOrCreateInstance(document.querySelector('#viewTaskModal'));
        viewModal.show();
        return;
    }

    const deleteButton = event.target.closest('.delete-button');

    if (!deleteButton) {
        return;
    }

    const taskCard = deleteButton.closest('[data-task-id]');

    if (!taskCard) {
        return;
    }

    const taskId = Number(taskCard.dataset.taskId);
    const task = taskManager.tasks.find(function (currentTask) {
        return currentTask.id === taskId;
    });

    if (!task) {
        return;
    }

    document.querySelector('#deleteTaskName').textContent = task.name;
    document.querySelector('#confirmDeleteTask').dataset.taskId = taskId;
    const deleteModal = bootstrap.Modal.getOrCreateInstance(document.querySelector('#deleteTaskModal'));
    deleteModal.show();
});

inicializarTema();
inicializarConsejoDelDia();
taskManager.render = renderizarTareas;
taskManager.render();
iniciarModales();
buscadorTareas.addEventListener('input', taskManager.render);
window.addEventListener('resize', ajustarAlturaPanelTareas);

setInterval(function () {
    inicializarConsejoDelDia();
    ajustarAlturaPanelTareas();
    if (taskManager.updateOverdueTasks()) {
        taskManager.save();
        taskManager.render();
    }
}, 60000);
