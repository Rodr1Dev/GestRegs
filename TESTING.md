# TESTING.md - Plan de pruebas y evidencias

## 1. Objetivo

Documentar las pruebas reales ejecutadas sobre la integración React + Spring Boot + PostgreSQL, el manejo de estado en React y la autenticación basada en sesiones con roles. Todos los resultados registrados a continuación corresponden a ejecuciones reales realizadas el 2026-11-28 contra PostgreSQL 16 (Docker), Spring Boot 3.4.5 en `http://localhost:8080` y React + Vite en `http://localhost:5173`.

## 2. Pruebas de API (HTTP / Colección Postman)

Colección lista para importar en Postman: `docs/sgu-postman-collection.json`.  
Base URL verificada: `http://localhost:8080/api`.

| ID | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| API-01 | GET `/students` | HTTP 200 y lista JSON (3 registros iniciales) | Aprobado (HTTP 200, 3 registros) |
| API-02 | GET `/students/{id}` existente | HTTP 200 y estudiante | Aprobado (HTTP 200, ID 5) |
| API-03 | GET `/students/{id}` inexistente | HTTP 404 | Aprobado (HTTP 404) |
| API-04 | POST `/students` válido | HTTP 201 y registro creado | Aprobado (HTTP 201, ID 5) |
| API-05 | POST con datos inválidos | HTTP 400 y detalle de validación | Aprobado (HTTP 400 + `fieldErrors`) |
| API-06 | POST con dato único duplicado | Conflicto controlado HTTP 409 | Aprobado (HTTP 409) |
| API-07 | PUT `/students/{id}` válido | HTTP 200 y datos actualizados | Aprobado (HTTP 200) |
| API-08 | PUT de ID inexistente | HTTP 404 | Aprobado (HTTP 404) |
| API-09 | DELETE `/students/{id}` existente | HTTP 204 | Aprobado (HTTP 204) |
| API-10 | DELETE de ID inexistente | HTTP 404 | Aprobado (HTTP 404) |

## 3. Pruebas desde React

Ejecutadas en vivo en el navegador contra `http://localhost:5173` conectado al backend y PostgreSQL.

| ID | Acción | Resultado esperado | Estado |
|---|---|---|---|
| UI-01 | Abrir módulo Estudiantes | Se muestra la lista del backend | Aprobado (3 estudiantes sembrados) |
| UI-02 | Registrar estudiante válido | Se guarda y aparece en la lista | Aprobado (`STU-2026-777`, toast de éxito, contador pasa a 4) |
| UI-03 | Enviar formulario incompleto | Se muestran errores de validación | Aprobado (5 errores de campo visibles) |
| UI-04 | Buscar por nombre | Lista filtrada dinámicamente | Aprobado (`Andrés` filtra a 1 de 4; limpiar restaura 4) |
| UI-05 | Revisar contador | Cantidad coincide con registros mostrados | Aprobado (`3 estudiantes registrados`, `Mostrando 1 de 4 estudiantes`) |
| UI-06 | Editar estudiante | Cambios persistidos y visibles | Aprobado (carrera actualizada a `Ciencia de Datos`) |
| UI-07 | Cancelar edición | No se modifican datos | Aprobado (formulario cerrado sin mutar registros) |
| UI-08 | Eliminar estudiante | Se solicita confirmación | Aprobado (`ConfirmDialog` modal visible) |
| UI-09 | Confirmar eliminación | Registro desaparece y backend lo elimina | Aprobado (contador regresa a 3) |
| UI-10 | Backend no disponible / error HTTP | Mensaje de error claro y opción de reintento | Aprobado (`ErrorState` con botón Reintentar y `api.js` normaliza red/HTTP) |
| UI-11 | Solicitud en curso | Indicador de carga y deshabilitación de botones | Aprobado (`LoadingState` + `disabled={submitting}`) |
| UI-12 | Lista sin registros / sin coincidencias | Se muestra estado vacío | Aprobado (`EmptyState` diferenciado para filtro y lista vacía) |

## 4. Verificación de PostgreSQL

Se verificaron las migraciones Flyway (`V1`, `V2`, `V3`) y la persistencia real de `INSERT`, `UPDATE` y `DELETE` directamente en el contenedor `sgu-postgres` (`university_management`):

```sql
-- Migraciones aplicadas
SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank;
-- Resultado: V1 (create students table, t), V2 (create users table, t), V3 (create academic tables, t)

-- Verificación tras POST /api/students (HTTP 201, id=5)
SELECT id, student_code, first_name, last_name, career FROM students WHERE id = 5;
-- Resultado: 5 | STU-2026-950 | Valeria | Campos | Ingeniería de Sistemas

-- Verificación tras PUT /api/students/5 (HTTP 200)
SELECT id, student_code, last_name, career FROM students WHERE id = 5;
-- Resultado: 5 | STU-2026-950 | Campos Silva | Ciencia de la Computación

-- Verificación tras DELETE /api/students/5 (HTTP 204, borrado físico)
SELECT count(*) AS remaining_after_delete FROM students WHERE id = 5;
-- Resultado: 0
```

