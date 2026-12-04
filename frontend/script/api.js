// Crea o reutiliza el espacio global AppMaquetas en window para compartir módulos
window.AppMaquetas = window.AppMaquetas || {};

// Define y ejecuta una IIFE para encapsular la capa de red bajo AppMaquetas.api
window.AppMaquetas.api = (() => {
    // Función auxiliar asíncrona que envía peticiones HTTP y normaliza la respuesta
    async function peticion(url, opciones = {}) {
        // Realiza la petición fetch incluyendo cookies del mismo origen por defecto
        const respuesta = await fetch(url, {
            // Envía la cookie de sesión solo si la petición va al mismo origen
            credentials: "same-origin",
            // Combina o sobrescribe opciones adicionales como method, headers o body
            ...opciones
        });

        // Intenta parsear el cuerpo como JSON; si falla o viene vacío, devuelve null
        const datos = await respuesta.json().catch(() => null);
        // Devuelve un objeto uniforme con código HTTP, bandera ok y datos parseados
        return { status: respuesta.status, ok: respuesta.ok, datos };
    }

    // Solicita el listado de maquetas al endpoint protegido /api/productos
    function obtenerProductos() {
        // Ejecuta una petición GET hacia /api/productos
        return peticion("/api/productos", { method: "GET" });
    }

    // Envía las credenciales del usuario al endpoint de inicio de sesión
    function iniciarSesion(correoe, password) {
        // La contraseña viaja dentro del body (req.body), nunca en la URL
        return peticion("/api/login", {
            // Usa método POST para enviar datos de autenticación
            method: "POST",
            // Indica al servidor que el cuerpo viene formateado como JSON
            headers: { "Content-Type": "application/json" },
            // Serializa correo y contraseña en una cadena JSON para el cuerpo
            body: JSON.stringify({ correoe, password })
        });
    }

    // Solicita al backend que cierre y destruya la sesión actual
    function cerrarSesion() {
        // Ejecuta una petición POST hacia /api/logout
        return peticion("/api/logout", { method: "POST" });
    }

    // Expone públicamente solo las funciones de comunicación con la API
    return {
        // Referencia a obtenerProductos
        obtenerProductos,
        // Referencia a iniciarSesion
        iniciarSesion,
        // Referencia a cerrarSesion
        cerrarSesion
    };
// Cierra y ejecuta inmediatamente la función anónima
})();