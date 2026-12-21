import { Api } from "./api.js";

const api = new Api();

window.onload = () => {
  cargarCategorias();
};

async function cargarCategorias() {
  const lista = document.getElementById("lista-categorias");
  lista.innerHTML = "";

  try {
    const categorias = await api.getCategorias();
    categorias.forEach((categoria) => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.textContent = categoria.name;
      lista.appendChild(li);
    });
  } catch (error) {
    lista.innerHTML = '<li class="list-group-item text-danger">No se pudo conectar con el servidor</li>';
  }
}
