# DonaMedic – Backend

API REST del proyecto **DonaMedic**, una plataforma para donar y solicitar medicamentos entre usuarios. Construida en **Node.js + TypeScript** con **Express** y **TypeORM (PostgreSQL)**, siguiendo **arquitectura hexagonal** (Ports & Adapters).

## Arquitectura

El código está organizado en tres capas, siguiendo el patrón hexagonal:

```
src/
├── domain/            # Entidades de dominio + puertos (interfaces) — reglas de negocio puras
├── application/        # Casos de uso: orquestan el dominio a través de los puertos
└── infraestructure/
    ├── adapter/         # Implementación de los puertos (acceso a datos vía TypeORM)
    ├── controller/       # Controladores HTTP (reciben Request/Response)
    ├── routes/           # Definición de endpoints Express por recurso
    ├── entities/         # Entidades de TypeORM (mapeo a tablas)
    ├── config/           # Variables de entorno, conexión a BD, inicialización de estados
    ├── bootstrap/        # Arranque del servidor HTTP
    └── web/              # App de Express (middlewares, montado de rutas) y middleware de auth
```

Este diseño desacopla la lógica de negocio (`domain`/`application`) de los detalles técnicos (Express, TypeORM), permitiendo cambiar la infraestructura sin tocar las reglas de negocio.

### Entidades principales

- **User** — usuarios de la plataforma (login/registro).
- **Publicacion** — publicación de un medicamento disponible para donar.
- **Solicitud** — solicitud de un usuario para un medicamento publicado.
- **Estado** — estados posibles del flujo de una solicitud (se inicializan automáticamente al arrancar el servidor).
- **Stock** — cantidades disponibles asociadas a una publicación.
- **Envio** — información de envío asociada a una solicitud aceptada.

## Tecnologías

- Node.js, TypeScript, Express 5
- TypeORM + PostgreSQL
- JWT (`jsonwebtoken`) para autenticación, `bcryptjs` para hash de contraseñas
- `joi` para validación de variables de entorno
- `nodemon` / `ts-node` para desarrollo

## Requisitos

- Node.js
- PostgreSQL

## Instalación

```bash
npm install
```

## Configuración

Crea un archivo `.env` en la raíz con las variables requeridas (validadas con `joi` en `environment-vars.ts`):

```env
PORT=4100
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=
DB_NAME=donamedic
DB_SCHEMA=public
```

> `synchronize: true` está activo en TypeORM, así que las tablas se crean/actualizan automáticamente a partir de las entidades al conectar — no se necesitan migraciones para desarrollo local.

## Ejecución

```bash
# Desarrollo (con recarga automática)
npm run dev

# Compilar
npm run build

# Producción (requiere haber compilado antes)
npm start

# Tests
npm test
```

Al iniciar, el servidor conecta a la base de datos e inicializa los estados del flujo de solicitudes (`initEstados`) antes de quedar disponible.

## Endpoints principales

Todas las rutas (excepto `/api/estados`, que usa su propio prefijo) cuelgan de `/api`. Las marcadas con 🔒 requieren JWT (`Authorization: Bearer <token>`).

### Usuarios (`/api/users`)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/login` | Iniciar sesión |
| POST | `/users` | Registrar usuario |
| GET | `/users` 🔒 | Listar usuarios |
| GET | `/users/:id` 🔒 | Obtener usuario por id |
| GET | `/users/email/:email` | Obtener usuario por email |
| PUT | `/users/:id` 🔒 | Actualizar usuario |
| DELETE | `/users/:id` 🔒 | Eliminar usuario |

### Publicaciones (`/api/publicaciones`)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/publicaciones` 🔒 | Crear publicación |
| GET | `/publicaciones` | Listar publicaciones |
| GET | `/publicaciones/usuario/:usuarioId` 🔒 | Publicaciones de un usuario |
| GET | `/publicaciones/status/:status` | Publicaciones por estado |
| GET | `/publicaciones/:id` | Obtener publicación por id |
| PUT | `/publicaciones/:id` 🔒 | Actualizar publicación |
| DELETE | `/publicaciones/:id` 🔒 | Eliminar publicación |

### Solicitudes (`/api/solicitudes`)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/solicitudes` 🔒 | Crear solicitud |
| GET | `/solicitudes` | Listar solicitudes |
| GET | `/solicitudes/:id` | Obtener solicitud por id |
| GET | `/solicitudes/usuario/:usuarioId` 🔒 | Solicitudes de un usuario |
| GET | `/solicitudes/publicacion/:publicacionId` 🔒 | Solicitudes de una publicación |
| GET | `/solicitudes/estado/:estadoId` | Solicitudes por estado |
| PUT | `/solicitudes/:id` 🔒 | Actualizar solicitud |
| PATCH | `/solicitudes/:id/estado` 🔒 | Cambiar estado de una solicitud |
| PUT | `/solicitudes/:id/responder` 🔒 | Aceptar/rechazar una solicitud |
| DELETE | `/solicitudes/:id` 🔒 | Eliminar solicitud |

### Envíos (`/api/envios`)
CRUD estándar (`POST`, `GET /`, `GET /:id`, `GET /solicitud/:solicitudId`, `PUT /:id`, `DELETE /:id`).

### Stock (`/api/stock`)
CRUD estándar más `PATCH /:id/cantidades` y `PATCH /:id/status`.

### Estados (`/api/estados`)
CRUD estándar para los estados del flujo de solicitudes.

## Notas

- El proyecto está pensado para funcionar junto al repositorio [DonaMedicFrontend](../DonaMedicFrontend), una app móvil en React Native/Expo.
- Recuerda no subir el archivo `.env` con credenciales reales al repositorio (ya está contemplado en `.gitignore`).
