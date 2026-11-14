
# NEXORIA
### Plataforma Inteligente de Administración Residencial

NEXORIA es una plataforma tecnológica diseñada para facilitar la administración de condominios y complejos residenciales mediante una solución web moderna, centralizada y escalable.

El sistema permite gestionar residentes, propiedades, finanzas, amenidades, visitantes, seguridad y procesos administrativos desde una misma plataforma, ofreciendo interfaces específicas según el tipo de usuario.

El proyecto integra servicios en la nube, una base de datos relacional y herramientas de inteligencia artificial para mejorar la eficiencia operativa, la seguridad y la experiencia de los residentes.

---

## Objetivo del proyecto

Desarrollar una plataforma de administración residencial que permita digitalizar y automatizar los procesos cotidianos de los condominios, facilitando la comunicación entre administración, personal de seguridad y residentes.

NEXORIA busca reducir los procesos manuales, centralizar la información y proporcionar herramientas para una gestión más eficiente y segura.

---

## Funcionalidades principales

### Panel de Administración

El administrador dispone de herramientas para gestionar las operaciones generales del condominio:

- **Gestión de residentes:** registro, actualización, consulta y administración de residentes.
- **Gestión de propiedades:** administración de casas, apartamentos y asignación de residentes.
- **Finanzas:** gestión de cuotas, pagos, estados de cuenta y movimientos financieros.
- **Amenidades:** administración de espacios comunes y aprobación de reservaciones.
- **Incidencias:** registro, seguimiento y resolución de problemas reportados.
- **Votaciones y asambleas:** organización de asambleas y procesos de participación residencial.
- **Reportes:** consulta de información operativa y administrativa.
- **Asistente de inteligencia artificial:** herramientas de apoyo para el análisis de información.

### Panel de Garita

Interfaz destinada al personal de seguridad del condominio.

- Registro de entrada de residentes.
- Validación de visitantes mediante códigos QR.
- Registro de entradas y salidas.
- Reconocimiento de placas vehiculares mediante inteligencia artificial.
- Consulta y control de accesos.
- Registro, administración y entrega de paquetes.

### Portal de Residentes

Interfaz orientada a facilitar la interacción de los residentes con los servicios del condominio.

- Consulta de información personal y residencial.
- Visualización de estados de cuenta y pagos.
- Consulta y solicitud de reservaciones de amenidades.
- Administración de invitaciones para visitantes.
- Consulta de paquetes pendientes y recogidos.
- Participación en votaciones y asambleas.

---

## Arquitectura tecnológica

NEXORIA utiliza una arquitectura basada en servicios en la nube, separando las interfaces de usuario, la lógica de negocio y el almacenamiento de información.

La plataforma está compuesta por:

- **Frontend:** aplicaciones desarrolladas con Next.js y React, desplegadas mediante Vercel.
- **Backend:** API REST desarrollada con Node.js y Express, alojada en Google Cloud Run.
- **Base de datos:** PostgreSQL administrado mediante Supabase.
- **Inteligencia artificial:** integración de Google Vertex AI y Amazon Rekognition para funcionalidades de análisis y reconocimiento de placas.

### Tecnologías utilizadas

| Categoría | Tecnología |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Estilos | Tailwind CSS |
| Backend | Node.js, Express.js |
| Base de datos | PostgreSQL, Supabase |
| Infraestructura | Google Cloud Platform |
| Despliegue frontend | Vercel |
| Despliegue backend | Google Cloud Run |
| Inteligencia artificial | Google Vertex AI (Gemini) |
| Reconocimiento vehicular | AWS Rekognition |
| Control de versiones | Git y GitHub |

---

## Estructura del proyecto

El repositorio está organizado en diferentes componentes para facilitar el desarrollo y mantenimiento del sistema.

```text
NexoriaProject/
│
├── nexoria-backend/
│   └── API REST y lógica de negocio
│
├── nexoria-web/
│   └── Plataforma web de Administración y Garita
│
├── nexoria-residentes/
│   └── Portal de Residentes
│
└── README.md
```

Esta separación permite desarrollar y mantener cada aplicación de manera independiente, conservando una comunicación centralizada con el backend.

---

## Instalación y ejecución local

### Requisitos previos

Para ejecutar NEXORIA en un entorno de desarrollo es necesario contar con:

- Node.js y npm.
- Git.
- Acceso a una base de datos PostgreSQL.
- Variables de entorno configuradas para los servicios correspondientes.

### Clonar el repositorio

```bash
git clone https://github.com/JeanPacheco12/NexoriaProject.git
cd NexoriaProject
```

### Ejecutar el backend

```bash
cd nexoria-backend
npm install
npm run dev
```

El comando de inicio puede variar según la configuración de `package.json`.

### Ejecutar la plataforma web

```bash
cd nexoria-web
npm install
npm run dev
```

### Ejecutar el portal de residentes

Desde la raíz del repositorio:

```bash
cd nexoria-residentes
npm install
npm run dev
```

Cada aplicación debe configurarse con las variables de entorno y los puertos correspondientes para evitar conflictos durante el desarrollo local.

**Nota:** Las credenciales y claves de servicios externos no deben almacenarse directamente en el repositorio.

---

## Seguridad y control de acceso

NEXORIA implementa un modelo de acceso basado en roles para controlar las operaciones disponibles según el usuario autenticado.

| Rol | Responsabilidad |
|---|---|
| ADMIN | Administración general del condominio |
| GUARDIA | Seguridad, control de accesos y paquetería |
| RESIDENTE | Consulta y utilización de servicios residenciales |

El backend utiliza autenticación mediante sesiones y restricciones de acceso para proteger las operaciones y la información de cada condominio.

---

## Servicios de inteligencia artificial

NEXORIA incorpora capacidades de inteligencia artificial mediante servicios externos.

### AWS Rekognition

Utilizado para el reconocimiento de texto en imágenes de placas vehiculares, apoyando los procesos de identificación y control en Garita.

### Google Vertex AI

Integrado para apoyar el análisis de incidencias y generar recomendaciones relacionadas con su atención, prioridad y clasificación.

Estas integraciones complementan las funcionalidades administrativas sin sustituir las decisiones de los usuarios responsables.

---

## Equipo de desarrollo

Proyecto desarrollado por estudiantes de la Universidad Galileo, Guatemala.

- Rodrigo Gálvez
- Jean Pacheco

---

## Contexto académico

NEXORIA fue desarrollado como un proyecto académico de Ingeniería de Software, aplicando conocimientos relacionados con análisis de requerimientos, diseño de bases de datos, arquitectura de sistemas, desarrollo web, servicios en la nube e integración de inteligencia artificial.

El proyecto demuestra la aplicación práctica de tecnologías modernas para resolver necesidades reales de administración residencial.

---

## Estado del proyecto

NEXORIA cuenta con módulos de administración, seguridad y residentes desarrollados e integraciones con servicios externos.

La plataforma se encuentra en una etapa de integración y validación de sus funcionalidades.

---

**NEXORIA — Tecnología que conecta comunidades.**
