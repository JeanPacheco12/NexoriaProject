# Milestone 2: Arquitectura y Despliegue Inicial - Nexoria Project

## 1. Información General del Proyecto
* **Nombre del Proyecto:** `Nexoria-project` (ID: `nexoria-project-511405`)
* **Organización:** `rundoit1-org`
* **Proveedor Cloud:** Google Cloud Platform (GCP)
* **Descripción:** Aplicación web tipo SaaS e infraestructura escalable en la nube, cumpliendo con los estándares del curso de Cloud Computing.

---

## 2. Configuración de Cuenta y Facturación
* **Cuenta de Facturación Asociada:** `Nexoria-facturacion` (Estado: Activo).
* **Gestión de Costos y Seguridad:** Se aplicó un pago manual de $30.00 USD como crédito prepagado en la cuenta, garantizando que los recursos operen bajo un esquema financiero controlado y protegiendo el método de pago principal contra cargos imprevistos.
* **Optimización Económica:** Las instancias de servicios se han configurado bajo perfiles de desarrollo y zona única para asegurar el uso eficiente del saldo prepagado.

---

## 3. Servicios Desplegados (Cumplimiento del M2)
Para este paso, se han implementado y verificado exitosamente los dos primeros servicios obligatorios de nuestro sistema web:

### Servicio 1: Compute - GCP Cloud Run (`nexoria-backend`)
* **Tipo:** Computación sin servidor (*Serverless*).
* **Rol:** Ejecución del backend de la aplicación y atención de peticiones HTTP en tiempo real.
* **Configuración:**
  * Región: `europe-west1 (Bélgica)`
  * Facturación: Basada en solicitudes (*Request-based*), optimizada para el nivel gratuito y consumo eficiente.
  * Acceso: Público (permite invocaciones no autenticadas para validación externa).
  * **Endpoint:** `https://nexoria-backend-670955609593.europe-west1.run.app`

### Servicio 2: Database - GCP Cloud SQL (`nexoria-db`)
* **Tipo:** Base de datos relacional administrada (PostgreSQL 18.6).
* **Rol:** Almacenamiento persistente y seguro de los datos relacionales del proyecto.
* **Configuración:**
  * Motor: PostgreSQL
  * Edición / Ajuste: Enterprise (Zona de pruebas / Desarrollo)
  * Capacidad: 2 vCPU, 8 GB de RAM y 10 GB de almacenamiento SSD en Zona Única.
  * Conectividad: IP pública e integración lista para el backend.

---

## 4. Arquitectura y Ruta hacia la Entrega Final (7 Servicios)
Para la presentación final del proyecto, la arquitectura escalará hasta integrar **7 servicios en la nube**:
1. **Compute:** GCP Cloud Run (`nexoria-backend`)
2. **Database:** GCP Cloud SQL (`nexoria-db`)
3. **Storage:** Google Cloud Storage (almacenamiento de archivos y multimedia)
4. **Networking:** GCP Cloud Load Balancing
5. **Security:** Google Cloud IAM (cuentas de servicio y roles específicos)
6. **Monitoring & Logging:** GCP Cloud Monitoring / Observability
7. **CI/CD:** GCP Cloud Build / GitHub Actions

## Diagrama de Arquitectura (Milestone 2)

```mermaid
graph TD
    subgraph Cliente / Frontend
        A[Next.js Web / App] -->|HTTP / REST API| B[Backend Node.js]
    end

    subgraph Google Cloud Platform (GCP)
        B -->|Conexión Segura SSL| C[(Cloud SQL - PostgreSQL 18)]
    end

    classDef gcp fill:#4285F4,stroke:#333,stroke-width:2px,color:#fff;
    classDef client fill:#fbbc05,stroke:#333,stroke-width:2px,color:#000;
    class client A;
    class C gcp;
