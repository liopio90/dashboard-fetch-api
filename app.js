// Selección de elementos
const btnAgregar = document.getElementById('btnAgregar');
const btnObtenerAPI = document.getElementById('btnObtenerAPI');
const estadoAPI = document.getElementById('estadoAPI');
const inputTarea = document.getElementById('nuevaTarea');
const descripcionTarea = document.getElementById('descripcionTarea');
const fechaEntrega = document.getElementById('fechaEntrega');
const lista = document.getElementById('listaTareas');
const totalTareas = document.getElementById('totalTareas');
const completadas = document.getElementById('completadas');
const pendientes = document.getElementById('pendientes');
const proximaEntrega = document.getElementById('proximaEntrega');
const textoProxima = document.getElementById('textoProxima');

const CLAVE_STORAGE = 'tareas';

// Establecer fecha mínima a hoy
fechaEntrega.min = new Date().toISOString().slice(0, 16);

// Cargar tareas al iniciar
window.addEventListener('DOMContentLoaded', cargarTareas);

// Función para agregar una tarea
function agregarTarea() {
  const texto = inputTarea.value.trim();
  const descripcion = descripcionTarea.value.trim();
  const fecha = fechaEntrega.value;

  if (!texto || texto.length < 3) {
    alert('La tarea debe tener al menos 3 caracteres');
    return;
  }

  if (!fecha) {
    alert('Debes seleccionar una fecha de entrega');
    return;
  }

  const tarea = {
    id: Date.now(),
    texto: texto,
    descripcion: descripcion,
    fechaEntrega: fecha,
    completada: false,
    fechaCreacion: new Date().toISOString()
  };

  crearElementoTarea(tarea);
  guardarTareas();

  // Limpiar formulario
  inputTarea.value = '';
  descripcionTarea.value = '';
  fechaEntrega.value = '';
  inputTarea.focus();

  actualizarProximaEntrega();
}

// Crear elemento visual de la tarea
function crearElementoTarea(tarea) {
  const li = document.createElement('li');
  li.dataset.id = tarea.id;
  if (tarea.completada) li.classList.add('completada');

  const fechaObj = new Date(tarea.fechaEntrega);
  const fechaFormato = fechaObj.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const contenidoTarea = document.createElement('div');
  contenidoTarea.className = 'contenido-tarea';

  const titulo = document.createElement('span');
  titulo.className = 'texto-tarea';
  titulo.textContent = tarea.texto;

  const descripcionEl = document.createElement('p');
  descripcionEl.className = 'descripcion-tarea';
  descripcionEl.textContent = tarea.descripcion || 'Sin descripción';

  const fechaEl = document.createElement('small');
  fechaEl.className = 'fecha-tarea';
  fechaEl.innerHTML = `📅 ${fechaFormato}`;

  contenidoTarea.appendChild(titulo);
  contenidoTarea.appendChild(descripcionEl);
  contenidoTarea.appendChild(fechaEl);

  const botones = document.createElement('div');
  botones.className = 'botones-tarea';

  const btnEditar = document.createElement('button');
  btnEditar.textContent = '✎';
  btnEditar.className = 'btn-editar';
  btnEditar.title = 'Editar tarea';

  const btnEliminar = document.createElement('button');
  btnEliminar.textContent = '✕';
  btnEliminar.className = 'btn-eliminar';
  btnEliminar.title = 'Eliminar tarea';

  botones.appendChild(btnEditar);
  botones.appendChild(btnEliminar);

  li.appendChild(contenidoTarea);
  li.appendChild(botones);
  lista.appendChild(li);
}

// Delegación de eventos en la lista
lista.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;

  const id = parseInt(li.dataset.id);

  if (e.target.classList.contains('btn-eliminar')) {
    eliminarTarea(id);
  } else if (e.target.classList.contains('btn-editar')) {
    editarTarea(id, li);
  } else if (e.target.classList.contains('texto-tarea')) {
    marcarCompletada(id);
  }
});

