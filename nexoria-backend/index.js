
const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();
const bcrypt = require('bcrypt');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const app = express();

// Middlewares
const origenesPermitidos = (process.env.CORS_ORIGIN ||
    'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map(origen => origen.trim())
    .filter(Boolean);
app.use(cors({
    origin: origenesPermitidos,
    credentials: true
}));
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

// Mensaje principal
app.get('/', (req, res) => {
    res.send('¡El backend de NEXORIA está en línea y conectado correctamente!');
});

// Inicio de sesión de usuarios web
app.post('/api/auth/login', async (req, res) => {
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
        req.session.regenerate((error) => {
            if (error) {
                console.error('Error al regenerar sesión:', error);
                return res.status(500).json({
                    error: 'No se pudo iniciar sesión'
                });
            }
            req.session.usuario = {
                id_usuario: usuario.id_usuario,
                id_condominio: usuario.id_condominio,
                rol_usuario: usuario.rol_usuario
            };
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

// Consultar sesión
app.get('/api/auth/me', requiereAutenticacion, (req, res) => {
    res.json({
        autenticado: true,
        usuario: req.session.usuario
    });
});

// Obtener todos los residentes
app.get('/api/residentes', requiereRol('ADMIN'), async (req, res) => {
    try {
        
        const query = `
            SELECT
                u.id_usuario,
                u.nombre,
                u.apellido,
                u.correo,
                u.telefono,
                u.dpi,
                u.estado,
                r.tipo_residente,
                COUNT(DISTINCT v.id_vehiculo)::INTEGER AS total_vehiculos,
                COALESCE(propiedades.codigos, 'Por asignar') AS propiedad
            FROM usuario u
            INNER JOIN residente r
                ON u.id_usuario = r.id_usuario
            LEFT JOIN vehiculo v
                ON r.id_usuario = v.id_residente
            LEFT JOIN LATERAL (
                SELECT STRING_AGG(
                    a.numero_identificador ||
                    CASE
                        WHEN a.torre_bloque IS NOT NULL AND TRIM(a.torre_bloque) <> ''
                        THEN ' (' || a.torre_bloque || ')'
                        ELSE ''
                    END,
                    ', ' ORDER BY a.numero_identificador, a.id_apartamento
                ) AS codigos
                FROM residente_apartamento ra
                INNER JOIN apartamento a
                    ON a.id_apartamento = ra.id_apartamento
                WHERE ra.id_residente = u.id_usuario
                AND a.id_condominio = u.id_condominio
                AND ra.fecha_ingreso <= CURRENT_DATE
                AND ra.fecha_salida IS NULL
            ) propiedades ON TRUE
            WHERE u.id_condominio = $1
            GROUP BY
                u.id_usuario,
                r.tipo_residente,
                propiedades.codigos
            ORDER BY u.nombre, u.apellido;
        `;
        const result = await pool.query(query, [
            req.session.usuario.id_condominio
        ]);
        res.json(result.rows);
    } catch (err) {
        console.error('ERROR AL CONSULTAR POSTGRESQL:', err);
        res.status(500).json({
            error: 'Error de servidor al consultar la base de datos'
        });
    }
});

// Obtener un residente por ID
app.get('/api/residentes/:id', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT
                u.id_usuario,
                u.nombre,
                u.apellido,
                u.correo,
                u.telefono,
                u.dpi,
                u.estado,
                r.tipo_residente
            FROM Usuario u
            INNER JOIN Residente r
                ON u.id_usuario = r.id_usuario
            WHERE u.id_usuario = $1
              AND u.id_condominio = $2;
        `;
        const result = await pool.query(query, [
            id,
            req.session.usuario.id_condominio
        ]);
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Residente no encontrado'
            });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({
            error: 'Error al consultar el residente'
        });
    }
});

// Vehículos de un residente
app.get('/api/residentes/:id/vehiculos', requiereRol('ADMIN'), async (req, res) => {
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Registro de vehículos no disponible temporalmente'
        });
    }
    try {
        const { id } = req.params;
        const query = `
            SELECT
                v.id_vehiculo,
                v.id_residente,
                v.placa,
                v.marca,
                v.modelo,
                v.color,
                v.tipo_vehiculo
            FROM Vehiculo v
            INNER JOIN Usuario u ON u.id_usuario = v.id_residente
            WHERE v.id_residente = $1
              AND u.id_condominio = $2
            ORDER BY v.id_vehiculo;
        `;
        const result = await pool.query(query, [
            id,
            req.session.usuario.id_condominio
        ]);
        res.json(result.rows);
    } catch (err) {
        console.error('Error al consultar vehículos:', err.message);
        res.status(500).json({
            error: 'Error al consultar los vehículos del residente'
        });
    }
});

// Mascotas de un residente
app.get('/api/residentes/:id/mascotas', requiereRol('ADMIN'), async (req, res) => {
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Registro de mascotas no disponible temporalmente'
        });
    }
    try {
        const { id } = req.params;
        const query = `
            SELECT
                m.id_mascota,
                m.id_residente,
                m.nombre,
                m.especie,
                m.raza,
                m.color
            FROM Mascota m
            INNER JOIN Usuario u ON u.id_usuario = m.id_residente
            WHERE m.id_residente = $1
              AND u.id_condominio = $2
            ORDER BY m.id_mascota;
        `;
        const result = await pool.query(query, [
            id,
            req.session.usuario.id_condominio
        ]);
        res.json(result.rows);
    } catch (err) {
        console.error('Error al consultar mascotas:', err.message);
        res.status(500).json({
            error: 'Error al consultar las mascotas del residente'
        });
    }
});

// Registrar vehículo para un residente
app.post('/api/residentes/:id/vehiculos', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { placa, marca, modelo, color, tipo_vehiculo } = req.body || {};
        if (typeof placa !== 'string' || !placa.trim()) {
            return res.status(400).json({
                error: 'La placa es obligatoria'
            });
        }
        const query = `
            INSERT INTO Vehiculo
                (id_residente, placa, marca, modelo, color, tipo_vehiculo)
            SELECT u.id_usuario, $3, $4, $5, $6, $7
            FROM Usuario u
            INNER JOIN Residente r ON r.id_usuario = u.id_usuario
            WHERE u.id_usuario = $1
              AND u.id_condominio = $2
            RETURNING *;
        `;
        const values = [
            id,
            req.session.usuario.id_condominio,
            placa.trim().toUpperCase(),
            marca,
            modelo,
            color,
            tipo_vehiculo
        ];
        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'El residente no existe'
            });
        }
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

// Registrar mascota para un residente
app.post('/api/residentes/:id/mascotas', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, especie, raza, color } = req.body || {};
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
            SELECT u.id_usuario, $3, $4, $5, $6
            FROM Usuario u
            INNER JOIN Residente r ON r.id_usuario = u.id_usuario
            WHERE u.id_usuario = $1
              AND u.id_condominio = $2
            RETURNING *;
        `;
        const values = [
            id,
            req.session.usuario.id_condominio,
            nombre.trim(),
            especie.trim(),
            raza || null,
            color || null
        ];
        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'El residente no existe'
            });
        }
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

// Registrar nuevo residente
app.post('/api/residentes', requiereRol('ADMIN'), async (req, res) => {
    const {
        nombre,
        apellido,
        correo,
        telefono,
        dpi,
        password,
        tipo_residente,
        estado
    } = req.body || {};
    if (
        typeof nombre !== 'string' || !nombre.trim() ||
        typeof apellido !== 'string' || !apellido.trim() ||
        typeof correo !== 'string' || !correo.trim() ||
        typeof password !== 'string' || password.length < 8
    ) {
        return res.status(400).json({
            error: 'Nombre, apellido, correo y contraseña válida son obligatorios'
        });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
        return res.status(400).json({
            error: 'El correo electrónico no es válido'
        });
    }
    if (telefono !== undefined && typeof telefono !== 'string') {
        return res.status(400).json({
            error: 'El teléfono debe ser texto'
        });
    }
    if (dpi != null && dpi !== '' && (typeof dpi !== 'string' || !/^[0-9]{13}$/.test(dpi))) {
        return res.status(400).json({
            error: 'El DPI debe contener 13 dígitos'
        });
    }
    if (!['PROPIETARIO', 'INQUILINO'].includes(tipo_residente)) {
        return res.status(400).json({
            error: 'Selecciona un tipo de residente válido'
        });
    }
    if (!['ACTIVO', 'INACTIVO'].includes(estado)) {
        return res.status(400).json({
            error: 'Selecciona un estado válido'
        });
    }
    const idCondominio = req.session.usuario.id_condominio;
    if (!idCondominio) {
        return res.status(403).json({
            error: 'El administrador no tiene un condominio asignado'
        });
    }
    let client;
    try {
        const correoNormalizado = correo.trim().toLowerCase();
        const passwordHash = await bcrypt.hash(password, 12);
        client = await pool.connect();
        await client.query('BEGIN');
        const correoExistente = await client.query(
            `SELECT id_usuario
             FROM Usuario
             WHERE LOWER(correo) = $1
             LIMIT 1`,
            [correoNormalizado]
        );
        if (correoExistente.rows.length > 0) {
            await client.query('ROLLBACK');
            return res.status(409).json({
                error: 'El correo electrónico ya está registrado'
            });
        }
        const nuevoUsuario = await client.query(
            `INSERT INTO Usuario
                (id_condominio, nombre, apellido, correo, password,
                 rol_usuario, telefono, estado, dpi)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id_usuario, id_condominio, nombre, apellido,
                       correo, rol_usuario, telefono, estado, dpi`,
            [
                idCondominio,
                nombre.trim(),
                apellido.trim(),
                correoNormalizado,
                passwordHash,
                'RESIDENTE',
                telefono?.trim() || null,
                estado,
                dpi || null
            ]
        );
        const usuario = nuevoUsuario.rows[0];
        const nuevoResidente = await client.query(
            `INSERT INTO Residente
                (id_usuario, tipo_residente)
             VALUES ($1, $2)
             RETURNING id_usuario, tipo_residente`,
            [usuario.id_usuario, tipo_residente]
        );
        await client.query('COMMIT');
        res.status(201).json({
            mensaje: 'Residente registrado correctamente',
            residente: {
                ...usuario,
                tipo_residente: nuevoResidente.rows[0].tipo_residente
            }
        });
    } catch (err) {
        if (client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Error al revertir registro:', rollbackError);
            }
        }
        console.error('Error al registrar residente:', err);
        if (err.code === '23505') {
            return res.status(409).json({
                error: 'Ya existe un usuario con esos datos'
            });
        }
        res.status(500).json({
            error: 'Error al registrar el residente'
        });
    } finally {
        if (client) client.release();
    }
});

// Actualizar información personal y residencial del residente
app.put('/api/residentes/:id', requiereRol('ADMIN'), async (req, res) => {
    const { id } = req.params;
    const {
        nombre,
        apellido,
        correo,
        telefono,
        dpi,
        tipo_residente,
        estado
    } = req.body || {};
    if (!/^\d+$/.test(id) || Number(id) < 1) {
        return res.status(400).json({
            error: 'ID de residente inválido'
        });
    }
    if (
        typeof nombre !== 'string' || !nombre.trim() ||
        typeof apellido !== 'string' || !apellido.trim() ||
        typeof correo !== 'string' || !correo.trim() ||
        typeof telefono !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
    ) {
        return res.status(400).json({
            error: 'Verifica los datos personales del residente'
        });
    }
    if (dpi != null && dpi !== '' && (typeof dpi !== 'string' || !/^[0-9]{13}$/.test(dpi))) {
        return res.status(400).json({
            error: 'El DPI debe contener 13 dígitos'
        });
    }
    if (!['PROPIETARIO', 'INQUILINO'].includes(tipo_residente)) {
        return res.status(400).json({
            error: 'Tipo de residente inválido'
        });
    }
    if (!['ACTIVO', 'INACTIVO'].includes(estado)) {
        return res.status(400).json({
            error: 'Estado del residente inválido'
        });
    }
    let client;
    try {
        client = await pool.connect();
        await client.query('BEGIN');
        const usuarioActualizado = await client.query(
            `UPDATE Usuario
             SET nombre = $1,
                 apellido = $2,
                 correo = $3,
                 telefono = $4,
                 estado = $5,
                 dpi = CASE WHEN $6::text IS NULL THEN dpi ELSE NULLIF($6, '') END
             WHERE id_usuario = $7
               AND id_condominio = $8
               AND EXISTS (
                   SELECT 1 FROM Residente
                   WHERE id_usuario = $7
               )
             RETURNING id_usuario, nombre, apellido, correo, telefono, estado, dpi`,
            [
                nombre.trim(),
                apellido.trim(),
                correo.trim().toLowerCase(),
                telefono.trim() || null,
                estado,
                dpi === undefined ? null : dpi,
                id,
                req.session.usuario.id_condominio
            ]
        );
        if (usuarioActualizado.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                error: 'Residente no encontrado'
            });
        }
        const residenteActualizado = await client.query(
            `UPDATE Residente
             SET tipo_residente = $1
             WHERE id_usuario = $2
             RETURNING tipo_residente`,
            [tipo_residente, id]
        );
        if (residenteActualizado.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                error: 'Información residencial no encontrada'
            });
        }
        await client.query('COMMIT');
        res.json({
            mensaje: 'Residente actualizado correctamente',
            residente: {
                ...usuarioActualizado.rows[0],
                ...residenteActualizado.rows[0]
            }
        });
    } catch (err) {
        if (client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Error al revertir cambios:', rollbackError);
            }
        }
        console.error('Error al actualizar residente:', err);
        if (err.code === '23505') {
            return res.status(409).json({
                error: 'El correo electrónico ya está registrado'
            });
        }
        res.status(500).json({
            error: 'Error al actualizar la información del residente'
        });
    } finally {
        if (client) client.release();
    }
});

