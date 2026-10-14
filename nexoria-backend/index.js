const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();
const bcrypt = require('bcrypt');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Sesiones de usuarios web
app.use(session({
    store: new PgSession({
        pool: pool,
        tableName: 'session'
    }),
    name: 'nexoria.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false, // Solo para pruebas locales con HTTP
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 8
    }
}));

// Verificar que el usuario tenga una sesión activa
function requiereAutenticacion(req, res, next) {
    if (!req.session?.usuario) {
        return res.status(401).json({
            error: 'Debes iniciar sesión'
        });
    }

    next();
}

// Verificar que el usuario tenga un rol autorizado
function requiereRol(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.session?.usuario) {
            return res.status(401).json({
                error: 'Debes iniciar sesión'
            });
        }

        if (!rolesPermitidos.includes(req.session.usuario.rol_usuario)) {
            return res.status(403).json({
                error: 'No tienes permisos para realizar esta operación'
            });
        }

        next();
    };
}

// Mensaje amigable para evitar error de la ruta principal
app.get('/', (req, res) => {
    res.send('¡El backend de NEXORIA está en línea y conectado correctamente!')
});

// Inicio de sesión de usuarios web
app.post('/api/auth/login', async (req, res) => {

    // Mantener deshabilitado en Cloud Run mientras
    // implementamos sesiones y autorización.
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Inicio de sesión no disponible temporalmente'
        });
    }

    try {
        const { correo, password } = req.body || {};

        if (
            typeof correo !== 'string' ||
            !correo.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return res.status(400).json({
                error: 'Correo y contraseña son obligatorios'
            });
        }

        const result = await pool.query(
            `SELECT
                id_usuario,
                id_condominio,
                nombre,
                apellido,
                correo,
                password,
                rol_usuario,
                estado
             FROM Usuario
             WHERE LOWER(correo) = LOWER($1)
             LIMIT 1`,
            [correo.trim()]
        );

        const usuario = result.rows[0];

        if (!usuario) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        if (usuario.estado !== 'ACTIVO') {
            return res.status(403).json({
                error: 'Usuario inactivo'
            });
        }

        if (!['ADMIN', 'GUARDIA'].includes(usuario.rol_usuario)) {
            return res.status(403).json({
                error: 'Usuario sin acceso al sistema web'
            });
        }

        const destino = usuario.rol_usuario === 'ADMIN'
            ? '/dashboard'
            : '/accesos';

        // Regenerar la sesión para evitar reutilizar
        // un identificador anterior al inicio de sesión.
        req.session.regenerate((error) => {

            if (error) {
                console.error('Error al regenerar sesión:', error);

                return res.status(500).json({
                    error: 'No se pudo iniciar sesión'
                });
            }

            // Guardar únicamente los datos necesarios.
            req.session.usuario = {
                id_usuario: usuario.id_usuario,
                id_condominio: usuario.id_condominio,
                rol_usuario: usuario.rol_usuario
            };

            // Confirmar que la sesión quedó almacenada.
            req.session.save((error) => {

                if (error) {
                    console.error('Error al guardar sesión:', error);

                    return res.status(500).json({
                        error: 'No se pudo guardar la sesión'
                    });
                }

                res.json({
                    mensaje: 'Inicio de sesión exitoso',
                    usuario: {
                        id_usuario: usuario.id_usuario,
                        nombre: usuario.nombre,
                        apellido: usuario.apellido,
                        rol_usuario: usuario.rol_usuario,
                        id_condominio: usuario.id_condominio
                    },
                    destino
                });
            });
        });

    } catch (err) {
        console.error('Error al verificar credenciales:', err.message);

        res.status(500).json({
            error: 'Error al verificar las credenciales'
        });
    }
});

// Consultar la sesión del usuario autenticado
app.get('/api/auth/me', (req, res) => {

    if (!req.session.usuario) {
        return res.status(401).json({
            error: 'No autenticado'
        });
    }

    res.json({
        autenticado: true,
        usuario: req.session.usuario
    });
});

