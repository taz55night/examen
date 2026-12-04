// Extrae el constructor Router desde el paquete express
const { Router } = require("express");
// Importa los controladores que manejarán cada endpoint de la API
const {
    // Controlador para autenticar usuarios e iniciar sesión
    loginUsuario,
    // Controlador para destruir la sesión activa del usuario
    logoutUsuario,
    // Controlador para consultar y devolver el catálogo de productos
    listarProductos
// Carga el módulo desde la carpeta ../controller/controller
} = require("../controller/controller");

// Crea una nueva instancia de enrutador modular de Express
const router = Router();

// Registra la ruta POST /api/login (al montarse bajo "/api") asociada a loginUsuario
router.post("/login", loginUsuario);
// Registra la ruta POST /api/logout asociada a logoutUsuario
router.post("/logout", logoutUsuario);
// Registra la ruta GET /api/productos asociada a listarProductos
router.get("/productos", listarProductos);

// Exporta el router configurado para montarlo en app.js
module.exports = router;