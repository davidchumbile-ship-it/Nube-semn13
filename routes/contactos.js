// Rutas CRUD para la gestión de contactos
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { upload } = require('../config/s3');

// 1. LISTAR Y BUSCAR CONTACTOS (GET /)
router.get('/', async (req, res, next) => {
    try {
        const query = req.query.buscar ? req.query.buscar.trim() : '';
        let sql = `
            SELECT id, nombre, apellidos, correo, 
                   DATE_FORMAT(fecha_nac, '%Y-%m-%d') AS fecha_nac_raw, 
                   DATE_FORMAT(fecha_nac, '%d/%m/%Y') AS fecha_nac, 
                   foto 
            FROM contactos
        `;
        let params = [];

        // Si hay término de búsqueda (filtrar por apellido, case-insensitive)
        if (query) {
            sql += ' WHERE apellidos LIKE ?';
            params.push(`%${query}%`);
        }

        // Ordenar alfabéticamente por apellidos
        sql += ' ORDER BY apellidos ASC, nombre ASC';

        const [contactos] = await db.query(sql, params);

        // Renderizar index.ejs pasando los contactos, el término de búsqueda y mensajes de éxito/error
        res.render('index', {
            contactos,
            query,
            success: req.query.success || '',
            error: req.query.error || ''
        });
    } catch (err) {
        next(err); // Pasa el error al manejador global
    }
});

// 2. MOSTRAR FORMULARIO DE CREACIÓN (GET /nuevo)
router.get('/nuevo', (req, res) => {
    res.render('form', {
        contacto: null,
        error: req.query.error || '',
        success: ''
    });
});

// 3. PROCESAR CREACIÓN DE CONTACTO (POST /nuevo)
router.post('/nuevo', (req, res, next) => {
    // Usar la función de multer para capturar posibles errores de tamaño o formato
    upload.single('foto')(req, res, async function (err) {
        if (err) {
            return res.render('form', {
                contacto: null,
                error: `Error al subir la imagen: ${err.message}`,
                success: ''
            });
        }

        try {
            const { nombre, apellidos, correo, fecha_nac } = req.body;

            // Validación simple en el servidor
            if (!nombre || !apellidos || !correo || !fecha_nac) {
                return res.render('form', {
                    contacto: null,
                    error: 'Todos los campos obligatorios (*) deben ser completados.',
                    success: ''
                });
            }

            // Validar que se haya subido un archivo
            if (!req.file) {
                return res.render('form', {
                    contacto: null,
                    error: 'Debes seleccionar y subir una foto de perfil.',
                    success: ''
                });
            }

            // La URL pública del archivo en S3 es provista por multer-s3 en req.file.location
            const fotoUrl = req.file.location;

            // Insertar en la base de datos
            await db.query(
                'INSERT INTO contactos (nombre, apellidos, correo, fecha_nac, foto) VALUES (?, ?, ?, ?, ?)',
                [nombre.trim(), apellidos.trim(), correo.trim(), fecha_nac, fotoUrl]
            );

            res.redirect('/?success=Contacto creado exitosamente.');
        } catch (dbErr) {
            next(dbErr);
        }
    });
});

// 4. MOSTRAR FORMULARIO DE EDICIÓN (GET /editar/:id)
router.get('/editar/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(
            `SELECT id, nombre, apellidos, correo, 
                    DATE_FORMAT(fecha_nac, '%Y-%m-%d') AS fecha_nac_raw, 
                    foto 
             FROM contactos WHERE id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.redirect('/?error=El contacto que intentas editar no existe.');
        }

        res.render('form', {
            contacto: rows[0],
            error: req.query.error || '',
            success: ''
        });
    } catch (err) {
        next(err);
    }
});

// 5. PROCESAR EDICIÓN DE CONTACTO (POST /editar/:id)
router.post('/editar/:id', async (req, res, next) => {
    const { id } = req.params;

    // Ejecutar multer para la posible subida de nueva imagen
    upload.single('foto')(req, res, async function (err) {
        if (err) {
            // En caso de error, necesitamos volver a cargar los datos originales para no romper el formulario
            try {
                const [rows] = await db.query(
                    `SELECT id, nombre, apellidos, correo, 
                            DATE_FORMAT(fecha_nac, '%Y-%m-%d') AS fecha_nac_raw, 
                            foto 
                     FROM contactos WHERE id = ?`,
                    [id]
                );
                return res.render('form', {
                    contacto: rows[0] || null,
                    error: `Error al subir la nueva imagen: ${err.message}`,
                    success: ''
                });
            } catch (dbErr) {
                return next(dbErr);
            }
        }

        try {
            const { nombre, apellidos, correo, fecha_nac } = req.body;

            // Validación de campos requeridos
            if (!nombre || !apellidos || !correo || !fecha_nac) {
                const [rows] = await db.query(
                    `SELECT id, nombre, apellidos, correo, 
                            DATE_FORMAT(fecha_nac, '%Y-%m-%d') AS fecha_nac_raw, 
                            foto 
                     FROM contactos WHERE id = ?`,
                    [id]
                );
                return res.render('form', {
                    contacto: rows[0] || null,
                    error: 'Todos los campos obligatorios (*) deben ser completados.',
                    success: ''
                });
            }

            // Consultar la foto actual en la base de datos
            const [currentRows] = await db.query('SELECT foto FROM contactos WHERE id = ?', [id]);
            if (currentRows.length === 0) {
                return res.redirect('/?error=El contacto no existe.');
            }

            // Si se subió una nueva foto, usar su URL. De lo contrario, mantener la actual.
            const fotoUrl = req.file ? req.file.location : currentRows[0].foto;

            // Actualizar registro en la base de datos
            await db.query(
                'UPDATE contactos SET nombre = ?, apellidos = ?, correo = ?, fecha_nac = ?, foto = ? WHERE id = ?',
                [nombre.trim(), apellidos.trim(), correo.trim(), fecha_nac, fotoUrl, id]
            );

            res.redirect('/?success=Contacto actualizado exitosamente.');
        } catch (dbErr) {
            next(dbErr);
        }
    });
});

// 6. ELIMINAR CONTACTO (POST /eliminar/:id)
router.post('/eliminar/:id', async (req, res, next) => {
    try {
        const { id } = req.params;

        // Verificar existencia del contacto antes de borrar
        const [rows] = await db.query('SELECT id, foto FROM contactos WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.redirect('/?error=El contacto que intentas eliminar no existe.');
        }

        // Eliminar de la base de datos
        await db.query('DELETE FROM contactos WHERE id = ?', [id]);

        // Nota: Opcionalmente se podría eliminar el objeto en S3 usando DeleteObjectCommand del SDK v3,
        // pero dado que no es requerido explícitamente y a menudo los buckets de prueba tienen políticas restrictivas,
        // nos enfocamos en el borrado de la base de datos.
        
        res.redirect('/?success=Contacto eliminado correctamente.');
    } catch (err) {
        next(err);
    }
});

module.exports = router;
