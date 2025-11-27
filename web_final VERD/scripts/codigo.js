/* ==========================
   ---------- DATOS INICIALES Y UTILIDADES ----------
========================== */
var rolActivo = null;          // 'alumno' | 'profesor'
var alumnoActual = null;
var profesorActual = null;
var trimestreSeleccionado = 0;
var alumnos = [];              // Array de strings JSON

const profesores = [
  { nombre: 'Luciano Ferreyra', materia: 'Historia', legajo: '0001', pass: '1111' },
  { nombre: 'Marisol Benavídez', materia: 'Matemática', legajo: '0002', pass: '2222' },
  { nombre: 'Tomás Villagrán', materia: 'Lengua', legajo: '0003', pass: '3333' },
  { nombre: 'Rocío Cabrera', materia: 'Física', legajo: '0004', pass: '4444' },
  { nombre: 'Bruno Santillán', materia: 'Taller', legajo: '0005', pass: '5555' },
  { nombre: 'Carolina Muñoz', materia: 'Química', legajo: '0006', pass: '6666' },
  { nombre: 'Julián Rivas', materia: 'Geografia', legajo: '0007', pass: '7777' },
  { nombre: 'Natalia Suárez López', materia: 'Cívica', legajo: '0008', pass: '8888' },
  { nombre: 'Valentina Quiroga', materia: 'Inglés', legajo: '0009', pass: '9999' },
  { nombre: 'Gunter Martinez', materia: 'Informática', legajo: '00010', pass: '10101010' }
];

const materias = ['Lengua','Matemática','Historia','Física','Taller','Química','Geografia','Cívica','Inglés','Informática'];
const trimestres = ['Primer trimestre','Segundo trimestre','Tercer trimestre'];

/* ==========================
   ---------- ALUMNOS ----------
========================== */

// Guarda el array de alumnos en localStorage
function guardarAlumnos() {
  localStorage.setItem('alumnos', JSON.stringify(alumnos.map(a => JSON.parse(a))));
}

// Carga los alumnos desde localStorage
function cargarAlumnos() {
  const data = JSON.parse(localStorage.getItem('alumnos') || '[]');
  alumnos = data.map(a => JSON.stringify(a));
}

// Agrega un nuevo alumno al array
function agregarAlumno(nombre, apellido, dni, pass) {
  let nAlumno = { nombre, apellido, dni, pass };
  alumnos.push(JSON.stringify(nAlumno));
}

// Imprime alumnos en consola (para debug)
function imprimirAlumnos() {
  for (let i = 0; i < alumnos.length; i++) {
    console.log(alumnos[i]);
  }
}

// Registra un alumno desde el formulario
function registrarAlumno() {
  const nombre = document.getElementById('nombreAlumno').value.trim();
  const apellido = document.getElementById('apellidoAlumno').value.trim();
  const dni = document.getElementById('dniRegistro').value.trim();
  const pass = document.getElementById('passRegistro').value.trim();

  if (!nombre || !apellido || !dni || !pass) { 
    alert('Completa todos los campos.');
    return;
  }

  // Verificar si ya existe
  if (alumnos.some(a => JSON.parse(a).dni === dni)) {
    alert('El alumno ya está registrado.');
    return;
  }

  agregarAlumno(nombre, apellido, dni, pass);
  guardarAlumnos();
  imprimirAlumnos();
  alert("Registro exitoso. ¡Ya puedes iniciar sesión!");
  cerrarTodas();
  abrirVentana('loginAlumno');
}

/* ==========================
   ---------- LOGIN ----------
========================== */

