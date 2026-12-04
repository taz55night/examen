// Crea o reutiliza el espacio global AppMaquetas en window para compartir módulos
window.AppMaquetas = window.AppMaquetas || {};

// Define y ejecuta una IIFE para encapsular la interfaz y el DOM bajo AppMaquetas.ui
window.AppMaquetas.ui = (() => {
    // Centraliza las referencias a los elementos del DOM utilizados por la interfaz
    const dom = {
        // Encabezado/cuadro superior visible únicamente en la vista de login
        cuadroTiendaMaquetas: document.getElementById("cuadro-tienda-maquetas"),
        // Contenedor de la sección de inicio de sesión
        vistaLogin: document.getElementById("vista-login"),
        // Contenedor de la sección del catálogo de productos
        vistaCatalogo: document.getElementById("vista-catalogo"),
        // Formulario de inicio de sesión
        formLogin: document.getElementById("form-login"),
        // Campo de entrada para el correo electrónico
        inputCorreoe: document.getElementById("correoe"),
        // Campo de entrada para la contraseña
        inputPassword: document.getElementById("password"),
        // Botón para enviar el formulario de login
        btnLogin: document.getElementById("btn-login"),
        // Botón para cerrar la sesión activa
        btnLogout: document.getElementById("btn-logout"),
        // Contenedor de mensajes de alerta generales en la interfaz
        mensajeInterfaz: document.getElementById("mensaje-interfaz"),
        // Etiqueta donde se muestra el nombre o correo del usuario autenticado
        infoUsuario: document.getElementById("info-usuario"),
        // Contenedor donde se renderizan las tarjetas de maquetas
        listaProductos: document.getElementById("lista-productos"),
        // Tarjeta de aviso cuando la sesión se cierra o caduca
        tarjetaSesionCerrada: document.getElementById("tarjeta-sesion-cerrada"),
        // Título de la tarjeta de sesión cerrada
        tituloSesionCerrada: document.getElementById("titulo-sesion-cerrada"),
        // Texto descriptivo de la tarjeta de sesión cerrada
        textoSesionCerrada: document.getElementById("texto-sesion-cerrada"),
        // Botón para ocultar manualmente la tarjeta de sesión cerrada
        btnOcultarAvisoSesion: document.getElementById("btn-ocultar-aviso-sesion"),
        // Overlay a pantalla completa que bloquea la app ante Error 400 / caducidad
        overlayBloqueo400: document.getElementById("overlay-bloqueo-400"),
        // Título dentro de la tarjeta de bloqueo por Error 400
        tituloBloqueo400: document.getElementById("titulo-bloqueo-400"),
        // Mensaje detallado dentro de la tarjeta de bloqueo por Error 400
        textoBloqueo400: document.getElementById("texto-bloqueo-400"),
        // Botón para reiniciar manualmente la pantalla tras un bloqueo
        btnReiniciarPantalla: document.getElementById("btn-reiniciar-pantalla")
    };

    // Indica si la pantalla se encuentra bloqueada por Error 400 o sesión caducada
    let pantallaBloqueada = false;

    // Devuelve el estado actual de bloqueo de la pantalla
    function estaBloqueada() {
        // Retorna true si está bloqueada o false si opera con normalidad
        return pantallaBloqueada;
    }

    // Muestra u oculta el cuadro superior de login según el parámetro visible
    function establecerCuadroLogin(visible) {
        // Agrega o quita la clase "oculto" si el elemento existe en el DOM
        dom.cuadroTiendaMaquetas?.classList.toggle("oculto", !visible);
    }

    // Muestra u oculta una alerta general con su estilo según el tipo indicado
    function mostrarAlerta(texto, tipo = "info") {
        // Sale si no existe el contenedor de mensajes en el DOM
        if (!dom.mensajeInterfaz) return;

        // Si no hay texto, limpia el mensaje y oculta el elemento
        if (!texto) {
            // Vacía el contenido textual de la alerta
            dom.mensajeInterfaz.textContent = "";
            // Aplica la clase base junto con "oculto" para esconderla
            dom.mensajeInterfaz.className = "alerta oculto";
            // Termina la ejecución de la función
            return;
        }

        // Asigna el texto del mensaje a mostrar
        dom.mensajeInterfaz.textContent = texto;
        // Aplica las clases de estilo correspondientes al tipo (info, exito, error)
        dom.mensajeInterfaz.className = `alerta alerta-${tipo}`;
    }

    // Configura la visibilidad y el contenido de la tarjeta de sesión cerrada
    function establecerTarjetaSesion(visible, titulo = "", mensaje = "") {
        // Sale si la tarjeta no existe en el DOM
        if (!dom.tarjetaSesionCerrada) return;

        // Si debe ocultarse, añade la clase "oculto" y termina
        if (!visible) {
            // Oculta la tarjeta de aviso
            dom.tarjetaSesionCerrada.classList.add("oculto");
            // Sale sin modificar textos
            return;
        }

        // Actualiza el título de la tarjeta si se proporcionó uno
        if (titulo && dom.tituloSesionCerrada) {
            // Escribe el nuevo título
            dom.tituloSesionCerrada.textContent = titulo;
        }
        // Actualiza el mensaje de la tarjeta si se proporcionó uno
        if (mensaje && dom.textoSesionCerrada) {
            // Escribe el nuevo mensaje
            dom.textoSesionCerrada.textContent = mensaje;
        }

        // Quita la clase "oculto" para hacer visible la tarjeta
        dom.tarjetaSesionCerrada.classList.remove("oculto");
    }

    // Activa el bloqueo visual a pantalla completa por Error 400 o sesión caducada
    function activarBloqueoError400(detalle = "") {
        // Marca la pantalla como bloqueada para frenar otros cambios de vista
        pantallaBloqueada = true;

        // Establece el título estándar del bloqueo si el elemento existe
        if (dom.tituloBloqueo400) {
            // Asigna el título del overlay
            dom.tituloBloqueo400.textContent = "Error 400 — Sesión caducada";
        }
        // Establece el mensaje recibido o un texto predeterminado de respaldo
        if (dom.textoBloqueo400) {
            // Asigna el detalle del error
            dom.textoBloqueo400.textContent =
                detalle ||
                "Error 400: La sesión caducó o dejó de ser válida. La pantalla quedó bloqueada y no cambiará automáticamente hasta que la reinicies.";
        }

        // Muestra el overlay de bloqueo quitando la clase "oculto"
        dom.overlayBloqueo400?.classList.remove("oculto");
    }

    // Cambia la interfaz a la vista de inicio de sesión si no está bloqueada
    function mostrarVistaLogin() {
        // No altera la vista si la pantalla permanece bloqueada
        if (pantallaBloqueada) return;
        // Limpia las tarjetas de productos cargadas previamente
        if (dom.listaProductos) dom.listaProductos.innerHTML = "";
        // Muestra el cuadro de login en la cabecera
        establecerCuadroLogin(true);
        // Oculta la sección del catálogo
        dom.vistaCatalogo?.classList.add("oculto");
        // Muestra la sección del formulario de login
        dom.vistaLogin?.classList.remove("oculto");
    }

    // Cambia la interfaz a la vista del catálogo mostrando los datos del usuario
    function mostrarVistaCatalogo(usuario) {
        // No altera la vista si la pantalla permanece bloqueada
        if (pantallaBloqueada) return;
        // Oculta el cuadro superior reservado para la vista de login
        establecerCuadroLogin(false);
        // Oculta la sección del formulario de login
        dom.vistaLogin?.classList.add("oculto");
        // Muestra la sección del catálogo de maquetas
        dom.vistaCatalogo?.classList.remove("oculto");
        // Oculta la tarjeta de sesión cerrada al entrar a una sesión activa
        establecerTarjetaSesion(false);

        // Muestra el identificador del usuario en la barra de sesión si existe el elemento
        if (dom.infoUsuario) {
            // Obtiene el nombre de usuario, correo o un valor genérico por defecto
            const nombre = usuario?.username || usuario?.correoe || usuario?.correo || "Usuario";
            // Escribe el texto de sesión activa en la interfaz
            dom.infoUsuario.textContent = `Sesión activa: ${nombre}`;
        }
    }

    // Reinicia el estado de la interfaz y devuelve al usuario al formulario de login
    function reiniciarPantalla() {
        // Libera el estado de bloqueo de la pantalla
        pantallaBloqueada = false;
        // Oculta el overlay de bloqueo por Error 400
        dom.overlayBloqueo400?.classList.add("oculto");
        // Limpia cualquier alerta visible
        mostrarAlerta("");
        // Oculta la tarjeta de aviso de sesión cerrada
        establecerTarjetaSesion(false);
        // Regresa visualmente a la vista de inicio de sesión
        mostrarVistaLogin();
        // Restablece los campos del formulario de login
        dom.formLogin?.reset();
        // Coloca el foco en el campo de correo electrónico para facilitar reintentar
        dom.inputCorreoe?.focus();
    }

    // Expone públicamente las referencias del DOM y funciones de control visual
    return {
        // Objeto con elementos del DOM
        dom,
        // Función para consultar si la pantalla está bloqueada
        estaBloqueada,
        // Función para mostrar u ocultar alertas
        mostrarAlerta,
        // Función para mostrar u ocultar la tarjeta de sesión cerrada
        establecerTarjetaSesion,
        // Función para activar el overlay de bloqueo por Error 400
        activarBloqueoError400,
        // Función para mostrar la vista de login
        mostrarVistaLogin,
        // Función para mostrar la vista del catálogo
        mostrarVistaCatalogo,
        // Función para reiniciar la interfaz manualmente
        reiniciarPantalla
    };
// Cierra y ejecuta inmediatamente la función anónima
})();