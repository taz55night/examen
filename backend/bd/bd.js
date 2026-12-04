//consulta sql requerimos de sql2 en node
// Importa el driver mysql2 con soporte de promesas para usar async/await en consultas SQL
const mysql = require("mysql2/promise");
// Carga la configuración de la aplicación para obtener los parámetros de conexión a la BD
const config = require("../config/config");


// Crea un pool de conexiones reutilizables hacia MySQL usando config.db
const pool = mysql.createPool(config.db);

//funcion asincrona verificamos la conexion
// Define una función asíncrona que comprueba si es posible conectarse a MySQL
async function verificarConexionBD() {
    //constante conexion esperando tomar conexion
    // Solicita una conexión libre al pool y espera hasta obtenerla o fallar
    const conexion = await pool.getConnection();
    //conexion lograda
    // Devuelve la conexión al pool para que pueda reutilizarse en futuras consultas
    conexion.release();
}

// Exporta el pool de conexiones y la función de verificación para el resto del backend
module.exports = {
    // Referencia al pool de MySQL usado en model.js
    pool,
    // Referencia a verificarConexionBD usada en app.js al iniciar el servidor
    verificarConexionBD
};