// Cambiar estado de residente
app.patch('/api/residentes/:id/estado', requiereRol('ADMIN'), async (req, res) => {
    if (process.env.K_SERVICE) {
        return res.status(403).json({
            error: 'Cambio de estado no disponible temporalmente'
        });
    }
    try {
        const { id } = req.params;
        const { estado } = req.body || {};
        if (!['ACTIVO', 'INACTIVO'].includes(estado)) {
            return res.status(400).json({
                error: 'El estado debe ser ACTIVO o INACTIVO'
            });
        }
        const query = `
            UPDATE Usuario
            SET estado = $1
            WHERE id_usuario = $2
              AND id_condominio = $3
              AND EXISTS (
                  SELECT 1
                  FROM Residente
                  WHERE id_usuario = $2
              )
            RETURNING id_usuario, nombre, apellido, estado;
        `;
        const result = await pool.query(query, [
            estado,
            id,
            req.session.usuario.id_condominio
        ]);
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

// Obtener propiedades del condominio
app.get('/api/propiedades', requiereRol('ADMIN'), async (req, res) => {
    try {
        const query = `
            SELECT
                a.id_apartamento AS id,
                a.numero_identificador AS code,
                a.torre_bloque,
                CASE
                    WHEN a.tipo_propiedad = 'CASA' THEN 'Casa'
                    ELSE 'Apartamento'
                END AS type,
                CASE
                    WHEN COALESCE(datos.residents, 0) > 0 THEN 'Ocupada'
                    ELSE 'Disponible'
                END AS status,
                datos.owner,
                COALESCE(datos.residents, 0) AS residents
            FROM apartamento a
            LEFT JOIN LATERAL (
                SELECT
                    COUNT(*)::INTEGER AS residents,
                    MIN(CONCAT_WS(' ', u.nombre, u.apellido))
                        FILTER (WHERE r.tipo_residente = 'PROPIETARIO') AS owner
                FROM residente_apartamento ra
                INNER JOIN residente r
                    ON r.id_usuario = ra.id_residente
                INNER JOIN usuario u
                    ON u.id_usuario = r.id_usuario
                    AND u.id_condominio = a.id_condominio
                WHERE ra.id_apartamento = a.id_apartamento
                  AND ra.fecha_ingreso <= CURRENT_DATE
                  AND ra.fecha_salida IS NULL
            ) datos ON TRUE
            WHERE a.id_condominio = $1
            ORDER BY a.numero_identificador;
        `;
        const result = await pool.query(query, [
            req.session.usuario.id_condominio
        ]);
        res.json(result.rows);
    } catch (err) {
        console.error('Error al consultar propiedades:', err);
        res.status(500).json({
            error: 'Error al consultar las propiedades'
        });
    }
});


// Obtener detalle de una propiedad
app.get('/api/propiedades/:id', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const idCondominio = req.session.usuario.id_condominio;

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            return res.status(400).json({
                error: 'ID de propiedad inválido'
            });
        }

        const propiedadResult = await pool.query(
            `SELECT id_apartamento, numero_identificador, torre_bloque, tipo_propiedad
             FROM apartamento
             WHERE id_apartamento = $1 AND id_condominio = $2`,
            [id, idCondominio]
        );

        if (propiedadResult.rows.length === 0) {
            return res.status(404).json({
                error: 'Propiedad no encontrada'
            });
        }

        const residentesResult = await pool.query(
            `SELECT
                u.id_usuario AS id,
                CONCAT_WS(' ', u.nombre, u.apellido) AS name,
                r.tipo_residente AS relation,
                u.telefono AS phone,
                u.correo AS email
             FROM residente_apartamento ra
             INNER JOIN residente r ON r.id_usuario = ra.id_residente
             INNER JOIN usuario u ON u.id_usuario = r.id_usuario
             WHERE ra.id_apartamento = $1
               AND u.id_condominio = $2
               AND ra.fecha_ingreso <= CURRENT_DATE
               AND ra.fecha_salida IS NULL
             ORDER BY u.nombre, u.apellido`,
            [id, idCondominio]
        );

        const vehiculosResult = await pool.query(
            `SELECT
                v.id_vehiculo AS id,
                v.marca AS brand,
                v.modelo AS model,
                v.placa AS plate,
                CONCAT_WS(' ', u.nombre, u.apellido) AS owner
             FROM vehiculo v
             INNER JOIN usuario u ON u.id_usuario = v.id_residente
             INNER JOIN residente_apartamento ra ON ra.id_residente = u.id_usuario
             WHERE ra.id_apartamento = $1
               AND u.id_condominio = $2
               AND ra.fecha_ingreso <= CURRENT_DATE
               AND ra.fecha_salida IS NULL
             ORDER BY v.id_vehiculo`,
            [id, idCondominio]
        );

        const datos = propiedadResult.rows[0];
        const residentes = residentesResult.rows.map(r => ({
            id: r.id,
            name: r.name,
            relation: r.relation === 'PROPIETARIO' ? 'Propietario' : 'Inquilino',
            phone: r.phone
        }));
        const propietario = residentesResult.rows.find(
            r => r.relation === 'PROPIETARIO'
        );

        res.json({
            id: datos.id_apartamento,
            code: datos.numero_identificador,
            type: datos.tipo_propiedad === 'CASA' ? 'Casa' : 'Apartamento',
            status: residentes.length > 0 ? 'Ocupada' : 'Disponible',
            torre_bloque: datos.torre_bloque,
            owner: propietario ? {
                name: propietario.name,
                phone: propietario.phone,
                email: propietario.email
            } : null,
            residents: residentes,
            vehicles: vehiculosResult.rows
        });
    } catch (err) {
        console.error('Error al consultar detalle de propiedad:', err);
        res.status(500).json({
            error: 'Error al consultar el detalle de la propiedad'
        });
    }
});


