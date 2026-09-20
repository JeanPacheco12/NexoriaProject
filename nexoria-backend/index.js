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

// Endpoint de prueba: Obtener residentes (Alineado a la jerarquía ISA)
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

// Iniciar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Servidor backend de NEXORIA corriendo en http://localhost:${PORT}`);
});