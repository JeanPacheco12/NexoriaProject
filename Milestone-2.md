# Milestone 2: Arquitectura y Despliegue Inicial — Nexoria Project

## 1. Información General del Proyecto
- **Nombre del Proyecto:** `Nexoria-project` (ID del proyecto GCP: `nexoria-project-511405`)
- **Organización:** `rundoit1-org`
- **Proveedor Cloud:** Google Cloud Platform (GCP)
- **Descripción:** Aplicación web tipo SaaS y plataforma escalable de gestión residencial en la nube, cumpliendo con los estándares de arquitectura y despliegue del curso de Cloud Computing.

---

## 2. Configuración de Cuenta y Facturación
- **Cuenta de Facturación Asociada:** `Nexoria-facturacion` (Estado: Activo).
- **Gestión de Costos y Seguridad:** Se aplicó un esquema de control financiero preventivo y fondeo de créditos para garantizar la operación continua de los servicios sin riesgos de cargos imprevistos en métodos de pago principales.
- **Optimización Económica:** Los recursos se han dimensionado bajo perfiles de desarrollo y zona única para asegurar la eficiencia del presupuesto asignado al proyecto académico.

---

## 3. Servicios Desplegados y Verificados (Hitos M2 y Fase Actual)
A la fecha, el equipo ha implementado y validado exitosamente el núcleo de la infraestructura y el pipeline de entrega continua en la nube:

### Servicio 1: Compute — GCP Cloud Run (`nexoria-backend`)
- **Tipo:** Computación sin servidor (*Serverless*).
- **Rol:** Ejecución del backend de la aplicación (Node.js) y atención de peticiones HTTP en tiempo real.
- **Configuración:**
  - Región: `us`
  - Facturación: Basada en solicitudes (*Request-based*), optimizada para consumo eficiente.
  - Acceso: Público (permite invocaciones HTTP para validación e integración).
  - **Endpoint Activo:** `https://nexoria-backend-670955609593.us.run.app`

### Servicio 2: Database — GCP Cloud SQL (`nexoria-db`)
- **Tipo:** Base de datos relacional administrada (PostgreSQL).
- **Rol:** Almacenamiento persistente, seguro y transaccional de los datos del sistema.
- **Configuración:**
  - Motor: PostgreSQL
  - Edición: Zona de pruebas / Desarrollo.
  - Conectividad: Integración segura lista para el backend modular.

### Servicio 3: Storage — Google Cloud Storage (GCS)
- **Rol:** Almacenamiento de objetos, archivos multimedia y respaldos del sistema.

### Servicio 4: Container Registry / Artifact Registry (`gcr.io`)
- **Rol:** Repositorio centralizado para el almacenamiento, versionado y gestión segura de las imágenes de contenedores Docker del backend.

### Servicio 5: CI/CD Pipeline — GCP Cloud Build & GitHub Trigger
- **Rol:** Automatización continua del empaquetado y despliegue (*Continuous Integration & Continuous Deployment*). Cada actualización en la rama principal de GitHub activa un build automatizado que compila la imagen y la despliega de forma nativa en Cloud Run.

### Servicio 6: Observability — GCP Cloud Monitoring & Alerting
- **Rol:** Monitoreo activo de rendimiento, uso de CPU, latencia y recuento de solicitudes (`request_count`) mediante un panel personalizado (`Nexoria-Backend-Dashboard`), respaldado por políticas de alertas automáticas vía correo electrónico.

---

## 4. Arquitectura y Ruta hacia la Entrega Final (7 Servicios)
Para la presentación final del proyecto, la arquitectura integra **7 servicios clave en la nube**:

1. **Compute:** GCP Cloud Run (`nexoria-backend`)
2. **Database:** GCP Cloud SQL (PostgreSQL)
3. **Storage:** Google Cloud Storage
4. **Artifact Registry / Container Registry:** Gestión de imágenes Docker
5. **CI/CD:** GCP Cloud Build + GitHub Integration
6. **Monitoring & Observability:** GCP Cloud Monitoring Dashboard & Alerting
7. **AI / Intelligence (Servicio 7):** Vertex AI / Gemini API para asistencia y consultas inteligentes en el ecosistema de Nexoria.

---



## Diagrama de Arquitectura (Milestone 2 Actualizado)

```mermaid
flowchart TD
    subgraph CLIENTES["Usuarios e interfaces NEXORIA"]
        ADM["Administrador"]
        RES["Residente - PWA"]
        GAR["Guardia - Garita"]
    end

    subgraph VERCEL["Vercel - Frontend"]
        WEB["Next.js - Aplicación Web y PWA"]
        API["apiFetch - Cliente HTTP"]
        WEB --> API
    end

    subgraph GCP["Google Cloud Platform"]
        RUN["Cloud Run - API Node.js / Express"]
        SQL[("Cloud SQL - PostgreSQL")]
        GCS["Cloud Storage - Archivos y QR"]
        AI["Vertex AI - Gemini"]
        IAM["Cloud IAM - Identidad y permisos"]
        MON["Cloud Monitoring - Métricas y alertas"]
    end

    subgraph AWS["Amazon Web Services"]
        REK["AWS Rekognition - Reconocimiento de placas"]
    end

    subgraph CICD["Integración y despliegue continuo"]
        GIT["GitHub - Repositorio"] -->|"Push / Trigger"| BUILD["Cloud Build"]
        BUILD -->|"Publica imagen"| REG["Artifact Registry"]
    end

    ADM --> WEB
    RES --> WEB
    GAR --> WEB
    API -->|"HTTPS / API REST / Cookies"| RUN

    RUN <-->|"Datos y sesiones"| SQL
    RUN <-->|"Archivos y códigos QR"| GCS
    RUN -->|"Consultas IA"| AI
    RUN -->|"Reconocimiento de placas"| REK

    BUILD -->|"Nueva revisión"| RUN
    REG -.->|"Imagen de contenedor"| RUN
    IAM -.->|"Permisos"| RUN
    RUN -.->|"Métricas"| MON
```

Nota: Artifact Registry forma parte del flujo CI/CD. Vertex AI es una integración planificada y todavía no está implementada.
