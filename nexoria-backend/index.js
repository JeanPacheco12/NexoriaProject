const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Mensaje amigable para evitar error de la ruta principal
app.get('/', (req, res) => {
    res.send('¡El backend de NEXORIA está en línea y conectado correctamente!')
});

// Endpoint original: Obtener TODOS los residentes (Para la tabla principal)
app.get('/api/residentes', async (req, res) => {
    try {
        const query = `
            SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.telefono, r.tipo_residente 
            FROM Usuario u
            JOIN Residente r ON u.id_usuario = r.id_usuario;
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error de servidor al consultar la base de datos');
    }
});

// Nuevo Endpoint: Obtener UN SOLO residente por su ID (Para la pantalla de Editar)
app.get('/api/residentes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.telefono, u.estado, u.fecha_ingreso,
                r.tipo_residente, a.numero_identificador as propiedad
            FROM Usuario u
            INNER JOIN Residente r ON u.id_usuario = r.id_usuario
            LEFT JOIN Apartamento a ON r.id_apartamento = a.id_apartamento
            WHERE u.id_usuario = $1;
        `;
        const result = await pool.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Residente no encontrado' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error al consultar el residente');
    }
});

// Iniciar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Servidor backend de NEXORIA corriendo en http://localhost:${PORT}`);
});