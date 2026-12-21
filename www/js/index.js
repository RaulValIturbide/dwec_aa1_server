import { Api } from "./api.js";

const api = new Api();

// Estado de la página: las categorías cargadas y la que está seleccionada
let categorias = [];
let idCategoriaSeleccionada = null;

window.onload = () => {
  document.getElementById("form-categoria").addEventListener("submit", anadirCategoria);
  document.getElementById("nombre-categoria").addEventListener("input", limpiarErrorCategoria);
  cargarCategorias();
};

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
  // En el siguiente paso aquí se cargarán los sites de la categoría
}

function mostrarErrorCategoria(mensaje) {
  document.getElementById("nombre-categoria").classList.add("is-invalid");
  document.getElementById("error-categoria").textContent = mensaje;
}

function limpiarErrorCategoria() {
  document.getElementById("nombre-categoria").classList.remove("is-invalid");
}
