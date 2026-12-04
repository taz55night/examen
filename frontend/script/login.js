// Función autoejecutable (IIFE) para aislar el código y evitar contaminar el ámbito global
(() => {
    // Extrae el módulo api desde el objeto global de la aplicación
    const { api } = window.AppMaquetas;

    // Agrupa las referencias a los elementos del DOM usados en la vista de inicio de sesión
    const dom = {
        // Formulario principal de login
        formLogin: document.getElementById("form-login"),
        // Campo de entrada para el correo electrónico
        inputCorreoe: document.getElementById("correoe"),
        // Campo de entrada para la contraseña
        inputPassword: document.getElementById("password"),
        // Botón para enviar el formulario de inicio de sesión
        btnLogin: document.getElementById("btn-login"),
        // Contenedor para mostrar alertas o mensajes de estado en la interfaz
        mensajeInterfaz: document.getElementById("mensaje-interfaz"),
        // Tarjeta informativa mostrada cuando la sesión se cerró o expiró
        tarjetaSesion: document.getElementById("tarjeta-sesion-cerrada"),
        // Título dentro de la tarjeta de aviso de sesión
        tituloSesion: document.getElementById("titulo-sesion-cerrada"),
        // Texto descriptivo dentro de la tarjeta de aviso de sesión
        textoSesion: document.getElementById("texto-sesion-cerrada"),
        // Botón para ocultar manualmente la tarjeta de aviso de sesión
        btnOcultarAviso: document.getElementById("btn-ocultar-aviso-sesion")
    };

    // Muestra u oculta un mensaje de alerta según el texto y el tipo indicado
    function mostrarAlerta(texto, tipo = "info") {
        // Sale si no existe el contenedor de mensajes en el DOM
        if (!dom.mensajeInterfaz) return;
        // Si no hay texto, limpia el mensaje y oculta el elemento
        if (!texto) {
            // Borra el contenido textual de la alerta
            dom.mensajeInterfaz.textContent = "";
            // Aplica la clase base junto con "oculto"
            dom.mensajeInterfaz.className = "alerta oculto";
            // Termina la ejecución de la función
            return;
        }
        // Asigna el texto de la alerta
        dom.mensajeInterfaz.textContent = texto;
        // Aplica las clases visuales correspondientes al tipo de alerta (info, error, etc.)
        dom.mensajeInterfaz.className = `alerta alerta-${tipo}`;
    }

    // Controla la visibilidad y el contenido de la tarjeta de aviso sobre el estado de la sesión
    function establecerTarjetaSesion(visible, titulo = "", mensaje = "") {
        // Sale si la tarjeta no existe en el DOM
        if (!dom.tarjetaSesion) return;
        // Si no debe mostrarse, añade la clase "oculto" y termina
        if (!visible) {
            // Oculta la tarjeta en la interfaz
            dom.tarjetaSesion.classList.add("oculto");
            // Finaliza la función
            return;
        }
        // Actualiza el título de la tarjeta si se proporcionó uno y el elemento existe
        if (titulo && dom.tituloSesion) dom.tituloSesion.textContent = titulo;
        // Actualiza el mensaje de la tarjeta si se proporcionó uno y el elemento existe
        if (mensaje && dom.textoSesion) dom.textoSesion.textContent = mensaje;
        // Quita la clase "oculto" para hacer visible la tarjeta
        dom.tarjetaSesion.classList.remove("oculto");
    }

    // Comprueba si ya existe una sesión activa consultando el endpoint protegido de productos
    async function verificarSesionActiva() {
        // Intenta consultar el estado de la sesión mediante la API
        try {
            // Llama a obtenerProductos para verificar si la cookie de sesión es válida
            const { ok, datos } = await api.obtenerProductos();
            // Si la respuesta es exitosa y datos.ok es verdadero, el usuario ya tiene sesión
            if (ok && datos && datos.ok) {
                // Redirige a la página principal reemplazando la entrada actual del historial
                window.location.replace("/index.html");
            }
        // Captura fallos de red o respuestas no autorizadas sin interrumpir la carga
        } catch {
            // Si no hay sesión activa o falla la red, permanece en login
        }
    }

    // Maneja el envío del formulario de inicio de sesión
    async function manejarLogin(evento) {
        // Evita el envío tradicional del formulario por el navegador
        evento.preventDefault();
        // Si la URL tiene parámetros de consulta (?...), limpia la barra hacia /login.html
        if (window.location.search) {
            // Reemplaza la URL visible sin recargar la página
            window.history.replaceState({}, "", "/login.html");
        }

        // Limpia cualquier alerta previa antes de validar y enviar
        mostrarAlerta("");

        // Obtiene el correo sin espacios en los extremos (o cadena vacía si no existe)
        const correoe = dom.inputCorreoe?.value.trim() || "";
        // Obtiene la contraseña ingresada (o cadena vacía si no existe)
        const password = dom.inputPassword?.value || "";

        // Valida que ambos campos estén completos antes de hacer la petición
        if (!correoe || !password) {
            // Muestra un mensaje de error pidiendo ambos datos
            mostrarAlerta("Completa correo electrónico y contraseña.", "error");
            // Detiene el envío
            return;
        }

        // Deshabilita el botón de login mientras se procesa la solicitud
        if (dom.btnLogin) dom.btnLogin.disabled = true;

        // Intenta autenticar al usuario contra el backend
        try {
            // Envía las credenciales al endpoint de login
            const { ok, datos } = await api.iniciarSesion(correoe, password);

            // Si la respuesta HTTP no fue ok o datos.ok es falso, muestra error de credenciales
            if (!ok || !datos || !datos.ok) {
                // Muestra el mensaje devuelto por el servidor o uno genérico
                mostrarAlerta(datos?.mensaje || "Credenciales incorrectas.", "error");
                // Termina sin redirigir
                return;
            }

            // Limpia los campos del formulario tras un inicio de sesión exitoso
            dom.formLogin?.reset();
            // Oculta la tarjeta de aviso de sesión si estaba visible
            establecerTarjetaSesion(false);
            // Navega hacia la página principal del catálogo
            window.location.assign("/index.html");
        // Captura errores de conexión o red al intentar iniciar sesión
        } catch {
            // Informa al usuario que no hubo comunicación con el servidor
            mostrarAlerta("No se pudo conectar con el servidor para iniciar sesión.", "error");
        // Se ejecuta siempre al terminar el intento (haya éxito o error)
        } finally {
            // Vuelve a habilitar el botón de inicio de sesión si existe en el DOM
            if (dom.btnLogin) dom.btnLogin.disabled = false;
        }
    }

    // Revisa si la URL trae un parámetro "motivo" para mostrar el aviso correspondiente
    function revisarParametrosUrl() {
        // Analiza los parámetros de consulta de la URL actual
        const params = new URLSearchParams(window.location.search);
        // Lee el valor del parámetro "motivo"
        const motivo = params.get("motivo");
        // Si el motivo es "logout", muestra confirmación de cierre de sesión
        if (motivo === "logout") {
            // Muestra la tarjeta indicando que se cerró sesión correctamente
            establecerTarjetaSesion(true, "Sesión cerrada", "Has cerrado sesión correctamente.");
        // Si el motivo es "expirada", informa que la sesión caducó o no está activa
        } else if (motivo === "expirada") {
            // Muestra la tarjeta invitando a iniciar sesión nuevamente
            establecerTarjetaSesion(
                true,
                "Sesión caducada",
                "Tu sesión no está activa o caducó. Inicia sesión de nuevo."
            );
        }
    }

    // Asocia el evento submit del formulario a la función manejarLogin si el formulario existe
    dom.formLogin?.addEventListener("submit", manejarLogin);
    // Asocia el clic del botón de cerrar aviso para ocultar la tarjeta de sesión
    dom.btnOcultarAviso?.addEventListener("click", () => establecerTarjetaSesion(false));

    // Espera a que el DOM esté listo para revisar el motivo en la URL y comprobar la sesión
    document.addEventListener("DOMContentLoaded", () => {
        // Muestra la tarjeta de sesión si viene ?motivo=logout o ?motivo=expirada
        revisarParametrosUrl();
        // Redirige a /index.html si ya existe una sesión activa
        verificarSesionActiva();
    });
// Cierra y ejecuta inmediatamente la función anónima encapsulada
})();