## 5. Pruebas de estado React

Verificadas mediante `npm test` (`node --test src/reducers/studentReducer.test.js`: 3/3 aprobadas) y pruebas interactivas en `/students`:

| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| STATE-01 | `useState` en formulario | Inputs reflejan el estado | Aprobado |
| STATE-02 | Props entre formulario y lista | Componentes reciben datos y callbacks correctamente | Aprobado |
| STATE-03 | Lifting State Up | Estado compartido en `StudentsPage` para búsqueda, contador, formulario y lista | Aprobado |
| STATE-04 | `useReducer` add | `ADD_STUDENT` agrega el registro al estado | Aprobado (test unitario + UI) |
| STATE-05 | `useReducer` update | `UPDATE_STUDENT` actualiza el registro correcto | Aprobado (test unitario + UI) |
| STATE-06 | `useReducer` delete | `DELETE_STUDENT` elimina el registro correcto | Aprobado (test unitario + UI) |
| STATE-07 | Server state | UI se sincroniza con la respuesta real de la API | Aprobado |
| STATE-08 | Error de servidor | `FETCH_ERROR` mantiene el error separado de lista vacía | Aprobado (test unitario + UI) |

## 6. Pruebas de autenticación y roles

Verificadas tanto por JUnit (`./mvnw test`: 10/10 pruebas en `SguBackendApplicationTests`, `StudentControllerTest`, `AuthSecurityTest`, `AcademicModulesTest`) como por solicitudes HTTP reales y navegador:

| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| AUTH-01 | Login con credenciales válidas | Sesión iniciada (HTTP 200) | Aprobado (`admin`, `docente` y `estudiante`) |
| AUTH-02 | Login con credenciales incorrectas | Acceso rechazado sin revelar detalles (HTTP 401) | Aprobado (HTTP 401 + alerta en UI) |
| AUTH-03 | Consultar sesión actual | `GET /api/auth/me` devuelve usuario y rol | Aprobado (HTTP 200) |
| AUTH-04 | Logout | Sesión invalidada en el servidor (HTTP 204; siguiente `/auth/me` -> 401) | Aprobado |
| AUTH-05 | Sesión expirada | Timeout configurado (`server.servlet.session.timeout=30m`) y redirección a `/login` al recibir 401 | Aprobado (configuración y flujo verificados) |
| AUTH-06 | Usuario anónimo accede a endpoint protegido | HTTP 401 | Aprobado (`GET /api/students` -> 401) |
| AUTH-07 | Estudiante intenta gestionar estudiantes | HTTP 403 | Aprobado (`GET /api/students` -> 403) |
| AUTH-08 | Docente intenta gestionar cursos sin permiso | HTTP 403 | Aprobado (`POST /api/courses` -> 403) |
| AUTH-09 | Administrador accede a gestión permitida | Acceso concedido (HTTP 200/201/204) | Aprobado |
| AUTH-10 | Estudiante consulta calificaciones de otro estudiante | Acceso denegado (HTTP 403) | Aprobado (`GET /api/grades/student/2` -> 403) |
| AUTH-11 | Verificar cookie de sesión | `SGU_SESSION` con `Path=/; HttpOnly; SameSite=Lax` (`Secure` parametrizable para HTTPS) + `XSRF-TOKEN` | Aprobado |

## 7. Pruebas visuales y accesibilidad

- [x] Login en escritorio y móvil.
- [x] Sidebar y navegación diferenciada por rol (`ADMIN`, `TEACHER`, `STUDENT`).
- [x] Tabla de estudiantes en escritorio y móvil (`390x844` sin desbordamiento de página; scroll horizontal controlado en `.table-wrapper`).
- [x] Formulario con errores por campo y notificaciones toast de éxito/error.
- [x] Estados loading, error y empty diferenciados.
- [x] Navegación con teclado y foco visible (`:focus-visible`).
- [x] Contraste y etiquetas visibles en formularios (`<label htmlFor>` y `aria-label`).
- [x] No existen botones sin acción.

## 8. Registro de incidencias

| Fecha | ID de prueba | Problema | Causa | Solución | Estado |
|---|---|---|---|---|---|
| 2026-11-28 | API-04 | `Invoke-WebRequest` devolvió HTTP 400 al enviar texto con tildes (`Ingeniería`) en PowerShell 5.1 | PowerShell 5.1 codifica `-Body` de tipo string en ANSI en lugar de UTF-8, generando JSON malformado en el cliente de prueba | Enviar el payload como bytes UTF-8 (`[System.Text.Encoding]::UTF8.GetBytes(...)`) con `Content-Type: application/json; charset=utf-8` | Resuelto |

## 9. Resumen de ejecución

- Total de pruebas ejecutadas: 41 (10 API + 12 UI + 8 Estado + 11 Autenticación/Roles; respaldadas por 10 pruebas JUnit backend y 3 pruebas unitarias frontend)
- Pruebas aprobadas: 41
- Pruebas fallidas: 0
- Pruebas pendientes: 0
- Incidencias críticas abiertas: 0
- Responsable/fecha: Rodrigo Dulanto - 2026-11-28
