//requerimos dotenv y config
// Carga las variables de entorno definidas en el archivo .env hacia process.env
require("dotenv").config();

//constante configuracion
// Declara el objeto central de configuración de la aplicación
const config = {
    // Define el puerto HTTP convirtiendo process.env.PORT a número o usando 3000 por defecto
    port: Number(process.env.PORT) || 3000,
    // Agrupa los parámetros de conexión y pool para la base de datos MySQL
    db: {
        // Host del servidor MySQL (por defecto "localhost")
        host: process.env.DB_HOST || "localhost",
        // Usuario de MySQL (por defecto "root")
        user: process.env.DB_USER || "root",
        // Contraseña de la base de datos (por defecto cadena vacía)
        password: process.env.DB_PASSWORD || "",
        // Nombre de la base de datos del proyecto (por defecto "maquetas_olvera")
        database: process.env.DB_NAME || "maquetas_olvera",
        // Espera en cola si no hay conexiones libres en lugar de fallar de inmediato
        waitForConnections: true,
        // Máximo de conexiones simultáneas permitidas en el pool
        connectionLimit: 10,
        // Límite de peticiones en espera en el pool (0 significa sin límite explícito)
        queueLimit: 0
    },
    //sesion cookie
    // Agrupa la configuración de express-session y las opciones de su cookie
    session: {
        // Nombre de la cookie de sesión enviada al navegador
        name: process.env.SESSION_NAME || "session.sId",
        // Clave secreta usada para firmar el identificador de sesión
        secret: process.env.SESSION_SECRET || "seguridad uwu",
        // Evita volver a guardar la sesión si no hubo cambios durante la petición
        resave: false,
        // No crea sesiones vacías para visitantes que aún no han iniciado sesión
        saveUninitialized: false,
        // No renueva el tiempo de expiración automáticamente en cada petición
        rolling: false,
        // Configura las propiedades de seguridad y duración de la cookie
        cookie: {
            // Impide que JavaScript en el navegador acceda a la cookie mediante document.cookie
            httpOnly: true,
            // Permite enviar la cookie por HTTP sin requerir HTTPS (útil en desarrollo local)
            secure: false,
            // Limita el envío de la cookie en peticiones entre sitios manteniendo navegación normal
            sameSite: "lax",
            // Duración de la cookie en milisegundos (por defecto 24 horas si no está en .env)
            maxAge: Number(process.env.SESSION_MAX_AGE) || 1000 * 60 * 60 * 24
        }
    }
};

// Exporta el objeto config para que lo utilicen app.js, bd.js y controller.js
module.exports = config;