// Registrar nueva propiedad
app.post('/api/propiedades', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { numero_identificador, tipo_propiedad, torre_bloque } = req.body || {};
        if (typeof numero_identificador !== 'string' || !numero_identificador.trim()) {
            return res.status(400).json({
                error: 'El código o número de la propiedad es obligatorio'
            });
        }
        if (!['CASA', 'APARTAMENTO'].includes(tipo_propiedad)) {
            return res.status(400).json({
                error: 'Selecciona un tipo de propiedad válido'
            });
        }
        if (torre_bloque != null && typeof torre_bloque !== 'string') {
            return res.status(400).json({
                error: 'La torre o bloque debe ser texto'
            });
        }
        const idCondominio = req.session.usuario.id_condominio;
        if (!idCondominio) {
            return res.status(403).json({
                error: 'El administrador no tiene un condominio asignado'
            });
        }
        const codigo = numero_identificador.trim();
        const bloque = torre_bloque?.trim() || null;
        const existente = await pool.query(
            `SELECT id_apartamento
             FROM apartamento
             WHERE id_condominio = $1
               AND LOWER(numero_identificador) = LOWER($2)
               AND LOWER(COALESCE(torre_bloque, '')) = LOWER(COALESCE($3, ''))
             LIMIT 1`,
            [idCondominio, codigo, bloque]
        );
        if (existente.rows.length > 0) {
            return res.status(409).json({
                error: 'Ya existe una propiedad con ese código y torre o bloque'
            });
        }
        const result = await pool.query(
            `INSERT INTO apartamento
                (id_condominio, numero_identificador, torre_bloque, tipo_propiedad)
             VALUES ($1, $2, $3, $4)
             RETURNING id_apartamento, id_condominio, numero_identificador,
                       torre_bloque, tipo_propiedad`,
            [idCondominio, codigo, bloque, tipo_propiedad]
        );
        res.status(201).json({
            mensaje: 'Propiedad registrada correctamente',
            propiedad: result.rows[0]
        });
    } catch (err) {
        console.error('Error al registrar propiedad:', err);
        if (err.code === '23505') {
            return res.status(409).json({
                error: 'Ya existe una propiedad con esos datos'
            });
        }
        res.status(500).json({
            error: 'Error al registrar la propiedad'
        });
    }
});

 // Actualizar una propiedad
