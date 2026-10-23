const express = require('express');
const crypto = require('crypto');
const { Storage } = require('@google-cloud/storage');
const QRCode = require('qrcode');
const pool = require('../db');

const router = express.Router();

const storage = new Storage();
const BUCKET_NAME = process.env.GCS_BUCKET_NAME || 'nexoria-storage';

// Middleware de autenticación (mismo criterio que en index.js)
function requiereAutenticacion(req, res, next) {
    if (!req.session?.usuario) {
        return res.status(401).json({
            error: 'Debes iniciar sesión'
        });
    }
    next();
}

// Middleware de roles (mismo criterio que en index.js)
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

// ==========================================
// VISITAS - GENERAR INVITACIÓN CON QR (Signed URL)
// ==========================================
router.post('/visitas/invitacion', requiereRol('ADMIN', 'RESIDENTE'), async (req, res) => {
    const { id_condominio, id_apartamento, id_residente, nombre_visitante, fecha_inicio, fecha_vencimiento } = req.body || {};

    // ---------- Validaciones ----------
    if (!Number.isSafeInteger(id_condominio) || id_condominio <= 0) {
        return res.status(400).json({ success: false, error: 'id_condominio inválido' });
    }
    if (!Number.isSafeInteger(id_apartamento) || id_apartamento <= 0) {
        return res.status(400).json({ success: false, error: 'id_apartamento inválido' });
    }
    if (!Number.isSafeInteger(id_residente) || id_residente <= 0) {
        return res.status(400).json({ success: false, error: 'id_residente inválido' });
    }
    if (typeof nombre_visitante !== 'string' || !nombre_visitante.trim()) {
        return res.status(400).json({ success: false, error: 'nombre_visitante es obligatorio' });
    }

    const fechaInicio = fecha_inicio ? new Date(fecha_inicio) : null;
    const fechaVencimiento = fecha_vencimiento ? new Date(fecha_vencimiento) : null;

    if (!fechaInicio || Number.isNaN(fechaInicio.getTime())) {
        return res.status(400).json({ success: false, error: 'fecha_inicio es obligatoria y debe ser una fecha válida' });
    }
    if (!fechaVencimiento || Number.isNaN(fechaVencimiento.getTime())) {
        return res.status(400).json({ success: false, error: 'fecha_vencimiento es obligatoria y debe ser una fecha válida' });
    }
    if (fechaInicio > fechaVencimiento) {
        return res.status(400).json({ success: false, error: 'La fecha de inicio no puede ser posterior a la fecha de vencimiento' });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Generar token original y calcular su Hash SHA-256 para la BD
        const rawToken = crypto.randomUUID();
        const qrTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

        // 2. Generar la imagen del código QR en memoria (Buffer)
        const qrBuffer = await QRCode.toBuffer(rawToken, { errorCorrectionLevel: 'H' });

        // 3. Subir la imagen del QR a Google Cloud Storage
        const fileName = `qrs/invitacion-${rawToken}.png`;
        const bucket = storage.bucket(BUCKET_NAME);
        const file = bucket.file(fileName);

        await file.save(qrBuffer, {
            metadata: { contentType: 'image/png' },
            resumable: false
        });

        // 4. Generar URL firmada (Signed URL) para mantener el bucket privado
        const [urlQrSigned] = await file.getSignedUrl({
            action: 'read',
            expires: new Date(Date.now() + Number(process.env.GCS_SIGNED_URL_EXPIRATION_MINUTES || 60) * 60 * 1000)
        });

        // 5. Insertar registro en invitacion_visitante
        const insertQuery = `
            INSERT INTO invitacion_visitante
            (id_condominio, id_apartamento, id_residente, nombre_visitante, estado, fecha_inicio, fecha_vencimiento, qr_token_hash)
            VALUES ($1, $2, $3, $4, 'ACTIVA', $5, $6, $7)
            RETURNING id_invitacion;
        `;
        const result = await client.query(insertQuery, [
            id_condominio,
            id_apartamento,
            id_residente,
            nombre_visitante.trim(),
            fechaInicio,
            fechaVencimiento,
            qrTokenHash
        ]);

        await client.query('COMMIT');

        // 6. Retornar la URL firmada del QR a la app móvil
        res.status(201).json({
            success: true,
            id_invitacion: result.rows[0].id_invitacion,
            url_qr: urlQrSigned
        });
    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            // Ignorar si la transacción ya no está activa
        }
        console.error('Error generando QR:', error);
        return res.status(500).json({ success: false, error: 'Fallo al procesar la invitación y el código QR' });
    } finally {
        client.release();
    }
});

module.exports = router;
