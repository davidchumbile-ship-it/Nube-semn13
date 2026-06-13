// Punto de entrada de la aplicación Agenda de Contactos
const express = require('express');
const path = require('path');
require('dotenv').config();

const db = require('./config/db');
const contactosRoutes = require('./routes/contactos');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar el motor de plantillas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares para procesar cuerpos de solicitudes (Body Parsers)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Servir archivos estáticos desde la carpeta public (CSS, imágenes locales, etc.)
app.use(express.static(path.join(__dirname, 'public')));

// Verificar la conexión a la base de datos MySQL al iniciar
db.query('SELECT 1')
    .then(() => {
        console.log('✔ Conexión exitosa a la base de datos MySQL.');
    })
    .catch((err) => {
        console.error('❌ ERROR de conexión a MySQL. Por favor verifica tu archivo .env o la base de datos.');
        console.error('Detalle del error:', err.message);
    });

// Registrar las rutas del CRUD
app.use('/', contactosRoutes);

// Manejador global para rutas no encontradas (404)
app.use((req, res, next) => {
    res.status(404).send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Página No Encontrada | 404</title>
            <link rel="stylesheet" href="/css/style.css">
        </head>
        <body>
            <div class="app-container" style="max-width: 600px; margin-top: 15vh; text-align: center;">
                <h1 style="font-size: 5rem; color: var(--primary); margin-bottom: 1rem;">404</h1>
                <h2 style="margin-bottom: 1.5rem;">Página no encontrada</h2>
                <p style="color: var(--text-muted); margin-bottom: 2rem;">La ruta solicitada no existe o ha sido movida.</p>
                <a href="/" class="btn btn-primary">Volver al Inicio</a>
            </div>
        </body>
        </html>
    `);
});

// Manejador global de errores (500)
app.use((err, req, res, next) => {
    console.error('Error no controlado detectado:', err.stack);
    
    res.status(500).send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Error en la Aplicación | 500</title>
            <link rel="stylesheet" href="/css/style.css">
        </head>
        <body>
            <div class="app-container" style="max-width: 600px; margin-top: 10vh;">
                <div class="form-card" style="border-color: rgba(239, 68, 68, 0.3);">
                    <div style="color: var(--danger); font-size: 3rem; margin-bottom: 1rem; text-align: center;">⚠</div>
                    <h2 style="margin-bottom: 1rem; text-align: center; color: #fca5a5;">Ha ocurrido un error interno</h2>
                    <p style="color: var(--text-muted); margin-bottom: 1.5rem; word-break: break-all;">
                        <strong>Mensaje de error:</strong><br>
                        ${err.message || 'Error del servidor sin mensaje descriptivo.'}
                    </p>
                    <div style="text-align: center;">
                        <a href="/" class="btn btn-secondary">Regresar a la Página Principal</a>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor en ejecución en http://localhost:${PORT}`);
});