app.put('/api/propiedades/:id', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { numero_identificador, tipo_propiedad, torre_bloque } = req.body || {};
        const idCondominio = req.session.usuario.id_condominio;

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            return res.status(400).json({
                error: 'ID de propiedad inválido'
            });
        }

        if (typeof numero_identificador !== 'string' || !numero_identificador.trim()) {
            return res.status(400).json({
                error: 'El código o número de la propiedad es obligatorio'
            });
        }

        if (!['CASA', 'APARTAMENTO'].includes(tipo_propiedad)) {
            return res.status(400).json({
                error: 'Selecciona un tipo de propiedad válido'
            });
        }

        if (torre_bloque != null && typeof torre_bloque !== 'string') {
            return res.status(400).json({
                error: 'La torre o bloque debe ser texto'
            });
        }

        const codigo = numero_identificador.trim();
        const bloque = torre_bloque?.trim() || null;

        const existente = await pool.query(
            `SELECT id_apartamento
             FROM apartamento
             WHERE id_condominio = $1
               AND id_apartamento <> $2
               AND LOWER(numero_identificador) = LOWER($3)
               AND LOWER(COALESCE(torre_bloque, '')) = LOWER(COALESCE($4, ''))
             LIMIT 1`,
            [idCondominio, id, codigo, bloque]
        );

        if (existente.rows.length > 0) {
            return res.status(409).json({
                error: 'Ya existe otra propiedad con ese código y torre o bloque'
            });
        }

        const result = await pool.query(
            `UPDATE apartamento
             SET numero_identificador = $1,
                 tipo_propiedad = $2,
                 torre_bloque = $3
             WHERE id_apartamento = $4
               AND id_condominio = $5
             RETURNING id_apartamento, numero_identificador,
                       tipo_propiedad, torre_bloque`,
            [codigo, tipo_propiedad, bloque, id, idCondominio]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Propiedad no encontrada'
            });
        }

        res.json({
            mensaje: 'Propiedad actualizada correctamente',
            propiedad: result.rows[0]
        });
    } catch (err) {
        console.error('Error al actualizar propiedad:', err);

        if (err.code === '23505') {
            return res.status(409).json({
                error: 'Ya existe una propiedad con esos datos'
            });
        }

        res.status(500).json({
            error: 'Error al actualizar la propiedad'
        });
    }
});

 // Asociar un residente a una propiedad
