# Dashboard de Datos con Fetch API

Este proyecto es una aplicación web interactiva desarrollada para gestionar una lista de tareas (To-Do List). Permite a los usuarios agregar, editar, completar, y eliminar tareas visualmente, todo mientras se interactúa dinámicamente con el Módulo de Documento por Objetos (DOM) y se utiliza el almacenamiento local (`localStorage`) para persistir la información. Además, implementa la **Fetch API** con `async/await` para recuperar tareas desde un servidor externo.

##  Características Principales

1. **Gestión de Tareas:**
   - **Agregar tareas:** Permite añadir nuevas tareas con descripción y fecha de entrega.
   - **Completar tareas:** Marcar las tareas como finalizadas clickeando sobre su nombre (estas se tachan visualmente).
   - **Eliminar tareas:** Borrar elementos de la lista permanentemente con confirmación.
   - **Editar tareas:** Modificar la descripción y la hora de entrega de las tareas almacenadas de forma rápida mediante diálogos del navegador.
   
2. **Estadísticas Dinámicas:**
   - Muestra en tiempo real el contador total de tareas, cuántas están completadas y cuántas aún se encuentran pendientes.

3. **Control de Tiempo (Próxima Entrega):**
   - Resalta y muestra un contador automático indicando cuál es la tarea más próxima a caducar según su fecha de entrega. Indica claramente si el plazo ya ha vencido (estado atrasado).

4. **Integración con Fetch API (`async/await`)**
   - Consume una API pública externa ([JSONPlaceholder](https://jsonplaceholder.typicode.com/todos)).
   - Función "Obtener Tareas de API" que simula un estado de carga (` Cargando...`).
   - Recupera exactamente 5 tareas.
   - Traduce los datos obtenidos para que se adapten al formulario local, indicando internamente si el estado original es *Completada* o *Pendiente*.
   - Evita insertar tareas que ya hayan sido guardadas mediante la validación del título.

5. **Persistencia de Datos:**
   - Todo el estado y modificaciones de las tareas se guarda dinámicamente en el `localStorage`, por lo que no perderás tu información al actualizar o cerrar el navegador.

##  Entorno y Tecnologías Utilizadas

- **HTML5:** Estructura semántica de la aplicación y maquetado principal.
- **CSS3:** Estilos limpios y modernos, con transiciones (`.completada`, efectos de botones intermedios) e implementación de Flexbox para el diseño responsivo en móvil.
- **JavaScript (ES6+):** Manipulación constante del DOM, manejo de arreglos para los datos locales (`map`, `filter`, `find`, `some`), *Event Delegation*, LocalStorage y **Peticiones HTTP Asíncronas con promesas (Fetch/Async/Await)**.

##  Cómo ejecutar o visualizar el proyecto

No se requiere de instalación de librerías ni dependencias para levantar el entorno. 

Simplemente:
1. Asegúrate de tener todos los ficheros (`index.html`, `estilos.css`, y `app.js`) en el mismo directorio.
2. Abre el archivo `index.html` en cualquier navegador web moderno (Google Chrome, Mozilla Firefox, Edge, Safari).
3. ¡Comienza a utilizar la lista de tareas y no olvides probar el botón secundario para traer datos de la API!

##Estructura de Archivos
- `index.html`: Define los contenedores base, el formulario y el panel de estadísticas.
- `estilos.css`: Manejo del diseño visual del flujo, paleta de colores minimalista y feedback ante interacción interactiva de botones y cards de tarea.
- `app.js`: Agrupa toda la lógica funcional del explorador interno, la conexión a la API remota y la interacción del LocalStorage.