// Marcar tarea como completada
function marcarCompletada(id) {
  const tareas = obtenerTareas();
  const tarea = tareas.find(t => t.id === id);
  if (tarea) {
    tarea.completada = !tarea.completada;
    const li = document.querySelector(`[data-id="${id}"]`);
    li.classList.toggle('completada');
    guardarTareas(tareas);
    actualizarEstadisticas();
    actualizarProximaEntrega();
  }
}

// Editar tarea
function editarTarea(id, li) {
  const tareas = obtenerTareas();
  const tarea = tareas.find(t => t.id === id);

  const nuevaDescripcion = prompt('Nueva descripción:', tarea.descripcion);
  if (nuevaDescripcion !== null) {
    tarea.descripcion = nuevaDescripcion.trim();

    const nuevaFecha = prompt('Nueva fecha (YYYY-MM-DDTHH:MM):', tarea.fechaEntrega);
    if (nuevaFecha !== null && nuevaFecha) {
      if (isNaN(new Date(nuevaFecha).getTime())) {
        alert('Formato de fecha inválido');
        return;
      }
      tarea.fechaEntrega = nuevaFecha;
      guardarTareas(tareas);

      // Recargar la lista
      lista.innerHTML = '';
      cargarTareas();
      actualizarProximaEntrega();
    }
  }
}

// Eliminar tarea
function eliminarTarea(id) {
  if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
    const li = document.querySelector(`[data-id="${id}"]`);
    if (li) {
      li.remove();
      const tareas = obtenerTareas().filter(t => t.id !== id);
      guardarTareas(tareas);
      actualizarEstadisticas();
      actualizarProximaEntrega();
    }
  }
}

// LocalStorage
function obtenerTareas() {
  const datos = localStorage.getItem(CLAVE_STORAGE);
  return datos ? JSON.parse(datos) : [];
}

function guardarTareas(tareas = null) {
  if (tareas === null) {
    tareas = Array.from(lista.children).map(li => {
      const id = parseInt(li.dataset.id);
      const tareasActuales = obtenerTareas();
      return tareasActuales.find(t => t.id === id);
    });
  }
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(tareas));
  actualizarEstadisticas();
}

function cargarTareas() {
  const tareas = obtenerTareas();
  tareas.forEach(tarea => crearElementoTarea(tarea));
  actualizarEstadisticas();
  actualizarProximaEntrega();
}

function actualizarEstadisticas() {
  const tareas = obtenerTareas();
  const comp = tareas.filter(t => t.completada).length;
  const pend = tareas.length - comp;

  totalTareas.textContent = tareas.length;
  completadas.textContent = comp;
  pendientes.textContent = pend;
}

// Actualizar próxima entrega
function actualizarProximaEntrega() {
  const tareas = obtenerTareas();
  const tareasActivas = tareas.filter(t => !t.completada);

  if (tareasActivas.length === 0) {
    proximaEntrega.style.display = 'none';
    return;
  }

  // Ordenar por fecha de entrega
  const ordenadas = tareasActivas.sort((a, b) =>
    new Date(a.fechaEntrega) - new Date(b.fechaEntrega)
  );

  const proxima = ordenadas[0];
  const fechaObj = new Date(proxima.fechaEntrega);
  const ahora = new Date();

  // Calcular tiempo restante
  const diferencia = fechaObj - ahora;
  let tiempoRestante = '';

  if (diferencia < 0) {
    tiempoRestante = '⚠️ ATRASADA';
    proximaEntrega.classList.add('atrasada');
  } else {
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));

    if (dias > 0) {
      tiempoRestante = `${dias}d ${horas}h`;
    } else if (horas > 0) {
      tiempoRestante = `${horas}h ${minutos}m`;
    } else {
      tiempoRestante = `${minutos}m`;
    }
    proximaEntrega.classList.remove('atrasada');
  }

  const fechaFormato = fechaObj.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  textoProxima.innerHTML = `<strong>${proxima.texto}</strong> - ${fechaFormato} (${tiempoRestante})`;
  proximaEntrega.style.display = 'block';

  // Marcar en la lista la tarea próxima
  document.querySelectorAll('#listaTareas li').forEach(li => {
    li.classList.remove('proxima-tarea');
  });
  document.querySelector(`[data-id="${proxima.id}"]`).classList.add('proxima-tarea');
}

