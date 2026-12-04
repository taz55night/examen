// Importa el módulo nativo path para construir rutas de archivos de forma segura entre sistemas operativos
const path = require("path");
// Importa Express para crear el servidor HTTP y gestionar rutas y middlewares
const express = require("express");
// Importa express-session para administrar sesiones de usuario mediante cookies
const session = require("express-session");
// Carga la configuración centralizada (puerto, base de datos y sesión)
const config = require("./config/config");
// Importa la función que comprueba que la base de datos esté accesible al arrancar
const { verificarConexionBD } = require("./bd/bd");
// Importa el enrutador principal con los endpoints de la aplicación
const routes = require("./routes/routes");

// Crea la instancia principal de la aplicación Express
const app = express();

// Habilita el parseo automático de cuerpos de petición en formato JSON (req.body)
app.use(express.json());
// Habilita el parseo de datos enviados desde formularios codificados en URL (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// Registra el middleware de sesiones usando los parámetros definidos en config.session
app.use(session(config.session));

// Sirve el frontend desde ../frontend para que fetch("/api/...") use el mismo origen
const rutaFrontend = path.join(__dirname, "..", "frontend");

// Envía login.html al entrar a la raíz "/"
app.get("/", (req, res) => {
    res.sendFile(path.join(rutaFrontend, "login.html"));
});

// Configura Express para entregar archivos estáticos (HTML, CSS, JS, imágenes) desde rutaFrontend
app.use(express.static(rutaFrontend));

// Monta todas las rutas de la API bajo el prefijo "/api" (por ejemplo, /api/login, /api/productos)
app.use("/api", routes);

// Define la función asíncrona encargada de validar dependencias y arrancar el servidor
async function iniciarServidor() {
    // Intenta verificar la conexión a MySQL y levantar el servidor HTTP
    try {
        // Espera a que se confirme conexión con la base de datos antes de aceptar tráfico
        await verificarConexionBD();
        // Informa en consola que la conexión con MySQL fue exitosa
        console.log("Conexión a MySQL verificada correctamente.");

        // Inicia el servidor HTTP escuchando en el puerto configurado
        app.listen(config.port, () => {
            // Muestra en consola la URL local donde está corriendo el servidor
            console.log(`Servidor corriendo en http://localhost:${config.port}`);
        });
    // Captura cualquier error ocurrido al intentar conectar con MySQL o iniciar el servidor
    } catch (error) {
        // Registra el mensaje de error en la salida de error estándar
        console.error("No se pudo conectar a MySQL:", error.message);
        // Finaliza el proceso de Node con código de error 1 si no hay conexión a la BD
        process.exit(1);
    }
}

// Ejecuta la función de arranque al cargar este archivo
iniciarServidor();