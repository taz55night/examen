// Función autoejecutable (IIFE) para encapsular el alcance y evitar contaminar el ámbito global
(() => {
    // Extrae el módulo api desde el espacio global de la aplicación
    const { api } = window.AppMaquetas;
    // Define el intervalo de 5000 ms (5 segundos) para comprobar si la sesión sigue activa
    const INTERVALO_SESION_MS = 5000;
    // Define una imagen SVG codificada como data URI para usar cuando no hay imagen o falla su carga
    const IMAGEN_FALLBACK =
        // Prefijo estándar para incrustar un SVG en formato UTF-8 dentro de una URL
        "data:image/svg+xml;utf8," +
        // Codifica los caracteres especiales del SVG para que sea válido como atributo src
        encodeURIComponent(
            // Etiqueta raíz del gráfico vectorial de 300x180 píxeles
            '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 300 180">' +
                // Rectángulo de fondo con tono crema apagado
                '<rect width="300" height="180" fill="#ebe6da"/>' +
                // Texto centrado indicando que no hay imagen disponible
                '<text x="150" y="96" font-family="sans-serif" font-size="14" fill="#555e59" text-anchor="middle">Sin imagen</text>' +
            // Cierra la etiqueta SVG
            "</svg>"
        );

    // Guarda el identificador del intervalo periódico de verificación de sesión (null si está detenido)
    let timerVerificacion = null;
    // Indica si la vista quedó bloqueada por caducidad o error de sesión
    let pantallaBloqueada = false;

    // Agrupa las referencias a los elementos del DOM usados en la vista del catálogo
    const dom = {
        // Elemento donde se muestra el nombre o correo del usuario autenticado
        infoUsuario: document.getElementById("info-usuario"),
        // Contenedor donde se insertan las tarjetas de productos del catálogo
        listaProductos: document.getElementById("lista-productos"),
        // Botón para cerrar la sesión actual
        btnLogout: document.getElementById("btn-logout"),
        // Elemento para mostrar mensajes de alerta o estado en la interfaz
        mensajeInterfaz: document.getElementById("mensaje-interfaz"),
        // Capa superpuesta (overlay) que bloquea la pantalla al detectar sesión caducada
        overlayBloqueo400: document.getElementById("overlay-bloqueo-400"),
        // Título dentro del overlay de bloqueo
        tituloBloqueo400: document.getElementById("titulo-bloqueo-400"),
        // Descripción o detalle dentro del overlay de bloqueo
        textoBloqueo400: document.getElementById("texto-bloqueo-400"),
        // Botón para reiniciar/redirigir desde la pantalla bloqueada
        btnReiniciarPantalla: document.getElementById("btn-reiniciar-pantalla")
    };

    // Muestra o limpia un mensaje de alerta en la interfaz según el texto y el tipo recibido
    function mostrarAlerta(texto, tipo = "info") {
        // Sale si el contenedor de mensajes no existe en el DOM actual
        if (!dom.mensajeInterfaz) return;
        // Si no hay texto, limpia el mensaje y oculta la alerta
        if (!texto) {
            // Vacía el texto mostrado
            dom.mensajeInterfaz.textContent = "";
            // Aplica la clase base junto con "oculto"
            dom.mensajeInterfaz.className = "alerta oculto";
            // Termina la ejecución de la función
            return;
        }
        // Asigna el mensaje a mostrar en pantalla
        dom.mensajeInterfaz.textContent = texto;
        // Aplica las clases visuales correspondientes al tipo de alerta (info, error, etc.)
        dom.mensajeInterfaz.className = `alerta alerta-${tipo}`;
    }

    // Activa el overlay de bloqueo cuando se detecta que la sesión caducó o no es válida
    function activarBloqueoError400(detalle = "") {
        // Marca la bandera global indicando que la pantalla está bloqueada
        pantallaBloqueada = true;
        // Actualiza el título del overlay si el elemento existe
        if (dom.tituloBloqueo400) {
            // Establece el encabezado del bloqueo
            dom.tituloBloqueo400.textContent = "Error 400 — Sesión caducada";
        }
        // Actualiza el texto explicativo del overlay si el elemento existe
        if (dom.textoBloqueo400) {
            // Usa el detalle recibido o un mensaje por defecto
            dom.textoBloqueo400.textContent =
                detalle ||
                "Error 400: La sesión caducó o dejó de ser válida. La pantalla quedó bloqueada hasta que la reinicies.";
        }
        // Quita la clase "oculto" para hacer visible el overlay de bloqueo
        dom.overlayBloqueo400?.classList.remove("oculto");
    }

    // Detiene el intervalo periódico de verificación de sesión si está activo
    function detenerMonitor() {
        // Comprueba que exista un temporizador en ejecución
        if (timerVerificacion !== null) {
            // Cancela el intervalo en el navegador
            clearInterval(timerVerificacion);
            // Restablece la variable del temporizador a null
            timerVerificacion = null;
        }
    }

    // Inicia la comprobación periódica del estado de la sesión cada INTERVALO_SESION_MS
    function iniciarMonitor() {
        // Evita duplicar intervalos limpiando cualquiera previo
        detenerMonitor();
        // No inicia el monitor si la pantalla ya está bloqueada
        if (pantallaBloqueada) return;
        // Programa la revisión periódica de expiración de sesión
        timerVerificacion = setInterval(() => {
            // Llama a la función que consulta el estado de la sesión en el backend
            revisarExpiracionSesion();
        // Pasa el tiempo de espera entre cada verificación
        }, INTERVALO_SESION_MS);
    }

    // Muestra en la interfaz los datos identificativos del usuario autenticado
    function renderizarUsuario(usuario) {
        // Sale si no existe el elemento infoUsuario en el DOM
        if (!dom.infoUsuario) return;
        // Obtiene el nombre de usuario, correo o un valor por defecto si no vienen definidos
        const nombre = usuario?.username || usuario?.correoe || usuario?.correo || "Usuario";
        // Escribe el estado de la sesión activa en pantalla
        dom.infoUsuario.textContent = `Sesión activa: ${nombre}`;
    }

    // Renderiza las tarjetas de maquetas dentro del contenedor de productos
    function renderizarProductos(productos) {
        // No renderiza si falta el contenedor o si la pantalla está bloqueada
        if (!dom.listaProductos || pantallaBloqueada) return;
        // Limpia cualquier contenido previo antes de dibujar los productos
        dom.listaProductos.innerHTML = "";

        // Verifica que productos sea un arreglo y contenga al menos un elemento
        if (!Array.isArray(productos) || productos.length === 0) {
            // Muestra un mensaje indicando que el catálogo está vacío
            dom.listaProductos.innerHTML = "<p>No hay maquetas disponibles en el catálogo.</p>";
            // Finaliza la función
            return;
        }

        // Recorre cada producto recibido desde la API para construir su tarjeta HTML
        productos.forEach((producto) => {
            // Crea un elemento <article> para representar una tarjeta de producto
            const tarjeta = document.createElement("article");
            // Asigna la clase CSS de la tarjeta
            tarjeta.className = "tarjeta-producto";

            // Limpia espacios en blanco del nombre de archivo de imagen del producto
            const nombreImagen = (producto.imagen || "").trim();
            // Construye la ruta de la imagen codificada o recurre a IMAGEN_FALLBACK si no hay nombre
            const rutaImagen = nombreImagen
                ? `/img/${encodeURIComponent(nombreImagen)}`
                : IMAGEN_FALLBACK;

            // Inserta la estructura interna de la tarjeta con los datos del producto
            tarjeta.innerHTML = `
                <div>
                    <div class="contenedor-imagen-producto">
                        <img
                            src="${rutaImagen}"
                            alt="${producto.nombre || "Maqueta"}"
                            class="imagen-producto"
                        >
                    </div>
                    <h3>${producto.nombre || "Sin nombre"}</h3>
                    <p class="meta-producto">Escala: ${producto.escala || "N/A"} · ${producto.categoria || "General"}</p>
                    <p class="descripcion-producto">${producto.descripcion || "Sin descripción disponible."}</p>
                </div>
                <div class="pie-producto">
                    <p class="precio-producto">$${Number(producto.precio || 0).toFixed(2)}</p>
                    <p class="stock-producto">Disponibles: ${Number(producto.stock || 0)}</p>
                </div>
            `;

            // Busca la etiqueta <img> dentro de la tarjeta recién creada
            const img = tarjeta.querySelector("img");
            // Si existe la imagen, le agrega un manejador por si falla al cargar desde el servidor
            if (img) {
                // Escucha el evento "error" de carga de imagen
                img.addEventListener("error", () => {
                    // Evita un bucle infinito comprobando que no esté ya usando la imagen fallback
                    if (img.src !== IMAGEN_FALLBACK) {
                        // Sustituye la imagen rota por el SVG de respaldo
                        img.src = IMAGEN_FALLBACK;
                    }
                });
            }

            // Agrega la tarjeta completa al contenedor principal del catálogo
            dom.listaProductos.appendChild(tarjeta);
        });
    }

    // Consulta periódicamente al backend para detectar si la sesión expiró o se invalidó
    async function revisarExpiracionSesion() {
        // No ejecuta la comprobación si la pantalla ya está bloqueada
        if (pantallaBloqueada) return;
        // Intenta verificar la sesión llamando al endpoint de productos
        try {
            // Solicita los productos al backend para validar la cookie/sesión activa
            const { status, datos } = await api.obtenerProductos();
            // Si el servidor responde 401 o 400, la sesión ya no es válida
            if (status === 401 || status === 400) {
                // Detiene el intervalo periódico de verificación
                detenerMonitor();
                // Activa el bloqueo visual en pantalla con el mensaje del servidor o uno por defecto
                activarBloqueoError400(
                    datos?.mensaje ||
                        "Error 400: Tu sesión caducó. Reinicia la pantalla manualmente para continuar."
                );
            }
        // Captura errores de red o conexión sin romper el ciclo
        } catch {
            // Reintenta en el próximo ciclo
        }
    }

    // Carga los datos del usuario y los productos desde la API al iniciar o actualizar el catálogo
    async function cargar(esCargaInicial = false) {
        // Evita cargar datos si la pantalla ya está bloqueada
        if (pantallaBloqueada) return;
        // Intenta obtener los productos y validar la sesión en el backend
        try {
            // Realiza la petición a la API y desestructura el estado HTTP, ok y datos JSON
            const { status, ok, datos } = await api.obtenerProductos();

            // Si la respuesta es 401 o 400, significa que no hay sesión válida
            if (status === 401 || status === 400) {
                // Detiene el monitor de sesión
                detenerMonitor();
                // Si es la carga inicial de la página, redirige directamente al login
                if (esCargaInicial) {
                    // Reemplaza la URL actual por la del login con el motivo en la query string
                    window.location.replace("/login.html?motivo=expirada");
                    // Detiene la ejecución posterior de cargar()
                    return;
                }
                // Si no era carga inicial, bloquea la pantalla con el aviso correspondiente
                activarBloqueoError400(
                    datos?.mensaje ||
                        "Error 400: Tu sesión caducó. Reinicia la pantalla manualmente para continuar."
                );
                // Sale de la función
                return;
            }

            // Si la petición no fue exitosa o los datos no indican ok: true, muestra un error
            if (!ok || !datos || !datos.ok) {
                // Muestra la alerta de error al usuario
                mostrarAlerta(datos?.mensaje || "No se pudo cargar el catálogo.", "error");
                // Termina la función
                return;
            }

            // Dibuja la información del usuario en sesión
            renderizarUsuario(datos.usuario);
            // Dibuja las tarjetas de productos recibidas
            renderizarProductos(datos.productos);
            // Inicia el monitoreo periódico de la sesión
            iniciarMonitor();
        // Captura fallos de red o excepciones inesperadas durante la carga
        } catch {
            // Informa al usuario que hubo un problema de conexión con el servidor
            mostrarAlerta("Error de conexión con el servidor al cargar el catálogo.", "error");
        }
    }

    // Gestiona el cierre de sesión cuando el usuario pulsa el botón de logout
    async function manejarLogout() {
        // Evita actuar si la pantalla está bloqueada
        if (pantallaBloqueada) return;
        // Intenta cerrar la sesión en el backend
        try {
            // Llama al endpoint de cierre de sesión de la API
            await api.cerrarSesion();
            // Detiene la vigilancia periódica de sesión
            detenerMonitor();
            // Redirige al login indicando que se cerró sesión manualmente
            window.location.replace("/login.html?motivo=logout");
        // Si falla la petición de logout, muestra una alerta de error
        } catch {
            // Muestra mensaje de fallo al cerrar sesión
            mostrarAlerta("Error al intentar cerrar la sesión.", "error");
        }
    }

    // Registra el evento click del botón de cerrar sesión si existe en el DOM
    dom.btnLogout?.addEventListener("click", manejarLogout);
    // Registra el evento click del botón de reiniciar pantalla desde el overlay de bloqueo
    dom.btnReiniciarPantalla?.addEventListener("click", () => {
        // Detiene el monitor antes de redirigir
        detenerMonitor();
        // Redirige al login por sesión expirada
        window.location.replace("/login.html?motivo=expirada");
    });

    // Espera a que el DOM esté completamente cargado para disparar la carga inicial del catálogo
    document.addEventListener("DOMContentLoaded", () => {
        // Ejecuta cargar(true) indicando que es la carga inicial de la vista
        cargar(true);
    });
// Cierra y ejecuta inmediatamente la función anónima encapsulada
})();