/**
 * SERVIDOR NODE.JS PARA ESTILOPET
 * 
 * Este archivo contiene toda la lógica del backend que:
 * 1. Crea un servidor web usando Express
 * 2. Se conecta a una base de datos MySQL
 * 3. Procesa las solicitudes de registro de usuarios
 * 4. Sirve los archivos estáticos (HTML, CSS, JS) del frontend
 */

// ============================================
// IMPORTACIÓN DE MÓDULOS Y DEPENDENCIAS
// ============================================

// Express: Framework web para Node.js que facilita crear servidores y rutas
const express = require('express');

// mysql2/promise: Driver para conectar Node.js con MySQL usando Promesas (async/await)
// El /promise permite usar async/await en lugar de callbacks
const mysql = require('mysql2/promise');

// cors: Permite que el frontend (que está en otro origen o puerto) pueda hacer peticiones
// al servidor sin problemas de seguridad del navegador
const cors = require('cors');

// dotenv: Carga las variables de entorno desde el archivo .env
// Esto permite mantener información sensible (contraseñas, etc.) fuera del código
require('dotenv').config();

// ============================================
// CONFIGURACIÓN INICIAL DEL SERVIDOR
// ============================================

// Crear una instancia de Express que será nuestra aplicación
const app = express();

// Definir el puerto donde correrá el servidor
// process.env.PORT lee el puerto desde el archivo .env, si no existe usa 3000 por defecto
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARES (FUNCIONES QUE SE EJECUTAN EN CADA PETICIÓN)
// ============================================

// CORS: Permite que cualquier origen pueda hacer peticiones al servidor
// Sin esto, el navegador bloquearía las peticiones desde el frontend
app.use(cors());

// express.json(): Convierte automáticamente el cuerpo de las peticiones JSON en un objeto JavaScript
// Esto permite acceder a req.body cuando el frontend envía datos en formato JSON
app.use(express.json());

// express.static('.'): Sirve archivos estáticos desde la carpeta raíz del proyecto
// Esto permite que el servidor entregue automáticamente los archivos HTML, CSS y JS
// cuando alguien accede a http://localhost:3000
app.use(express.static('.'));

// ============================================
// CONFIGURACIÓN DE LA BASE DE DATOS MYSQL
// ============================================

// Crear un "pool" (grupo) de conexiones a MySQL
// Un pool es mejor que una sola conexión porque:
// - Permite múltiples consultas simultáneas
// - Reutiliza conexiones existentes
// - Maneja automáticamente las conexiones que se cierran
const pool = mysql.createPool({
    // Host de la base de datos (generalmente 'localhost' en desarrollo)
    host: process.env.DB_HOST,
    
    // Usuario de MySQL (generalmente 'root' en desarrollo local)
    user: process.env.DB_USER,
    
    // Contraseña del usuario de MySQL
    password: process.env.DB_PASSWORD,
    
    // Nombre de la base de datos donde están los datos
    database: process.env.DB_NAME,
    
    // Esperar por conexiones disponibles si todas están ocupadas
    waitForConnections: true,
    
    // Número máximo de conexiones simultáneas (10 conexiones a la vez)
    connectionLimit: 10,
    
    // No limitar la cola de peticiones (0 = sin límite)
    queueLimit: 0
});

// ============================================
// RUTAS DE LA API
// ============================================

/**
 * RUTA POST /api/usuarios
 * 
 * Esta ruta recibe los datos del formulario de registro y los guarda en la base de datos.
 * 
 * Flujo:
 * 1. El frontend envía una petición POST a /api/usuarios con los datos del usuario
 * 2. El servidor valida que todos los campos obligatorios estén presentes
 * 3. Valida que el tipo de servicio sea uno de los permitidos
 * 4. Inserta los datos en la tabla usuarios de MySQL
 * 5. Responde con un mensaje de éxito o error
 */