app.post('/api/propiedades/:id/residentes', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { id_residente } = req.body || {};
        const idCondominio = req.session.usuario.id_condominio;

        if (!/^\d+$/.test(String(id)) || Number(id) < 1 ||
            !Number.isSafeInteger(id_residente) || id_residente < 1) {
            return res.status(400).json({
                error: 'Selecciona una propiedad y un residente válidos'
            });
        }

        const validacion = await pool.query(
            `SELECT
                a.id_apartamento,
                u.id_usuario
             FROM apartamento a
             CROSS JOIN usuario u
             INNER JOIN residente r ON r.id_usuario = u.id_usuario
             WHERE a.id_apartamento = $1
               AND a.id_condominio = $2
               AND u.id_usuario = $3
               AND u.id_condominio = $2`,
            [id, idCondominio, id_residente]
        );

        if (validacion.rows.length === 0) {
            return res.status(404).json({
                error: 'La propiedad o el residente no existen en este condominio'
            });
        }

        const result = await pool.query(
            `INSERT INTO residente_apartamento
                (id_residente, id_apartamento, fecha_ingreso)
             VALUES ($1, $2, CURRENT_DATE)
             ON CONFLICT (id_residente, id_apartamento)
             DO UPDATE SET
                fecha_ingreso = CASE
                    WHEN residente_apartamento.fecha_salida IS NOT NULL
                    THEN CURRENT_DATE
                    ELSE residente_apartamento.fecha_ingreso
                END,
                fecha_salida = NULL
             RETURNING *`,
            [id_residente, id]
        );

        res.status(201).json({
            mensaje: 'Residente asociado correctamente',
            asociacion: result.rows[0]
        });
    } catch (err) {
        console.error('Error al asociar residente:', err);
        res.status(500).json({
            error: 'Error al asociar el residente a la propiedad'
        });
    }
});


 // Consultar las propiedades asociadas a un residente
