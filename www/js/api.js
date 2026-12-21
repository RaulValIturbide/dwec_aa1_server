export class Api {
  constructor(urlBase = "http://localhost:3000") {
    this.urlBase = urlBase;
  }

  // Hace la petición y lanza un error si el servidor no responde bien
  async peticion(ruta, opciones = {}) {
    const respuesta = await fetch(this.urlBase + ruta, opciones);
    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} en ${ruta}`);
    }
    return respuesta;
  }

  async getCategorias() {
    const respuesta = await this.peticion("/categories");
    return respuesta.json();
  }

  async getCategoria(id) {
    const respuesta = await this.peticion(`/categories/${id}`);
    return respuesta.json();
  }

  async crearCategoria(nombre) {
    const respuesta = await this.peticion("/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nombre })
    });
    return respuesta.json();
  }

  async borrarCategoria(id) {
    await this.peticion(`/categories/${id}`, { method: "DELETE" });
  }

  async crearSite(idCategoria, site) {
    const respuesta = await this.peticion(`/categories/${idCategoria}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(site)
    });
    return respuesta.json();
  }

  async borrarSite(id) {
    await this.peticion(`/sites/${id}`, { method: "DELETE" });
  }
}
