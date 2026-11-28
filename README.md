# GestRegs - Sistema de Gestión Universitaria

Aplicación web full stack para administrar estudiantes, docentes, cursos, matrículas y calificaciones universitarias. Integra **React 19 + Vite**, **Java 17 + Spring Boot 3.4.5** (Spring Security + Spring Data JPA + Flyway) y **PostgreSQL 16**, con manejo de estado estructurado en React y autenticación basada en sesiones con cookies seguras y control de acceso por roles.

## Identidad visual

- **Dirección visual:** Modern University SaaS Dashboard (violeta y blanco, tipografía Inter, iconografía lineal Lucide).
- **Tokens principales:** Primary `#6544C7`, Primary hover `#5536B3`, Secondary `#8B6CE0`, Accent surface `#F0EBFA`, App background `#F7F6FA`, Surface `#FFFFFF`, Text `#252238`, Border `#E8E5EF`.
- **Responsive:** sidebar fija en escritorio y cajón colapsable en tablet/móvil, tablas con desplazamiento horizontal controlado.

## Funcionalidades por rol

| Rol | Módulos y permisos verificados |
|---|---|
| **Administrador (`ADMIN`)** | Dashboard con métricas reales, CRUD completo de estudiantes (búsqueda dinámica, contador, edición, confirmación de borrado), CRUD de docentes, CRUD de cursos y gestión de matrículas. |
| **Docente (`TEACHER`)** | Dashboard con resumen de sus cursos, consulta de cursos asignados (`Mis cursos`) y registro/actualización de calificaciones en escala vigesimal (`0.00-20.00`, aprobatorio `>= 11.00`) únicamente para estudiantes matriculados en sus cursos. |
| **Estudiante (`STUDENT`)** | Dashboard con resumen personal, consulta de cursos matriculados (`Mis cursos`) y consulta de sus propias calificaciones y promedio (`Mis calificaciones`). |

## Arquitectura y manejo de estado

- **Backend (`backend/`):** arquitectura por capas `Controller -> Service -> Repository -> Entity`, contratos separados en `dto/request` y `dto/response`, manejo global de errores (`GlobalExceptionHandler`) y migraciones SQL versionadas con **Flyway** (`V1`, `V2`, `V3`) con `hibernate.ddl-auto=validate`.
- **Frontend (`frontend/`):**
  - `services/api.js`: cliente HTTP centralizado con `fetch()`, `credentials: "include"`, revisión explícita de `response.ok`, normalización de errores (`ApiError`) y envío automático del header `X-XSRF-TOKEN`.
  - `reducers/studentReducer.js` + `hooks/useStudents.js`: `useReducer` coordina las transiciones relacionadas del módulo de estudiantes (`FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`, `ADD_STUDENT`, `UPDATE_STUDENT`, `DELETE_STUDENT`), manteniendo a la API REST / PostgreSQL como única fuente de verdad persistente.
  - `pages/Students/StudentsPage.jsx`: eleva el estado compartido (*Lifting State Up*) para mantener sincronizados `StudentSearch`, `StudentCounter`, `StudentForm` y `StudentList` mediante `props`.
  - `context/AuthContext.jsx`: Context API para compartir el estado de sesión y rol en toda la aplicación sin guardar contraseñas ni secretos en `localStorage` o `sessionStorage`.

## Estructura del repositorio

```text
.
├── backend/                  # API REST Java 17 + Spring Boot 3.4.5 + Flyway
├── frontend/                 # SPA React 19 + Vite 6 + ESLint + Prettier
├── docs/
│   └── sgu-postman-collection.json
├── docker-compose.yml        # PostgreSQL 16 listo para desarrollo local
├── .env.example              # Variables de entorno de referencia (sin secretos)
├── TESTING.md
└── EVALUATION.md
```

## Requisitos previos

- **Java JDK 17** (verificado con OpenJDK 17.0.20)
- **Node.js 20+** y **npm** (verificado con Node 24 y npm 11)
- **PostgreSQL 16** o **Docker Desktop** (incluido `docker-compose.yml`)
- **Git** y **Postman** (para importar `docs/sgu-postman-collection.json`)

## Configuración y ejecución local

### 1. Levantar PostgreSQL

```powershell
docker compose up -d
```

Si usas una instancia propia de PostgreSQL, crea la base `university_management` y define las variables descritas en `.env.example` (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `FRONTEND_ORIGIN`, `SESSION_TIMEOUT_MINUTES`, `COOKIE_SECURE`, `COOKIE_SAME_SITE`, `APP_SEED_ENABLED`).

### 2. Ejecutar el backend

Desde `backend/` (en Windows PowerShell):

```powershell
.\mvnw.cmd spring-boot:run
```

En Linux/macOS:

```bash
./mvnw spring-boot:run
```

El servidor escucha en `http://localhost:8080`, aplica las migraciones Flyway automáticamente y siembra datos de demostración cuando `APP_SEED_ENABLED=true`.

### 3. Ejecutar el frontend

Desde `frontend/`:

```powershell
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`. Para cambiar la URL del backend, define `VITE_API_BASE_URL` en `frontend/.env` (por defecto `http://localhost:8080/api`).

## Cuentas de prueba locales

Sembradas por `DataInitializer` únicamente cuando `APP_SEED_ENABLED=true` (contraseñas almacenadas con hash BCrypt):

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@unmsm.edu.pe` | `Admin123!` |
| Docente | `docente@unmsm.edu.pe` | `Docente123!` |
| Estudiante | `estudiante@unmsm.edu.pe` | `Estudiante123!` |

## Endpoints principales

- **Autenticación:** `GET /api/auth/csrf`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- **Estudiantes (`ADMIN`):** `GET /api/students`, `GET /api/students/{id}`, `POST /api/students`, `PUT /api/students/{id}`, `DELETE /api/students/{id}`
- **Docentes (`ADMIN`):** `GET /api/teachers`, `POST /api/teachers`, `PUT /api/teachers/{id}`, `DELETE /api/teachers/{id}`
- **Cursos y matrículas:** `GET /api/courses` (filtrado por rol), `POST/PUT/DELETE /api/courses` (`ADMIN`), `GET /api/courses/{id}/students` (`ADMIN` o docente asignado), `POST/DELETE /api/courses/{id}/enrollments` (`ADMIN`)
- **Calificaciones:** `GET /api/grades` (filtrado por rol), `GET /api/grades/student/{studentId}` (con validación de propiedad), `POST /api/grades` (`TEACHER` sobre cursos asignados)
- **Dashboard:** `GET /api/dashboard/summary`

## Pruebas y formateo

```powershell
# Backend: formatear con Spotless y ejecutar pruebas JUnit (10 tests)
cd backend
.\mvnw.cmd spotless:apply test

# Frontend: formatear con Prettier, lint, pruebas unitarias y build
cd frontend
npm run format
npm run lint
npm test
npm run build
```

Los resultados detallados de todas las pruebas ejecutadas (API, UI, PostgreSQL, estado y seguridad) se encuentran en `TESTING.md`, y el desarrollo de las preguntas de evaluación en `EVALUATION.md`.