function iniciarSesion(rol) {
  if (rol === 'alumno') {
    const dniLogin = document.getElementById('dniAlumno').value.trim();
    const passLogin = document.getElementById('passAlumno').value.trim();

    let ok = alumnos.find(a => {
      const obj = JSON.parse(a);
      return obj.dni === dniLogin && obj.pass === passLogin;
    });

    if (!ok) { 
      alert("No hay ningún alumno con esos datos."); 
      return; 
    }

    alumnoActual = JSON.parse(ok);
    rolActivo = 'alumno';
    profesorActual = null;
    volverMenu();

    document.getElementById('botonesAlumno').style.display = 'block';
    document.getElementById('botonesProfesor').style.display = 'none';
    document.getElementById('nombrePerfil').textContent = 'Nombre: ' + alumnoActual.nombre + ' ' + alumnoActual.apellido;
    document.getElementById('dniPerfil').textContent = 'DNI: ' + alumnoActual.dni;
    document.getElementById('nombrePerfilTexto').textContent = 'Nombre: ' + alumnoActual.nombre + ' ' + alumnoActual.apellido;
    document.getElementById('dniPerfilTexto').textContent = 'DNI: ' + alumnoActual.dni;
  }

  if (rol === 'profesor') {
    const legajoLogin = document.getElementById('legajoProfesor').value;
    const passLogin = document.getElementById('passProfesor').value;
    let ok = profesores.find(a => a.legajo === legajoLogin && a.pass === passLogin);

    if (!ok) { 
      alert("No hay ningún profesor con ese legajo."); 
      return; 
    }

    profesorActual = ok;
    rolActivo = 'profesor';
    alumnoActual = null;
    volverMenu();

    document.getElementById('botonesAlumno').style.display = 'none';
    document.getElementById('botonesProfesor').style.display = 'block';
    document.getElementById('nombreProfesorPerfil').textContent = 'Nombre: ' + profesorActual.nombre;
    document.getElementById('legajoProfesorPerfil').textContent = 'Legajo: ' + profesorActual.legajo;
    document.getElementById('materiaProfesorPerfil').textContent = 'Materia: ' + profesorActual.materia;

    popularSelectAlumnos();
    popularSelectMaterias(profesorActual.materia);
  }
}

/* ==========================
   ---------- VENTANAS ----------
========================== */

// Abre ventana modal
function abrirVentana(id) {
  cerrarTodas();
  document.getElementById(id).style.display = 'block';
  document.getElementById('fondo').style.display = 'block';

  const first = document.querySelector('#' + id + ' input, #' + id + ' select, #' + id + ' textarea');
  if (first) first.focus();

  if (id === 'calificarAlumno') {
    popularSelectAlumnos();
    popularSelectMaterias(profesorActual ? profesorActual.materia : null);
  }
}

// Cierra todas las ventanas
function cerrarTodas() {
  document.querySelectorAll('.ventana').forEach(v => v.style.display = 'none');
  document.getElementById('fondo').style.display = 'none';
}

// Vuelve al menú principal
function volverMenu() {
  cerrarTodas();
  abrirVentana('menuPrincipal');
}

/* ==========================
   ---------- SELECTS DINÁMICOS ----------
========================== */

// Llena select de alumnos
function popularSelectAlumnos() {
  const sel = document.getElementById('selectAlumnoCalificar');
  if (!sel) return;
  sel.innerHTML = '';

  for (let i = 0; i < alumnos.length; i++) {
    const jAlumno = JSON.parse(alumnos[i]);
    const o = document.createElement('option');
    o.textContent = jAlumno.nombre + ' ' + jAlumno.apellido;
    o.value = jAlumno.dni;
    sel.appendChild(o);
  }
}

// Llena select de materias
function popularSelectMaterias(limit) {
  const sel = document.getElementById('selectMateriaCalificar');
  if (!sel) return;
  sel.innerHTML = '';
  const list = limit ? [limit] : materias;
  list.forEach(m => {
    const o = document.createElement('option');
    o.value = m;
    o.textContent = m;
    sel.appendChild(o);
  });
}



/* ==========================
   ---------- NOTAS ----------
========================== */

function cargarNotas() { return JSON.parse(localStorage.getItem('notas') || '[]'); }
function guardarNotas(notas) { localStorage.setItem('notas', JSON.stringify(notas)); }


