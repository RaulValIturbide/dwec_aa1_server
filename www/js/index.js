import { Api } from "./api.js";

const api = new Api();

// Estado de la página: las categorías cargadas y la que está seleccionada
let categorias = [];
let idCategoriaSeleccionada = null;

window.onload = async () => {
  document.getElementById("form-categoria").addEventListener("submit", anadirCategoria);
  document.getElementById("nombre-categoria").addEventListener("input", limpiarErrorCategoria);
  await cargarCategorias();
  seleccionarCategoriaDeLaUrl();
};

// Al volver de site.html llega index.html?categoria=5: la dejamos seleccionada
function seleccionarCategoriaDeLaUrl() {
  const id = Number(new URLSearchParams(window.location.search).get("categoria"));
  const categoria = categorias.find((c) => c.id === id);
  if (categoria) {
    seleccionarCategoria(categoria);
  }
}

// ---------- Categorías ----------

async function cargarCategorias() {
  try {
    categorias = await api.getCategorias();
    pintarCategorias();
  } catch (error) {
    const lista = document.getElementById("lista-categorias");
    lista.innerHTML = '<li class="list-group-item text-danger">No se pudo conectar con el servidor</li>';
  }
}

function pintarCategorias() {
  const lista = document.getElementById("lista-categorias");
  lista.innerHTML = "";

  categorias.forEach((categoria) => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    if (categoria.id === idCategoriaSeleccionada) {
      li.classList.add("active");
    }

    const nombre = document.createElement("span");
    nombre.className = "flex-grow-1";
    nombre.setAttribute("role", "button");
    nombre.textContent = categoria.name;
    nombre.addEventListener("click", () => seleccionarCategoria(categoria));

    const botonBorrar = document.createElement("button");
    botonBorrar.className = "btn btn-sm btn-danger";
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener("click", () => borrarCategoria(categoria));

    li.append(nombre, botonBorrar);
    lista.appendChild(li);
  });
}

// Devuelve el texto del error, o "" si el nombre es válido
function validarNombreCategoria(nombre) {
  if (nombre === "") {
    return "El nombre no puede estar vacío";
  }
  if (nombre.length < 3 || nombre.length > 30) {
    return "El nombre debe tener entre 3 y 30 caracteres";
  }
  const repetido = categorias.some((c) => c.name.toLowerCase() === nombre.toLowerCase());
  if (repetido) {
    return "Ya existe una categoría con ese nombre";
  }
  return "";
}

async function anadirCategoria(evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  const input = document.getElementById("nombre-categoria");
  const nombre = input.value.trim();

  const error = validarNombreCategoria(nombre);
  if (error !== "") {
    mostrarErrorCategoria(error);
    return;
  }

  try {
    const nueva = await api.crearCategoria(nombre);
    categorias.push(nueva);
    pintarCategorias();
    input.value = "";
  } catch (e) {
    mostrarErrorCategoria("No se pudo guardar la categoría");
  }
}

async function borrarCategoria(categoria) {
  const confirmado = confirm(`¿Seguro que quieres borrar la categoría "${categoria.name}"?`);
  if (!confirmado) {
    return;
  }

  try {
    await api.borrarCategoria(categoria.id);
    categorias = categorias.filter((c) => c.id !== categoria.id);
    if (categoria.id === idCategoriaSeleccionada) {
      idCategoriaSeleccionada = null;
      document.getElementById("titulo-sites").textContent = "Selecciona una categoría";
      document.getElementById("zona-sites").innerHTML = "";
    }
    pintarCategorias();
  } catch (e) {
    alert("No se pudo borrar la categoría");
  }
}

function seleccionarCategoria(categoria) {
  idCategoriaSeleccionada = categoria.id;
  pintarCategorias();
  document.getElementById("titulo-sites").textContent = categoria.name;
  cargarSites(categoria.id);
}

function mostrarErrorCategoria(mensaje) {
  document.getElementById("nombre-categoria").classList.add("is-invalid");
  document.getElementById("error-categoria").textContent = mensaje;
}

function limpiarErrorCategoria() {
  document.getElementById("nombre-categoria").classList.remove("is-invalid");
}

// ---------- Sites ----------

async function cargarSites(idCategoria) {
  const zona = document.getElementById("zona-sites");
  zona.innerHTML = '<p class="text-muted">Cargando sites...</p>';

  try {
    const categoria = await api.getCategoria(idCategoria);
    pintarSites(categoria.sites);
  } catch (e) {
    zona.innerHTML = '<p class="text-danger">No se pudieron cargar los sites</p>';
  }
}

function pintarSites(sites) {
  const zona = document.getElementById("zona-sites");
  zona.innerHTML = "";

  // Botón que lleva a la página de añadir site, con la categoría en la URL
  const botonNuevo = document.createElement("a");
  botonNuevo.className = "btn btn-success mb-3";
  botonNuevo.href = `site.html?categoria=${idCategoriaSeleccionada}`;
  botonNuevo.textContent = "+ Añadir site";
  zona.appendChild(botonNuevo);

  if (sites.length === 0) {
    const aviso = document.createElement("p");
    aviso.className = "text-muted";
    aviso.textContent = "Esta categoría no tiene sites";
    zona.appendChild(aviso);
    return;
  }

  const tabla = document.createElement("table");
  tabla.className = "table table-striped align-middle bg-white";
  tabla.innerHTML = `
    <thead>
      <tr><th>Nombre</th><th>Usuario</th><th>Contraseña</th><th></th></tr>
    </thead>`;

  const cuerpo = document.createElement("tbody");
  sites.forEach((site) => {
    cuerpo.appendChild(crearFilaSite(site));
  });

  tabla.appendChild(cuerpo);
  zona.appendChild(tabla);
}

function crearFilaSite(site) {
  const fila = document.createElement("tr");

  const celdaNombre = document.createElement("td");
  celdaNombre.textContent = site.name;

  const celdaUsuario = document.createElement("td");
  celdaUsuario.textContent = site.user;

  // La contraseña se muestra oculta y un botón permite verla
  const celdaPassword = document.createElement("td");
  const textoPassword = document.createElement("span");
  textoPassword.className = "font-monospace me-2";
  textoPassword.textContent = "********";

  const botonVer = document.createElement("button");
  botonVer.className = "btn btn-sm btn-outline-secondary";
  botonVer.textContent = "Ver";
  botonVer.addEventListener("click", () => {
    const oculta = botonVer.textContent === "Ver";
    textoPassword.textContent = oculta ? site.password : "********";
    botonVer.textContent = oculta ? "Ocultar" : "Ver";
  });
  celdaPassword.append(textoPassword, botonVer);

  const celdaAcciones = document.createElement("td");
  celdaAcciones.className = "text-end";
  const botonBorrar = document.createElement("button");
  botonBorrar.className = "btn btn-sm btn-danger";
  botonBorrar.textContent = "Borrar";
  botonBorrar.addEventListener("click", () => borrarSite(site, fila));
  celdaAcciones.appendChild(botonBorrar);

  fila.append(celdaNombre, celdaUsuario, celdaPassword, celdaAcciones);
  return fila;
}

async function borrarSite(site, fila) {
  const confirmado = confirm(`¿Seguro que quieres borrar el site "${site.name}"?`);
  if (!confirmado) {
    return;
  }

  try {
    await api.borrarSite(site.id);
    fila.remove();
    // Si era el último site, mostramos el mensaje de categoría vacía
    if (document.querySelectorAll("#zona-sites tbody tr").length === 0) {
      pintarSites([]);
    }
  } catch (e) {
    alert("No se pudo borrar el site");
  }
}
