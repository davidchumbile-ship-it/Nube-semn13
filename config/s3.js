// Configuración de AWS S3 y multer-s3 para la subida de imágenes
const { S3Client } = require('@aws-sdk/client-s3');
const multer = require('multer');
const multerS3 = require('multer-s3');

// Inicializar el cliente de AWS S3 (v3)
const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
    }
});

// Configurar multer para almacenar directamente en S3
const upload = multer({
    storage: multerS3({
        s3: s3,
        bucket: process.env.S3_BUCKET_NAME || '',
        acl: 'public-read', // Hace que el archivo sea de lectura pública. Nota: Asegúrate de que el bucket permita ACLs.
        metadata: function (req, file, cb) {
            cb(null, { fieldName: file.fieldname });
        },
        key: function (req, file, cb) {
            // Generar un nombre de archivo único
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const originalName = file.originalname;
            const ext = originalName.substring(originalName.lastIndexOf('.'));
            cb(null, `contactos/${uniqueSuffix}${ext}`);
        }
    }),
    fileFilter: function (req, file, cb) {
        // Validar tipo MIME para aceptar solo imágenes
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos de imagen (jpg, jpeg, png, gif, webp).'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // Límite de tamaño de archivo: 5MB
    }
});

module.exports = { s3, upload };