app.get('/api/residentes/:id/propiedades', requiereRol('ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const idCondominio = req.session.usuario.id_condominio;

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            return res.status(400).json({
                error: 'ID de residente inválido'
            });
        }

        const residente = await pool.query(
            `SELECT u.id_usuario
             FROM usuario u
             INNER JOIN residente r ON r.id_usuario = u.id_usuario
             WHERE u.id_usuario = $1
               AND u.id_condominio = $2`,
            [id, idCondominio]
        );

        if (residente.rows.length === 0) {
            return res.status(404).json({
                error: 'Residente no encontrado'
            });
        }

        const result = await pool.query(
            `SELECT
                a.id_apartamento AS id,
                a.numero_identificador AS code,
                a.torre_bloque,
                CASE
                    WHEN a.tipo_propiedad = 'CASA' THEN 'Casa'
                    ELSE 'Apartamento'
                END AS type,
                TO_CHAR(ra.fecha_ingreso, 'YYYY-MM-DD') AS fecha_ingreso
             FROM residente_apartamento ra
             INNER JOIN apartamento a
                ON a.id_apartamento = ra.id_apartamento
             WHERE ra.id_residente = $1
               AND a.id_condominio = $2
               AND ra.fecha_ingreso <= CURRENT_DATE
               AND ra.fecha_salida IS NULL
             ORDER BY a.numero_identificador, a.id_apartamento`,
            [id, idCondominio]
        );

        res.json(result.rows);
    } catch (err) {
        console.error('Error al consultar propiedades del residente:', err);
        res.status(500).json({
            error: 'Error al consultar las propiedades del residente'
        });
    }
});


 // Asignar o cambiar la propiedad de un residente
