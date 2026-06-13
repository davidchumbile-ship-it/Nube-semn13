// Configuración de la conexión a MySQL usando un Pool
const mysql = require('mysql2/promise');

// Crear el pool de conexiones con variables de entorno
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Exportar el pool de conexiones para usar en otros módulos
module.exports = pool;