// Eventos del formulario
btnAgregar.addEventListener('click', agregarTarea);
inputTarea.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') agregarTarea();
});

// Actualizar próxima entrega cada minuto
setInterval(actualizarProximaEntrega, 60000);

// Función asíncrona para obtener tareas de API externa (Fetch API + async/await)
async function obtenerTareasDeAPI() {
  try {
    // 1. Manejo del estado de carga
    btnObtenerAPI.disabled = true;
    estadoAPI.textContent = '⏱ Cargando...';
    estadoAPI.className = 'estado-api estado-cargando';

    // 2. Petición HTTP asíncrona. Traemos 5 elementos.
    const respuesta = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');

    // Verificamos si la respuesta no fue satisfactoria
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    // 3. Procesamos los datos
    const datos = await respuesta.json();
    const tareasGuardadas = obtenerTareas();
    let nuevasAgregadas = 0;

    // 4. Transformar los datos obtenidos (del formato de JSONPlaceholder al nuestro) y renderizar
    datos.forEach((item, index) => {
      // Validar que no exista ya una tarea con exactamente el mismo título para no duplicar
      const existe = tareasGuardadas.some(t => t.texto === item.title);
      if (existe) return; // Si ya existe, nos saltamos esta tarea

      // Creamos fechas automáticas hacia el futuro para probar la lógica temporal
      const fechaAutomatica = new Date();
      fechaAutomatica.setDate(fechaAutomatica.getDate() + 1 + index); // Mañana, pasado mañana, etc.

      // Mostrar si están completadas explícitamente en la descripción
      const estadoTexto = item.completed ? 'Completada ✅' : 'Pendiente ⏳';

      const nuevaTarea = {
        id: Date.now() + index, // Un ID único
        texto: item.title,
        descripcion: `Obtenida de API. Estado original: ${estadoTexto}`,
        fechaEntrega: fechaAutomatica.toISOString().slice(0, 16),
        completada: item.completed,
        fechaCreacion: new Date().toISOString()
      };

      tareasGuardadas.push(nuevaTarea);
      crearElementoTarea(nuevaTarea);
      nuevasAgregadas++;
    });

    // Solo guardamos si realmente se agregó alguna nueva
    if (nuevasAgregadas > 0) {
      guardarTareas(tareasGuardadas);
      actualizarProximaEntrega();
      // 5. Mostrar éxito
      estadoAPI.textContent = `✅ Se agregaron ${nuevasAgregadas} tareas nuevas.`;
      estadoAPI.className = 'estado-api estado-exito';
    } else {
      estadoAPI.textContent = `ℹ️ No se encontraron tareas nuevas.`;
      estadoAPI.className = 'estado-api estado-cargando'; // color neutral
    }

  } catch (error) {
    // 6. Manejar y mostrar Errores
    console.error('Fallo en la petición a la API:', error);
    estadoAPI.textContent = `❌ Falló la solicitud: ${error.message}`;
    estadoAPI.className = 'estado-api estado-error';
  } finally {
    // 7. Restaurar estado de finalización del botón
    btnObtenerAPI.disabled = false;

    // Limpiamos el mensaje de la UI en unos segundos
    setTimeout(() => {
      if (estadoAPI.textContent.includes('Se agregaron') || estadoAPI.textContent.includes('No se') || estadoAPI.className.includes('estado-error')) {
        estadoAPI.textContent = '';
        estadoAPI.className = 'estado-api';
      }
    }, 4500);
  }
}

// Configurar evento para el nuevo botón de API
if (btnObtenerAPI) {
  btnObtenerAPI.addEventListener('click', obtenerTareasDeAPI);
}