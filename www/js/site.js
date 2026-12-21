import { Api } from "./api.js";

const api = new Api();

// El id de la categoría llega en la URL: site.html?categoria=5
const idCategoria = new URLSearchParams(window.location.search).get("categoria");

// Ids de los campos que no pueden quedar vacíos
const camposObligatorios = ["site-nombre", "site-usuario", "site-password"];

window.onload = () => {
  document.getElementById("enlace-volver").href = `index.html?categoria=${idCategoria}`;
  document.getElementById("form-site").addEventListener("submit", guardarSite);
  document.getElementById("boton-ver-password").addEventListener("click", alternarPassword);

  // Validación al salir de cada campo (blur) y limpieza del error al escribir
  camposObligatorios.forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => validarCampo(id));
    input.addEventListener("input", () => input.classList.remove("is-invalid"));
  });

  cargarCategoria();
};

async function cargarCategoria() {
  if (!idCategoria) {
    mostrarErrorGeneral("No se ha indicado la categoría");
    return;
  }

  try {
    const categoria = await api.getCategoria(idCategoria);
    document.getElementById("titulo-categoria").textContent = `Nuevo site en "${categoria.name}"`;
  } catch (e) {
    mostrarErrorGeneral("La categoría no existe o el servidor no responde");
  }
}

// Marca el campo en rojo si está vacío. Devuelve true si es válido
function validarCampo(id) {
  const input = document.getElementById(id);
  const valido = input.value.trim() !== "";
  input.classList.toggle("is-invalid", !valido);
  return valido;
}

function leerCampo(id) {
  return document.getElementById(id).value.trim();
}

async function guardarSite(evento) {
  evento.preventDefault();

  // map valida todos los campos (y los marca en rojo a la vez), no solo el primero que falle
  const resultados = camposObligatorios.map(validarCampo);
  if (resultados.includes(false)) {
    return;
  }

  const site = {
    name: leerCampo("site-nombre"),
    url: leerCampo("site-url"),
    user: leerCampo("site-usuario"),
    password: document.getElementById("site-password").value,
    description: leerCampo("site-descripcion")
  };

  const boton = document.getElementById("boton-guardar");
  boton.disabled = true; // evita guardar dos veces con doble clic

  try {
    await api.crearSite(idCategoria, site);
    // Volvemos a la página principal con la categoría seleccionada
    window.location.href = `index.html?categoria=${idCategoria}`;
  } catch (e) {
    mostrarErrorGeneral("No se pudo guardar el site");
    boton.disabled = false;
  }
}

function alternarPassword() {
  const input = document.getElementById("site-password");
  const boton = document.getElementById("boton-ver-password");
  const oculta = input.type === "password";
  input.type = oculta ? "text" : "password";
  boton.textContent = oculta ? "Ocultar" : "Ver";
}

function mostrarErrorGeneral(mensaje) {
  const caja = document.getElementById("error-general");
  caja.textContent = mensaje;
  caja.classList.remove("d-none");
}
