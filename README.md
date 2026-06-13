# Agenda de Contactos

Aplicación web desarrollada en Node.js, Express y EJS para gestionar una lista de contactos. Utiliza una base de datos MySQL para almacenar los registros de datos y un bucket de Amazon Web Services (AWS) S3 para almacenar las fotos de perfil.

## Características
- **CRUD Completo**: Crear, listar, editar y eliminar contactos con confirmación personalizada.
- **Búsqueda**: Filtra la agenda en tiempo real buscando por apellido (coincidencia parcial, insensible a mayúsculas/minúsculas).
- **Almacenamiento en la nube**: Sube de forma directa y asíncrona las fotos a AWS S3 utilizando la SDK v3 de AWS y `multer-s3`.
- **Diseño Premium**: Interfaz responsive y estética "Glassmorphic Dark Mode" con tipografía limpia, transiciones suaves y micro-animaciones.

---

## Requisitos Previos
- Node.js (v16 o superior recomendado).
- Servidor de base de datos MySQL activo.
- Una cuenta de AWS y un Bucket S3 configurado con acceso público de lectura o política equivalente para la recuperación de imágenes.

---

## Instalación y Configuración

### 1. Clonar o descargar el repositorio
Extrae el proyecto en tu carpeta de preferencia y abre una terminal en la raíz de la aplicación.

### 2. Instalar dependencias
Ejecuta el siguiente comando para instalar las librerías necesarias:
```bash
npm install
```

### 3. Configurar las variables de entorno
Crea un archivo `.env` en la raíz del proyecto tomando como plantilla el archivo `.env.example`:
```bash
cp .env.example .env
```
Abre el archivo `.env` y completa con las credenciales de tu base de datos MySQL y tu bucket de AWS S3:
```env
PORT=3000

DB_HOST=localhost
DB_USER=tu_usuario_mysql
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=agenda_contactos
DB_PORT=3306

AWS_ACCESS_KEY_ID=tu_aws_access_key_id
AWS_SECRET_ACCESS_KEY=tu_aws_secret_access_key
AWS_REGION=us-east-1
S3_BUCKET_NAME=tu_nombre_de_bucket_s3
```

### 4. Crear la Base de Datos y Tabla
Inicia sesión en tu terminal o cliente de MySQL (como phpMyAdmin, DBeaver, MySQL Workbench) y ejecuta las sentencias incluidas en `schema.sql`:
```bash
mysql -u tu_usuario_mysql -p < schema.sql
```
*O si lo prefieres, ejecuta el siguiente script dentro de tu cliente SQL:*
```sql
CREATE DATABASE IF NOT EXISTS agenda_contactos;
USE agenda_contactos;

CREATE TABLE IF NOT EXISTS contactos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    fecha_nac DATE NOT NULL,
    foto VARCHAR(500) DEFAULT NULL
);
```

---

## Ejecución de la Aplicación

### Modo Producción
Para iniciar el servidor normalmente:
```bash
npm start
```

### Modo Desarrollo
Para ejecutar la aplicación con recarga automática al guardar cambios (usa `nodemon`):
```bash
npm run dev
```

Una vez iniciado el servidor, abre tu navegador y entra a:
👉 [http://localhost:3000](http://localhost:3000)