app.post('/api/usuarios', async (req, res) => {
    // async: Permite usar await dentro de la función para manejar operaciones asíncronas
    // req: Objeto que contiene información de la petición (datos enviados, headers, etc.)
    // res: Objeto que permite enviar respuestas al cliente
    
    try {
        // Extraer los datos del cuerpo de la petición usando destructuring
        // req.body contiene los datos JSON enviados desde el frontend
        const { 
            nombre_completo,      // Nombre completo del usuario
            correo,               // Correo electrónico (debe ser único)
            telefono,             // Número de teléfono
            servicio_interes,     // Tipo de ayuda: 'voluntariado', 'medicamento', 'donaciones', 'cuido'
            comentario_adicional  // Comentarios opcionales del usuario
        } = req.body;

        // ============================================
        // VALIDACIÓN DE CAMPOS OBLIGATORIOS
        // ============================================
        
        // Verificar que todos los campos obligatorios tengan valor
        // Si falta alguno, devolver un error 400 (Bad Request)
        if (!nombre_completo || !correo || !telefono || !servicio_interes) {
            // return: Detiene la ejecución de la función aquí
            // res.status(400): Establece el código de estado HTTP 400 (solicitud incorrecta)
            // res.json(): Envía una respuesta en formato JSON
            return res.status(400).json({
                success: false,  // Indica que la operación no fue exitosa
                message: 'Todos los campos obligatorios deben ser completados.'
            });
        }

        // ============================================
        // VALIDACIÓN DE VALORES PERMITIDOS
        // ============================================
        
        // Lista de valores válidos para servicio_interes según el ENUM de la base de datos
        const serviciosPermitidos = ['voluntariado', 'medicamento', 'donaciones', 'cuido'];
        
        // Verificar que el servicio_interes sea uno de los valores permitidos
        // includes() verifica si el valor está en el array
        if (!serviciosPermitidos.includes(servicio_interes)) {
            return res.status(400).json({
                success: false,
                message: 'El tipo de servicio seleccionado no es válido.'
            });
        }

        // ============================================
        // INSERCIÓN EN LA BASE DE DATOS
        // ============================================
        
        // Ejecutar una consulta SQL usando prepared statements
        // Los prepared statements son más seguros porque previenen inyección SQL
        // await: Espera a que la consulta termine antes de continuar
        // pool.execute(): Ejecuta la consulta usando una conexión del pool
        const [result] = await pool.execute(
            // Consulta SQL con placeholders (?) que serán reemplazados por los valores
            // Esto evita inyección SQL porque los valores se escapan automáticamente
            'INSERT INTO usuarios (nombre_completo, correo, telefono, servicio_interes, comentario_adicional) VALUES (?, ?, ?, ?, ?)',
            // Array con los valores que reemplazarán los placeholders en orden
            // comentario_adicional || null: Si está vacío, se guarda como null
            [nombre_completo, correo, telefono, servicio_interes, comentario_adicional || null]
        );

        // Si llegamos aquí, la inserción fue exitosa
        // res.status(201): Código HTTP 201 (Created) indica que se creó un recurso
        res.status(201).json({
            success: true,  // Operación exitosa
            message: 'Usuario registrado exitosamente',
            id: result.insertId  // ID del usuario recién creado (generado automáticamente por MySQL)
        });

    } catch (error) {
        // catch: Captura cualquier error que ocurra en el bloque try
        // Los errores pueden ser: errores de conexión, errores SQL, etc.
        
        // console.error: Imprime el error en la consola del servidor para debugging
        console.error('Error al registrar usuario:', error);

        // ============================================
        // MANEJO DE ERRORES ESPECÍFICOS
        // ============================================
        
        // Verificar si el error es por correo duplicado
        // ER_DUP_ENTRY es el código de error de MySQL cuando se intenta insertar un valor único duplicado
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                success: false,
                message: 'El correo electrónico ya está registrado. Por favor, usa otro correo.'
            });
        }

        // Para cualquier otro error, devolver un mensaje genérico
        // res.status(500): Código HTTP 500 (Internal Server Error) indica error del servidor
        res.status(500).json({
            success: false,
            message: 'Error al registrar el usuario. Por favor, intenta nuevamente.'
        });
    }
});

// ============================================
// INICIAR EL SERVIDOR
// ============================================

// app.listen(): Hace que el servidor comience a escuchar peticiones en el puerto especificado
// El segundo parámetro es una función callback que se ejecuta cuando el servidor está listo
app.listen(PORT, () => {
    // console.log: Imprime un mensaje en la consola cuando el servidor inicia
    // Esto confirma que el servidor está funcionando correctamente
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