app.put('/api/residentes/:id/propiedad', requiereRol('ADMIN'), async (req, res) => {
    const { id } = req.params;
    const { id_propiedad } = req.body || {};
    const idCondominio = req.session.usuario.id_condominio;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
        return res.status(400).json({
            error: 'ID de residente inválido'
        });
    }

    if (
        id_propiedad !== null &&
        (!Number.isSafeInteger(id_propiedad) || id_propiedad < 1)
    ) {
        return res.status(400).json({
            error: 'Selecciona una propiedad válida'
        });
    }

    let client;
    try {
        client = await pool.connect();
        await client.query('BEGIN');

        const residente = await client.query(
            `SELECT u.id_usuario
             FROM usuario u
             INNER JOIN residente r ON r.id_usuario = u.id_usuario
             WHERE u.id_usuario = $1 AND u.id_condominio = $2
             FOR UPDATE OF u`,
            [id, idCondominio]
        );

        if (residente.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                error: 'Residente no encontrado'
            });
        }

        if (id_propiedad !== null) {
            const propiedad = await client.query(
                `SELECT id_apartamento
                 FROM apartamento
                 WHERE id_apartamento = $1
                   AND id_condominio = $2`,
                [id_propiedad, idCondominio]
            );

            if (propiedad.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({
                    error: 'Propiedad no encontrada en este condominio'
                });
            }
        }

        await client.query(
            `UPDATE residente_apartamento ra
             SET fecha_salida = CURRENT_DATE
             FROM apartamento a
             WHERE ra.id_apartamento = a.id_apartamento
               AND ra.id_residente = $1
               AND a.id_condominio = $2
               AND ra.fecha_salida IS NULL
               AND ($3::INTEGER IS NULL OR ra.id_apartamento <> $3)`,
            [id, idCondominio, id_propiedad]
        );

        if (id_propiedad !== null) {
            await client.query(
                `INSERT INTO residente_apartamento
                    (id_residente, id_apartamento, fecha_ingreso, fecha_salida)
                 VALUES ($1, $2, CURRENT_DATE, NULL)
                 ON CONFLICT (id_residente, id_apartamento)
                 DO UPDATE SET
                    fecha_ingreso = CASE
                        WHEN residente_apartamento.fecha_salida IS NOT NULL
                        THEN CURRENT_DATE
                        ELSE residente_apartamento.fecha_ingreso
                    END,
                    fecha_salida = NULL`,
                [id, id_propiedad]
            );
        }

        await client.query('COMMIT');
        res.json({
            mensaje: id_propiedad === null
                ? 'Asociación de propiedad finalizada'
                : 'Propiedad asociada correctamente'
        });
    } catch (err) {
        if (client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Error al revertir asociación:', rollbackError);
            }
        }
        console.error('Error al actualizar propiedad del residente:', err);
        res.status(500).json({
            error: 'Error al actualizar la propiedad del residente'
        });
    } finally {
        if (client) client.release();
    }
});


// Iniciar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor backend de NEXORIA corriendo en puerto ${PORT}`);
});
