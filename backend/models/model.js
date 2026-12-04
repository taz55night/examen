// Importa el pool de conexiones a MySQL configurado en el módulo de base de datos
const { pool } = require("../bd/bd");

// Busca un usuario en la tabla usuarios comparando el correo sin distinguir mayúsculas o minúsculas
async function buscarUsuarioPorCorreo(correoe) {
    // Ejecuta una consulta parametrizada usando el placeholder "?" para evitar inyección SQL
    const [filas] = await pool.query(
        // Selecciona los campos del usuario filtrando por correo normalizado y limitando a 1 registro
        "SELECT id, username, correoe, password FROM usuarios WHERE LOWER(correoe) = LOWER(?) LIMIT 1",
        // Pasa el valor de correoe como parámetro seguro de la consulta
        [correoe]
    );
    // Devuelve el primer registro encontrado o null si no existe coincidencia
    return filas[0] || null;
}

// Obtiene todos los registros de maquetas almacenados en la tabla productos
async function obtenerProductos() {
    // Ejecuta un SELECT con las columnas necesarias para renderizar el catálogo en el frontend
    const [filas] = await pool.query(
        "SELECT id, nombre, escala, categoria, descripcion, precio, stock, imagen FROM productos"
    );
    // Retorna el arreglo completo de filas obtenidas desde MySQL
    return filas;
}

// Exporta las funciones de consulta para que el controlador pueda utilizarlas
module.exports = {
    // Referencia a buscarUsuarioPorCorreo
    buscarUsuarioPorCorreo,
    // Referencia a obtenerProductos
    obtenerProductos
};