function guardarCalificacion() {
  const dni = document.getElementById('selectAlumnoCalificar').value;
  const materia = document.getElementById('selectMateriaCalificar').value;
  const valor = parseInt(document.getElementById('selectIndice').value, 10);
  const comentario = document.getElementById('comentarioCalificar').value.trim();
  const trimestre = parseInt(document.getElementById('selectTrimestreCalificar').value, 10);

  if (!dni || !materia || !valor) { 
    alert('Completa todos los campos correctamente'); 
    return; 
  }
  if (rolActivo !== 'profesor') { alert('Debes estar logueado como profesor para calificar'); return; }
  if (profesorActual && profesorActual.materia !== materia) { alert('No puedes calificar otra materia'); return; }

  let notas = cargarNotas();

  const notasExistentes = notas.filter(n => n.trimestre === trimestre && n.dni === dni && n.materia === materia);

  let nuevoIndice = notasExistentes.length + 1;
  if (nuevoIndice > 7) { 
    alert('Ya se ingresaron las 7 notas máximas para esta materia.'); 
    return; 
  }

  const fechaActual = new Date().toISOString();

  notas.push({
    trimestre: trimestre,
    dni: dni,
    materia: materia,
    indice: nuevoIndice,
    valor: valor,
    profesor: profesorActual.nombre,
    comentario: comentario,
    fecha: fechaActual
  });

  guardarNotas(notas);
  alert('Calificación guardada correctamente.');

  cerrarTodas();
  abrirVentana('menuPrincipal');
}

/* ==========================
   ---------- RENDER BOLETÍN ----------
========================== */

function verNotasAlumnoModal() {
  if (rolActivo !== 'alumno') { 
    alert('Debes iniciar sesión como alumno para ver tus notas.'); 
    return; 
  }
  abrirVentana('notasAlumno');
  renderBoletinParaAlumno(alumnoActual.dni);
}

function renderBoletinParaAlumno(dni) {
  const cont = document.getElementById('notasAlumnoContent');
  cont.innerHTML = '';

  const notas = cargarNotas().filter(n => n.dni === String(dni));

  let html = '';

  trimestres.forEach((trimNombre, trimIndex) => {
    html += `<h2 style="margin-top:25px;">${trimNombre}</h2>`;

    const notasTrim = notas.filter(n => n.trimestre === trimIndex);

    html += '<table class="boletin"><thead><tr><th>Materias</th>';

    let maxNotas = 0;
    materias.forEach(m => {
      const count = notasTrim.filter(n => n.materia === m).length;
      if (count > maxNotas) maxNotas = count;
    });

    for (let i = 1; i <= maxNotas; i++) html += `<th>Nota ${i}</th>`;
    html += '<th>Promedio</th></tr></thead><tbody>';

    materias.forEach(m => {
      const notasMateria = notasTrim.filter(n => n.materia === m);
      let sum = 0;

      html += `<tr><td style="text-align:left;padding-left:10px">${m}</td>`;

      for (let i = 0; i < maxNotas; i++) {
        if (notasMateria[i]) {
          sum += notasMateria[i].valor;
          html += `<td class="nota-click" data-det='${escapeHtml(JSON.stringify(notasMateria[i]))}'>${notasMateria[i].valor}</td>`;
        } else {
          html += '<td>-</td>';
        }
      }

      const promedio = notasMateria.length
        ? (Math.round((sum / notasMateria.length) * 100) / 100).toFixed(2)
        : '-';

      html += `<td>${promedio}</td></tr>`;
    });

    html += '</tbody></table>';
  });

  cont.innerHTML = html;

  document.querySelectorAll('.nota-click').forEach(td => {
    td.addEventListener('click', () => {
      const det = JSON.parse(unescapeHtml(td.getAttribute('data-det')));
      mostrarDetalleNota(det);
    });
  });
}

/* ==========================
   ---------- DETALLE NOTA ----------
========================== */

function mostrarDetalleNota(n) {
  document.getElementById('detalleMateria').textContent = n.materia;
  document.getElementById('detalleProfesor').textContent = n.profesor;
  document.getElementById('detalleValor').textContent = n.valor;
  document.getElementById('detalleComentario').textContent = n.comentario || '(sin comentario)';
  abrirVentana('detalleNota');
}

/* ==========================
   ---------- LISTA DE ALUMNOS ----------
========================== */

