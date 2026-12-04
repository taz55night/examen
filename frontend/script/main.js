// Define y ejecuta una IIFE para encapsular los eventos y el arranque principal de la app
(() => {
    // Obtiene las referencias a los módulos api, ui y catalogo desde AppMaquetas
    const { api, ui, catalogo } = window.AppMaquetas;
    // Extrae el objeto dom con los elementos HTML gestionados por ui
    const { dom } = ui;

    // Maneja el envío del formulario de inicio de sesión
    async function manejarLogin(evento) {
        // Evita que el navegador recargue la página al enviar el formulario
        evento.preventDefault();
        if (window.location.search) {
            window.history.replaceState({}, "", "/");
        }

        // Limpia cualquier mensaje de alerta previo en la interfaz
        ui.mostrarAlerta("");

        // Lee y recorta espacios del correo ingresado (o cadena vacía si no existe)
        const correoe = dom.inputCorreoe?.value.trim() || "";
        // Lee la contraseña ingresada (o cadena vacía si no existe)
        const password = dom.inputPassword?.value || "";

        // Valida que ambos campos obligatorios tengan contenido
        if (!correoe || !password) {
            // Muestra una alerta de error indicando que faltan datos
            ui.mostrarAlerta("Completa correo electrónico y contraseña.", "error");
            // Detiene el proceso de login sin enviar la petición
            return;
        }

        // Deshabilita temporalmente el botón de login para evitar envíos duplicados
        if (dom.btnLogin) dom.btnLogin.disabled = true;

        // Protege la llamada de autenticación ante fallos de red
        try {
            // Envía las credenciales al backend a través de api.iniciarSesion
            const { ok, datos } = await api.iniciarSesion(correoe, password);

            // Si la respuesta HTTP falló o el servidor indicó credenciales inválidas
            if (!ok || !datos || !datos.ok) {
                // Muestra el mensaje devuelto por el servidor o un texto genérico de error
                ui.mostrarAlerta(datos?.mensaje || "Credenciales incorrectas.", "error");
                // Termina la función manteniendo al usuario en la vista de login
                return;
            }

            // Limpia los campos del formulario tras iniciar sesión correctamente
            dom.formLogin?.reset();
            // Oculta la tarjeta de aviso de sesión cerrada si estaba visible
            ui.establecerTarjetaSesion(false);
            // Muestra un mensaje de confirmación de inicio de sesión
            ui.mostrarAlerta(datos.mensaje || "Inicio de sesión exitoso.", "exito");
            // Cambia de la vista de login a la vista de catálogo con los datos del usuario
            ui.mostrarVistaCatalogo(datos.usuario);
            // Carga y renderiza los productos del catálogo (no es carga inicial)
            await catalogo.cargar(false);
        } catch {
            // Informa al usuario si hubo un problema de conexión con el servidor
            ui.mostrarAlerta("No se pudo conectar con el servidor para iniciar sesión.", "error");
        } finally {
            // Vuelve a habilitar el botón de login sin importar si hubo éxito o error
            if (dom.btnLogin) dom.btnLogin.disabled = false;
        }
    }

    // Maneja el cierre de sesión al pulsar el botón de logout
    async function manejarLogout() {
        // Impide cerrar sesión por este flujo si la pantalla está bloqueada
        if (ui.estaBloqueada()) return;

        // Maneja posibles errores al comunicarse con el endpoint de logout
        try {
            // Solicita al backend destruir la sesión y limpiar la cookie
            const { datos } = await api.cerrarSesion();

            // Detiene el temporizador periódico de verificación de sesión
            catalogo.detenerMonitor();
            // Limpia alertas activas de la interfaz
            ui.mostrarAlerta("");
            // Regresa la interfaz a la vista de inicio de sesión
            ui.mostrarVistaLogin();
            // Muestra la tarjeta informativa de sesión cerrada
            ui.establecerTarjetaSesion(
                true,
                "Sesión cerrada",
                datos?.mensaje || "Has cerrado sesión correctamente."
            );
        } catch {
            // Muestra una alerta si falla la petición de cierre de sesión
            ui.mostrarAlerta("Error al intentar cerrar la sesión.", "error");
        }
    }

    // Asocia el evento submit del formulario de login a manejarLogin
    dom.formLogin?.addEventListener("submit", manejarLogin);
    // Asocia el clic del botón de cerrar sesión a manejarLogout
    dom.btnLogout?.addEventListener("click", manejarLogout);
    // Asocia el clic del botón para ocultar el aviso de sesión cerrada
    dom.btnOcultarAvisoSesion?.addEventListener("click", () => {
        // Oculta la tarjeta de sesión cerrada
        ui.establecerTarjetaSesion(false);
    });
    // Asocia el clic del botón para reiniciar manualmente una pantalla bloqueada
    dom.btnReiniciarPantalla?.addEventListener("click", () => {
        // Asegura que el monitor de sesión esté detenido antes de reiniciar
        catalogo.detenerMonitor();
        // Restablece el estado de la interfaz y vuelve al login
        ui.reiniciarPantalla();
    });

    // Espera a que el DOM esté completamente cargado para verificar la sesión inicial
    document.addEventListener("DOMContentLoaded", () => {
        // Intenta cargar el catálogo indicando que se trata de la carga inicial
        catalogo.cargar(true);
    });
// Cierra y ejecuta inmediatamente la función anónima
})();