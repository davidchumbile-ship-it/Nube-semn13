-- Script SQL para crear la base de datos y la tabla de contactos

-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS agenda_contactos;
USE agenda_contactos;

-- Crear la tabla contactos
CREATE TABLE IF NOT EXISTS contactos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    fecha_nac DATE NOT NULL,
    foto VARCHAR(500) DEFAULT NULL
);
