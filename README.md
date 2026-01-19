# Contactship Mini - Sistema de Gestión de Leads

Sistema backend desarrollado con NestJS para la gestión de leads (contactos potenciales) con funcionalidades de sincronización automática, resumen con IA y API REST completa.

## 📋 Descripción

Este proyecto es una aplicación backend que permite gestionar leads de manera eficiente, incluyendo:
- CRUD completo de leads
- Sincronización automática de leads externos desde RandomUser API
- Generación de resúmenes inteligentes usando OpenAI
- Sistema de autenticación mediante API Key
- Cache con Redis para optimización de consultas
- Colas de trabajo con BullMQ para procesamiento asíncrono
- Frontend HTML/JavaScript incluido para gestión visual

## ✨ Características Principales

- **CRUD de Leads**: Crear, leer, actualizar y gestionar leads
- **Sincronización Automática**: Sincronización cada 10 minutos de leads desde RandomUser API
- **Resumen con IA**: Generación automática de resúmenes y próximas acciones usando OpenAI
- **Autenticación**: Protección de endpoints mediante API Key
- **Cache**: Sistema de cache con Redis para mejorar el rendimiento
- **Colas de Trabajo**: Procesamiento asíncrono de tareas con BullMQ
- **Frontend Incluido**: Interfaz web completa en `resources/index.html`

## 🛠️ Tecnologías Utilizadas

- **Framework**: NestJS 11
- **Lenguaje**: TypeScript
- **Base de Datos**: PostgreSQL (TypeORM)
- **Cache/Colas**: Redis
- **IA**: OpenAI API
- **Validación**: class-validator, class-transformer
- **Tareas Programadas**: @nestjs/schedule
- **HTTP Client**: Axios

## 📦 Requisitos Previos

- Node.js (v18 o superior)
- pnpm (gestor de paquetes)
- PostgreSQL
- Redis

## 🚀 Instalación

1. Clonar el repositorio:
```bash
git clone <url-del-repositorio>
cd contactship-mini
```

2. Instalar dependencias:
```bash
pnpm install
```

## ⚙️ Configuración

Crear un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# Base de datos
DATABASE_URL=postgresql://usuario:password@localhost:5432/contactship_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# OpenAI
OPENAI_API_KEY=tu_api_key_de_openai

# API Key para autenticación
API_KEY=tu_api_key_secreta

# Puerto del servidor (opcional, por defecto 3000)
PORT=3000
```

### Variables de Entorno

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| `DATABASE_URL` | URL de conexión a PostgreSQL | ✅ Sí |
| `REDIS_HOST` | Host de Redis | ❌ No (default: localhost) |
| `REDIS_PORT` | Puerto de Redis | ❌ No (default: 6379) |
| `OPENAI_API_KEY` | Clave API de OpenAI | ✅ Sí |
| `API_KEY` | Clave secreta para autenticación | ✅ Sí |
| `PORT` | Puerto del servidor | ❌ No (default: 3000) |

## 🏃 Ejecución

### Modo Desarrollo
```bash
pnpm run start:dev
```

### Modo Producción
```bash
# Compilar
pnpm run build

# Ejecutar
pnpm run start:prod
```

### Modo Watch (con recarga automática)
```bash
pnpm run start:dev
```

## 📡 Endpoints de la API

Todos los endpoints requieren autenticación mediante header `api-key`.

### Leads

#### Crear Lead
```http
POST /create-lead
Content-Type: application/json
api-key: tu_api_key

{
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "juan@example.com",
  "phone": "+1234567890",
  "address": "Calle Principal 123",
  "city": "Madrid",
  "state": "Madrid",
  "country": "España",
  "is_synced": false
}
```

#### Listar Leads
```http
GET /leads?offset=0&limit=10
api-key: tu_api_key
```

#### Obtener Lead por ID
```http
GET /leads/:id
api-key: tu_api_key
```

#### Generar Resumen de Lead
```http
POST /leads/:id/summarize
api-key: tu_api_key
```

## 📁 Estructura del Proyecto

```
contactship-mini/
├── src/
│   ├── modules/
│   │   ├── leads/           # Módulo de gestión de leads
│   │   │   ├── dto/
│   │   │   │   └── create-lead.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── lead.entity.ts
│   │   │   ├── leads.controller.ts
│   │   │   ├── leads.service.ts
│   │   │   └── leads.module.ts
│   │   ├── sync/            # Módulo de sincronización
│   │   │   ├── interfaces/
│   │   │   ├── processors/
│   │   │   ├── sync.service.ts
│   │   │   └── sync.module.ts
│   │   ├── ai/              # Módulo de IA
│   │   │   ├── dto/
│   │   │   ├── processors/
│   │   │   ├── ai.service.ts
│   │   │   └── ai.module.ts
│   │   └── auth/            # Módulo de autenticación
│   │       └── auth.guard.ts
│   ├── common/
│   │   └── dto/
│   │       └── pagination-query.dto.ts
│   ├── app.module.ts
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts
├── resources/
│   └── index.html           # Frontend HTML/JavaScript
├── test/                    # Tests
├── package.json
├── tsconfig.json
└── README.md
```

## 🎨 Frontend

El proyecto incluye un frontend completo en `resources/index.html` que permite:
- Configurar la URL del API y API Key
- Listar todos los leads
- Crear nuevos leads
- Ver detalles de un lead
- Generar resúmenes con IA

Para usar el frontend:
1. Abre `resources/index.html` en tu navegador
2. Configura la URL del API (por defecto: `http://localhost:3000`)
3. Ingresa tu API Key
4. ¡Listo para usar!

## 🔄 Funcionalidades Implementadas

### Sincronización Automática
- Sincronización cada 10 minutos desde RandomUser API
- Procesamiento asíncrono mediante colas de trabajo
- Manejo de errores con reintentos automáticos

### Resumen con IA
- Generación de resúmenes inteligentes usando OpenAI
- Identificación de próximas acciones recomendadas
- Procesamiento en cola para no bloquear la API

### Cache
- Cache de consultas frecuentes (5 minutos TTL)
- Optimización de rendimiento en endpoints de lectura

## 🧪 Testing

```bash
# Tests unitarios
pnpm run test

# Tests en modo watch
pnpm run test:watch

# Tests e2e
pnpm run test:e2e

# Coverage
pnpm run test:cov
```

## 📝 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `pnpm run build` | Compilar el proyecto |
| `pnpm run start` | Iniciar en modo producción |
| `pnpm run start:dev` | Iniciar en modo desarrollo con watch |
| `pnpm run start:debug` | Iniciar en modo debug |
| `pnpm run start:prod` | Iniciar en modo producción |
| `pnpm run lint` | Ejecutar linter |
| `pnpm run format` | Formatear código con Prettier |
| `pnpm run test` | Ejecutar tests |
| `pnpm run test:watch` | Ejecutar tests en modo watch |
| `pnpm run test:cov` | Ejecutar tests con coverage |

## 🔒 Seguridad

- Todos los endpoints están protegidos con `AuthGuard`
- Autenticación mediante API Key en header `api-key`
- Validación de datos de entrada con `class-validator`

## 📄 Licencia

Este proyecto es privado y está desarrollado como parte de una prueba técnica.

