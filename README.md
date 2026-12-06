# Task Planner

Aplicación web para registrar, organizar y visualizar tareas personales mediante una interfaz sencilla e intuitiva.

## Objetivo

Construir una aplicación web que facilite la planificación y gestión de tareas, incorporando funcionalidades de manera progresiva.

## Tecnologías utilizadas

- HTML5
- CSS3
- Bootstrap 5
- JavaScript


## Diseño y planificación

- **Trello:** [Ver tablero del proyecto](https://trello.com/invite/b/6ae2525645324e28b9cb17ab/ATTI521bd3db2d9328029cd6596027c618e2AF54FCFF/planificador-tareas-task-planner)
- **Figma:** [Ver wireframe del proyecto](https://www.figma.com/design/QbuCodBuIOOfRuXC9DQ6nE/Proyecto-individual?node-id=0-1&t=J5gTuJ2edadcTTSy-1)


## Estructura del Proyecto (Sprint 1)

```text
task-planner/
├── css/
│   └── styles.css
└── index.html
```


## Estructura del proyecto (Sprint 2)
```text
task-planner/
├── css/
│   ├── modals.css
│   └── style.css
├── html/
│   └── modals.html
├── js/
│   ├── app.js
│   ├── index.js
│   ├── inicializar.js
│   ├── clima.js
│   └── taskManager.js
└── index.html
```

## Sprint 2 – JavaScript y gestión de tareas

- La clase `TaskManager`, definida en `js/taskManager.js`, administra la colección de tareas en `tasks`.
- `TaskManager` conserva `currentId` para asignar un identificador consecutivo a cada tarea.
- El método `addTask(name, description, dueDate, status, category)` registra una tarea y devuelve el objeto creado.
- Las tareas nuevas comienzan con el estado `PORHACER`.
- El método `deleteTask(taskId)` elimina una tarea filtrando por identificador, permitiendo borrar tareas creadas por error o tareas completadas.
- Los métodos `save()` y `render()` en `TaskManager` gestionan la persistencia en `localStorage` y la actualización visual de la lista.
- Las seis tareas de prueba del proyecto se conservan y se cargan en `TaskManager` desde `js/index.js` al iniciar la página por primera vez.
- La persistencia en `localStorage` mantiene las tareas agregadas, completadas o eliminadas incluso al recargar el navegador.
- El formulario de registro se valida y procesa desde `js/app.js`; tras registrar una tarea, se actualiza la vista y se persiste en almacenamiento local.
- Las tarjetas truncan la descripción a un máximo de tres líneas para conservar una interfaz limpia y uniforme.
- Cada tarjeta incluye un botón "Ver tarea" para abrir un modal con la información detallada completa y un botón "Eliminar" con confirmación previa.
- Los componentes modales se desacoplaron en `html/modals.html` y `css/modals.css`, y son cargados asíncronamente mediante `js/inicializar.js`.

### Ver las tareas en la consola del navegador

1. Abre la aplicación en el navegador.
2. Abre las herramientas de desarrollador con `F12` o `Ctrl + Shift + I` y selecciona la pestaña **Consola**.
3. Escribe `taskManager.tasks` y presiona `Enter` para inspeccionar el arreglo, o `console.table(taskManager.tasks)` para verlo como tabla.

La consola también muestra la tabla al cargar las seis tareas de prueba y después de cada registro desde el formulario. Cada tarea incluye `id`, `name`, `description`, `dueDate`, `category` y `status`.

## Sprint 3 – Persistencia y estados de las tareas

- `TaskManager.save()` guarda la colección de tareas y `currentId` en `localStorage`, con las claves `tasks` y `currentId`.
- Las tareas se serializan con `JSON.stringify()` y se recuperan con `JSON.parse()`. `currentId` se guarda como texto con `String()` y vuelve a número con `Number()` al cargar.
- `TaskManager.load()` recupera las tareas y el identificador al iniciar la aplicación. Si no hay un identificador guardado, calcula el mayor ID presente para mantener la secuencia de nuevas tareas.
- La carga conserva compatibilidad con las tareas guardadas anteriormente bajo la clave `taskPlannerTasks` y las migra al formato actual.
- Después de crear una tarea o actualizar su estado, la aplicación guarda los cambios para que se conserven al recargar.
- El buscador filtra las tareas en tiempo real por nombre, descripción, categoría, estado o fecha, sin modificar los datos guardados.
- `js/clima.js` administra el widget del clima, la hora y la ubicación. Consulta Open-Meteo al cargar y cada hora, inicialmente para Medellín. El botón solicita permiso explícito al navegador y, si se concede, consulta el clima para las coordenadas del dispositivo y usa BigDataCloud para mostrar la localidad, sin guardar las coordenadas. La geolocalización requiere HTTPS o `localhost`; el proveedor de despliegue debe tener HTTPS habilitado. La hora se actualiza cada minuto según la zona horaria devuelta por el servicio.
- Al marcar la casilla de una tarea, su estado cambia a `COMPLETADA` y la tarjeta muestra ese estado junto a la categoría. La guía denomina `DONE` a este estado.
- Las tareas pendientes cuya fecha límite ya pasó reciben el estado `VENCIDA`. La aplicación revisa las fechas al cargar y mientras permanece abierta; las tareas completadas conservan su estado.
- Las tareas de ejemplo incluyen dos vencidas y las demás tienen fechas futuras.