function verListaAlumnos() {
  abrirVentana('listaAlumnos');
  renderListaAlumnos();
  popularSelectAlumnos();
}

// Renderiza lista de alumnos
function renderListaAlumnos() {
  const ul = document.getElementById('listaAlumnosUL');
  ul.innerHTML = '';
  for (let i = 0; i < alumnos.length; i++) {
    const jAlumno = JSON.parse(alumnos[i]);
    const li = document.createElement('li');
    li.textContent = jAlumno.nombre + ' ' + jAlumno.apellido + ' - DNI: ' + jAlumno.dni;
    ul.appendChild(li);
  }
}

/* ==========================
   ---------- TRIMESTRES ----------
========================== */

// Cambia el trimestre interno
function cambiarTrimestreInternal(sel) {
  trimestreSeleccionado = parseInt(sel.value, 10);
  renderBoletinParaAlumno(alumnoActual.dni);
  document.getElementById('trimestreMostrar').textContent = trimestres[trimestreSeleccionado];
}

function setTrimestre(index) {
  trimestreSeleccionado = index;
  document.getElementById('selectTrimestreInternal').value = index;
}

/* ==========================
   ---------- EXPORT CSV ----------
========================== */

/* ==========================
   ---------- IMPRIMIR BOLETÍN COMPLETO (3 TRIMESTRES) ----------
========================== */

function imprimirBoletin() {
  if (rolActivo !== 'alumno') {
    alert("Solo el alumno puede imprimir su boletín.");
    return;
  }

  const notas = cargarNotas().filter(n => n.dni === alumnoActual.dni);

  let html = `
    <html>
    <head>
      <title>Boletín - ${alumnoActual.nombre} ${alumnoActual.apellido}</title>
      <style>
        body { font-family: Arial; padding:20px; }
        h1, h2 { text-align:center; }
        table { width:100%; border-collapse: collapse; margin-top:15px; }
        th, td { border:1px solid #333; padding:8px; text-align:center; }
        th { background:#eee; }
      </style>
    </head>
    <body>

    <h2>${alumnoActual.nombre} ${alumnoActual.apellido} – DNI: ${alumnoActual.dni}</h2>
  `;

  trimestres.forEach((trimNombre, trimIndex) => {
    html += `<h2>${trimNombre}</h2>`;

    const notasTrim = notas.filter(n => n.trimestre === trimIndex);

    html += `<table>
      <thead>
        <tr>
          <th>Materia</th>`;

    // calcular columnas
    let maxNotas = 0;
    materias.forEach(m => {
      const count = notasTrim.filter(n => n.materia === m).length;
      if (count > maxNotas) maxNotas = count;
    });

    for (let i = 1; i <= maxNotas; i++) html += `<th>Nota ${i}</th>`;
    html += `<th>Promedio</th></tr></thead><tbody>`;

    materias.forEach(m => {
      const notasMateria = notasTrim.filter(n => n.materia === m);
      let sum = 0;

      html += `<tr><td>${m}</td>`;

      for (let i = 0; i < maxNotas; i++) {
        if (notasMateria[i]) {
          sum += notasMateria[i].valor;
          html += `<td>${notasMateria[i].valor}</td>`;
        } else {
          html += `<td>-</td>`;
        }
      }

      const prom = notasMateria.length
        ? (sum / notasMateria.length).toFixed(2)
        : '-';

      html += `<td>${prom}</td></tr>`;
    });

    html += `</tbody></table>`;
  });

  html += `
    </body>
    </html>
  `;

  // abrir popup para imprimir
  const vent = window.open("", "_blank");
  vent.document.write(html);
  vent.document.close();
  vent.print();
}

/* ==========================
   ---------- UTILS ----------
========================== */

function escapeHtml(str) { 
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); 
}

function unescapeHtml(s) { 
  return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); 
}

function escapeQuotes(s) { 
  return '"' + String(s).replace(/"/g, '""') + '"'; 
}

/* ==========================
   ---------- INIT ----------
========================== */

window.addEventListener('load', () => {
  cargarAlumnos();
  popularSelectTrimestres();
  popularSelectAlumnos();
  popularSelectMaterias();
});