// Endpoint original: Obtener TODOS los residentes (Para la tabla principal)
app.get('/api/residentes', requiereRol('ADMIN'),async (req, res) => {
    try {
        const query = `
            SELECT
                u.id_usuario,
                u.nombre,
                u.apellido,
                u.correo,
                u.telefono,
                u.estado,
                r.tipo_residente,
                COUNT(v.id_vehiculo)::INTEGER AS total_vehiculos
            FROM Usuario u
            INNER JOIN Residente r
                ON u.id_usuario = r.id_usuario
            LEFT JOIN Vehiculo v
                ON r.id_usuario = v.id_residente
            GROUP BY
                u.id_usuario,
                u.nombre,
                u.apellido,
                u.correo,
                u.telefono,
                u.estado,
                r.tipo_residente;
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error('ERROR AL CONSULTAR POSTGRESQL:');
        console.error(err);
        res.status(500).send('Error de servidor al consultar la base de datos');
    }
});

// Nuevo Endpoint: Obtener UN SOLO residente por su ID (Para la pantalla de Editar)
app.get('/api/residentes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT
                u.id_usuario,
                u.nombre,
                u.apellido,
                u.correo,
                u.telefono,
                u.estado,
                r.tipo_residente
            FROM Usuario u
            INNER JOIN Residente r
                ON u.id_usuario = r.id_usuario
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
//Vehiculos de un residente
app.get('/api/residentes/:id/vehiculos', async (req, res) => {
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Registro de vehículos no disponible temporalmente'
        });
    }
    try {
        const { id } = req.params;

        const query = `
            SELECT
                id_vehiculo,
                id_residente,
                placa,
                marca,
                modelo,
                color,
                tipo_vehiculo
            FROM Vehiculo
            WHERE id_residente = $1
            ORDER BY id_vehiculo;
        `;

        const result = await pool.query(query, [id]);

        res.json(result.rows);

    } catch (err) {
        console.error('Error al consultar vehículos:', err.message);
        res.status(500).json({
            error: 'Error al consultar los vehículos del residente'
        });
    }
});

//Mascotas de un residente
app.get('/api/residentes/:id/mascotas', async (req, res) => {
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Registro de mascotas no disponible temporalmente'
        });
    }
    try {
        const { id } = req.params;

        const query = `
            SELECT
                id_mascota,
                id_residente,
                nombre,
                especie,
                raza,
                color
            FROM Mascota
            WHERE id_residente = $1
            ORDER BY id_mascota;
        `;

        const result = await pool.query(query, [id]);

        res.json(result.rows);

    } catch (err) {
        console.error('Error al consultar mascotas:', err.message);
        res.status(500).json({
            error: 'Error al consultar las mascotas del residente'
        });
    }
});
//Registrar vehículo para un residente
app.post('/api/residentes/:id/vehiculos', async (req, res) => {
    try {
        const { id } = req.params;
        const { placa, marca, modelo, color, tipo_vehiculo } = req.body;

        if (!placa || typeof placa !== 'string' || !placa.trim()) {
            return res.status(400).json({
                error: 'La placa es obligatoria'
            });
        }

        const query = `
            INSERT INTO Vehiculo
                (id_residente, placa, marca, modelo, color, tipo_vehiculo)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *;
        `;

        const values = [
            id,
            placa.trim().toUpperCase(),
            marca,
            modelo,
            color,
            tipo_vehiculo
        ];

        const result = await pool.query(query, values);

        res.status(201).json(result.rows[0]);

    } catch (err) {
        console.error('Error al registrar vehículo:', err.message);

        if (err.code === '23505') {
            return res.status(409).json({
                error: 'Ya existe un vehículo con esa placa'
            });
        }

        if (err.code === '23503') {
            return res.status(404).json({
                error: 'El residente no existe'
            });
        }

        res.status(500).json({
            error: 'Error al registrar el vehículo'
        });
    }
});
//Registrar mascota para un residente
app.post('/api/residentes/:id/mascotas', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, especie, raza, color } = req.body;

        if (
            typeof nombre !== 'string' || !nombre.trim() ||
            typeof especie !== 'string' || !especie.trim()
        ) {
            return res.status(400).json({
                error: 'El nombre y la especie son obligatorios'
            });
        }

        const query = `
            INSERT INTO Mascota
                (id_residente, nombre, especie, raza, color)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
        `;

        const values = [
            id,
            nombre.trim(),
            especie.trim(),
            raza || null,
            color || null
        ];

        const result = await pool.query(query, values);

        res.status(201).json(result.rows[0]);

    } catch (err) {
        console.error('Error al registrar mascota:', err.message);

        if (err.code === '23503') {
            return res.status(404).json({
                error: 'El residente no existe'
            });
        }

        res.status(500).json({
            error: 'Error al registrar la mascota'
        });
    }
});

app.patch('/api/residentes/:id/estado', async (req, res) => {
    // Temporalmente solo permitimos pruebas locales.
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Cambio de estado no disponible temporalmente'
        });
    }

    try {
        const { id } = req.params;
        const { estado } = req.body;

        if (!['ACTIVO', 'INACTIVO'].includes(estado)) {
            return res.status(400).json({
                error: 'El estado debe ser ACTIVO o INACTIVO'
            });
        }

        const query = `
            UPDATE Usuario
            SET estado = $1
            WHERE id_usuario = $2
              AND EXISTS (
                  SELECT 1
                  FROM Residente
                  WHERE id_usuario = $2
              )
            RETURNING id_usuario, nombre, apellido, estado;
        `;

        const result = await pool.query(query, [estado, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Residente no encontrado'
            });
        }

        res.json({
            mensaje: 'Estado actualizado correctamente',
            residente: result.rows[0]
        });

    } catch (err) {
        console.error('Error al actualizar estado:', err.message);

        res.status(500).json({
            error: 'Error al actualizar el estado del residente'
        });
    }
});

// Iniciar servidor
const PORT = process.env.PORT || 4000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor backend de NEXORIA corriendo en puerto ${PORT}`);
});