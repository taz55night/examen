// Importa las funciones de consulta a la base de datos desde el módulo del modelo
const { buscarUsuarioPorCorreo, obtenerProductos } = require("../models/model");
// Carga la configuración de la aplicación (incluyendo el nombre de la cookie de sesión)
const config = require("../config/config");

// Controlador asíncrono para autenticar al usuario y crear su sesión
async function loginUsuario(req, res) {
    // Envuelve la lógica en try/catch para capturar errores inesperados del servidor
    try {
        // Nunca por params ni query: todo llega en req.body
        const correoe = (req.body?.correoe || req.body?.correo || "").trim();
        // Obtiene la contraseña enviada en el cuerpo de la petición o una cadena vacía
        const password = req.body?.password || "";

        // Verifica que tanto el correo como la contraseña hayan sido proporcionados
        if (!correoe || !password) {
            // Responde con HTTP 400 (Bad Request) si falta algún campo obligatorio
            return res.status(400).json({
                // Indica que la operación no procedió
                ok: false,
                // Envía el mensaje de validación al cliente
                mensaje: "Completa correo electrónico y contraseña."
            });
        }

        // Consulta en la base de datos si existe un usuario con ese correo
        const usuario = await buscarUsuarioPorCorreo(correoe);

        // Comprueba que el usuario exista y que su contraseña coincida con la enviada
        if (!usuario || usuario.password !== password) {
            // Responde con HTTP 401 (Unauthorized) cuando las credenciales no son válidas
            return res.status(401).json({
                // Indica fallo en la autenticación
                ok: false,
                // Informa que los datos de acceso son incorrectos
                mensaje: "Correo o contraseña incorrectos."
            });
        }

        // Construye un objeto limpio con los datos del usuario 
        const datosUsuario = {
            // Identificador único del usuario en la BD
            id: usuario.id,
            // Nombre de usuario para mostrar en la interfaz
            username: usuario.username,
            // Correo electrónico registrado del usuario
            correoe: usuario.correoe
        };

        // Guarda los datos del usuario dentro de la sesión del servidor
        req.session.usuario = datosUsuario;

        // Responde con HTTP 200 indicando que el inicio de sesión fue exitoso
        return res.status(200).json({
            // Confirma el éxito de la operación
            ok: true,
            // Mensaje descriptivo para la interfaz
            mensaje: "Inicio de sesión exitoso.",
            // Devuelve los datos del usuario autenticado
            usuario: datosUsuario
        });
    // Captura cualquier excepción ocurrida durante el proceso de login
    } catch (error) {
        // Registra el error técnico en la consola del servidor
        console.error("Error en loginUsuario:", error);
        // Responde con HTTP 500 (Internal Server Error) sin exponer detalles internos
        return res.status(500).json({
            // Indica fallo del servidor
            ok: false,
            // Mensaje genérico de error
            mensaje: "Error interno del servidor."
        });
    }
}

// Controlador para cerrar la sesión del usuario y eliminar la cookie correspondiente
function logoutUsuario(req, res) {
    // Si no existe objeto de sesión en la petición, responde directamente como cerrada
    if (!req.session) {
        // Retorna HTTP 200 indicando cierre correcto
        return res.status(200).json({
            // Confirma el resultado
            ok: true,
            // Mensaje para el cliente
            mensaje: "Sesión cerrada correctamente."
        });
    }

    // Destruye la sesión almacenada en el servidor
    req.session.destroy((err) => {
        // Si ocurre un error al destruir la sesión, maneja el fallo
        if (err) {
            // Imprime el error en consola para depuración
            console.error("Error al cerrar sesión:", err);
            // Responde con HTTP 500 si no se pudo destruir la sesión
            return res.status(500).json({
                // Indica que no se completó el cierre
                ok: false,
                // Mensaje de error al cliente
                mensaje: "No se pudo cerrar la sesión."
            });
        }

        // Borra la cookie de sesión en el navegador usando el nombre configurado
        res.clearCookie(config.session.name);
        // Responde con HTTP 200 confirmando que la sesión se cerró
        return res.status(200).json({
            // Confirma el cierre de sesión
            ok: true,
            // Mensaje informativo para el usuario
            mensaje: "Has cerrado sesión correctamente."
        });
    });
}

// Controlador asíncrono para devolver el catálogo de maquetas si hay sesión activa
async function listarProductos(req, res) {
    // Protege la consulta ante errores de sesión o de base de datos
    try {
        // Verifica que exista una sesión activa y un usuario autenticado en ella
        if (!req.session || !req.session.usuario) {
            // Responde con HTTP 401 si no hay sesión o ya caducó
            return res.status(401).json({
                // Indica acceso no autorizado
                ok: false,
                // Explica el motivo al cliente
                mensaje: "No has iniciado sesión o tu sesión caducó."
            });
        }

        // Consulta los productos disponibles en la base de datos a través del modelo
        const productos = await obtenerProductos();

        // Responde con HTTP 200 incluyendo los datos del usuario en sesión y los productos
        return res.status(200).json({
            // Confirma que la consulta se realizó correctamente
            ok: true,
            // Incluye la información del usuario autenticado
            usuario: req.session.usuario,
            // Adjunta el arreglo de productos recuperados
            productos
        });
    // Captura cualquier fallo al consultar los productos
    } catch (error) {
        // Registra el error en la consola del servidor
        console.error("Error en listarProductos:", error);
        // Responde con HTTP 500 ante un error al obtener los productos
        return res.status(500).json({
            // Indica fallo en la operación
            ok: false,
            // Mensaje de error para la interfaz
            mensaje: "Error al obtener los productos."
        });
    }
}

// Exporta las funciones del controlador para ser usadas en routes.js
module.exports = {
    // Referencia a loginUsuario
    loginUsuario,
    // Referencia a logoutUsuario
    logoutUsuario,
    // Referencia a listarProductos
    listarProductos
};
