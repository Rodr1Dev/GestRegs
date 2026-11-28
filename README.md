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
  - `hooks/useStudents.js`: `useState` guarda la colección de estudiantes en React. `useReducer` coordina la operación en curso y el resultado del listado. La lista solo cambia tras una respuesta exitosa de Spring Boot. Al editar se solicita el registro actual por ID.
  - `pages/Students/StudentsPage.jsx`: eleva el estado compartido (*Lifting State Up*) para mantener sincronizados `StudentSearch`, `StudentCounter`, `StudentForm` y `StudentList` mediante `props`.
  - `context/AuthContext.jsx`: Context API para compartir en memoria el usuario y el rol obtenidos de Spring Security. Una respuesta HTTP 401 de un módulo protegido lleva al inicio de sesión. El cierre de sesión se confirma al invalidar la sesión en el servidor.

## Decisiones funcionales

- Estudiante con código y correo únicos, nombres, apellidos, carrera, teléfono opcional y estado. Docente con código y correo únicos, nombres, apellidos, departamento, especialidad y estado.
- Curso con código, nombre, créditos, periodo y docente asignado opcional. La matrícula vincula estudiante y curso de forma única. Registrar una nota requiere matrícula y la nota se identifica por estudiante, curso y periodo.
- Se adoptó la escala vigesimal de 0 a 20 con hasta dos decimales y umbral aprobatorio de 11. Cada docente registra y actualiza notas de sus cursos asignados. El estudiante consulta sus propios registros.
- El inicio de sesión usa correo. Los perfiles de demostración se cargan al activar `APP_SEED_ENABLED`. Los listados se devuelven completos para el volumen del taller.

## Estructura del repositorio

```text
.
├── backend/                  # API REST Java 17 + Spring Boot 3.4.5 + Flyway
├── frontend/                 # SPA React 19 + Vite 6 + ESLint + Prettier
├── docs/
│   ├── sgu-postman-collection.json
│   └── screenshots/
├── docker-compose.yml        # PostgreSQL 16 listo para desarrollo local
├── .env.example              # Variables de entorno de referencia (sin secretos)
├── TESTING.md
├── ROADMAP.md
└── EVALUATION.md
```

## Requisitos previos

- **Java JDK 17** con `JAVA_HOME` apuntando al JDK (revisión con Microsoft OpenJDK 17.0.12).
- **Node.js 20 o superior compatible con Vite 6** y **npm** (revisión con Node 22.9.0 y npm 10.8.3).
- **PostgreSQL 16** o **Docker Desktop** (incluido `docker-compose.yml`)
- **Git** y **Postman** (para importar `docs/sgu-postman-collection.json`)

## Configuración y ejecución local

### 1. Levantar PostgreSQL y configurar el entorno

Desde la raíz, define una contraseña para la instancia local y conserva la misma sesión de terminal para arrancar el backend. En PowerShell:

```powershell
$env:DB_PASSWORD = Read-Host "Contraseña de PostgreSQL local"
$env:APP_SEED_ENABLED = "true"
docker compose up -d --wait
```

En Bash:

```bash
read -rs -p "Contraseña de PostgreSQL local: " DB_PASSWORD
export DB_PASSWORD APP_SEED_ENABLED=true
docker compose up -d --wait
```

Si usas una instancia propia de PostgreSQL, crea la base `university_management` y exporta las variables de conexión de [`.env.example`](.env.example). Por defecto el backend usa `localhost:5432` y el usuario `sgu_user`. Al reutilizar un volumen de Docker, usa la contraseña con la que fue inicializado.

### 2. Ejecutar el backend

Desde `backend/` (en Windows PowerShell):

```powershell
.\mvnw.cmd spring-boot:run
```

En Linux/macOS:

```bash
./mvnw spring-boot:run
```

El servidor escucha en `http://localhost:8080`, aplica las migraciones Flyway automáticamente y carga registros de demostración cuando `APP_SEED_ENABLED=true`. La sesión expira tras 30 minutos de inactividad por defecto. `SESSION_TIMEOUT_MINUTES` cambia este valor, que se muestra en Perfil.

### 3. Ejecutar el frontend

Desde `frontend/`:

```powershell
npm ci
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`. Para cambiar la URL del backend, define `VITE_API_BASE_URL` en `frontend/.env` (por defecto `http://localhost:8080/api`).

Usa el mismo host en las URL del frontend y la API. Para HTTPS, configura `COOKIE_SECURE=true`, el origen exacto en `FRONTEND_ORIGIN` y la URL HTTPS en Vite. La cookie de sesión usa `HttpOnly` y `SameSite=Lax` por defecto. La cookie `XSRF-TOKEN` permite a React enviar el encabezado CSRF en operaciones de escritura.

## Cuentas de prueba locales

Identidades y contraseñas públicas de demostración para una base de taller con `APP_SEED_ENABLED=true`. Spring guarda las contraseñas con BCrypt.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@unmsm.edu.pe` | `Admin123!` |
| Docente | `docente@unmsm.edu.pe` | `Docente123!` |
| Estudiante | `estudiante@unmsm.edu.pe` | `Estudiante123!` |

## Capturas de la aplicación

- Inicio de sesión. [Escritorio](docs/screenshots/login.png) · [Móvil](docs/screenshots/login-mobile.png)
- Gestión de estudiantes. [Escritorio](docs/screenshots/students-desktop.png) · [Móvil](docs/screenshots/students-mobile.png)

## Endpoints principales

- **Autenticación:** `GET /api/auth/csrf`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- **Estudiantes (`ADMIN`):** `GET /api/students`, `GET /api/students/{id}`, `POST /api/students`, `PUT /api/students/{id}`, `DELETE /api/students/{id}`
- **Docentes (`ADMIN`):** `GET /api/teachers`, `POST /api/teachers`, `PUT /api/teachers/{id}`, `DELETE /api/teachers/{id}`
- **Cursos y matrículas:** `GET /api/courses` (filtrado por rol), `POST/PUT/DELETE /api/courses` (`ADMIN`), `GET /api/courses/{id}/students` (`ADMIN` o docente asignado), `POST/DELETE /api/courses/{id}/enrollments` (`ADMIN`)
- **Calificaciones:** `GET /api/grades` (filtrado por rol), `GET /api/grades/student/{studentId}` (con validación de propiedad), `POST /api/grades` (`TEACHER` sobre cursos asignados)
- **Dashboard:** `GET /api/dashboard/summary`

## Pruebas y formateo

```powershell
# Desde backend/
.\mvnw.cmd spotless:apply spotless:check verify

# Desde frontend/
npm run format
npm run format:check
npm run lint
npm test
npm run build
```

Importa [la colección en Postman](docs/sgu-postman-collection.json) y ejecútala en orden con un almacén de cookies vacío. Carga las variables `adminPassword`, `teacherPassword` y `studentPassword` con las claves de la base de demostración. La misma colección funciona con Newman. El caso manual de calificaciones requiere una sesión de docente y la variable `recordDemoGrade=true` en ese caso.

Consulta [las pruebas ejecutadas](TESTING.md), [las respuestas de evaluación](EVALUATION.md) y [el avance por fase](ROADMAP.md).
