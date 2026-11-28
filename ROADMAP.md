# ROADMAP.md — Plan de implementación

> El agente debe ejecutar las fases en orden, actualizar las casillas al completar cada tarea y no marcar una tarea como terminada sin verificarla. Realizar commits en checkpoints significativos.

## Revisión del 28 de noviembre de 2026

Las tres actividades se verificaron con GestRegs. La integración CRUD se ejercitó desde React y con la colección de Postman mediante Newman. La persistencia se confirmó por SQL en PostgreSQL 16. El módulo de estudiantes emplea `useState` para la lista y `useReducer` para sus operaciones. Se comprobaron los permisos de los tres roles, la invalidación mediante logout y la expiración real de sesión.

Las decisiones de campos, matrícula, calificación y configuración local se detallan en `GestRegs/README.md`. Los resultados de las pruebas HTTP, las pruebas de navegador y las consultas SQL están en `GestRegs/TESTING.md`. Las casillas se actualizaron con base en la implementación existente del equipo y las comprobaciones de esta revisión.

### Checkpoints de la revisión

- `51e4e19` — Correcciones de gestión de estudiantes, estado y accesibilidad.
- `af1154c` — Correcciones de sesión y configuración local.
- `08dd94d` — Colección de Postman reproducible con aserciones.
- `2fac786` — Navegación por teclado en el menú móvil.
- `docs: finalize workshop verification and evaluation` — Evidencia, capturas, respuestas y roadmap.

## Fase 0 — Preparación y decisiones

- [x] Leer `SPECS.md`, `README.md` y `CODESTYLE.md`.
- [x] Confirmar decisiones pendientes: campos de entidades, relaciones, escala de calificaciones, login y puertos.
- [x] Definir estructura raíz `frontend/` y `backend/`.
- [x] Crear `.gitignore` para Java, Node, IDEs, builds y secretos.
- [x] Crear `.env.example` sin credenciales reales.
- [x] Inicializar Git y registrar el primer commit.

**Checkpoint:** estructura base y decisiones documentadas.
**Commit:** `chore: initialize university management project`

## Fase 1 — Backend Spring Boot

- [x] Crear proyecto Spring Boot con dependencias Web, Spring Data JPA, Validation y PostgreSQL.
- [x] Configurar variables de entorno y conexión PostgreSQL.
- [x] Crear entidad `Student`.
- [x] Crear DTO de entrada para alta y actualización.
- [x] Crear DTO de salida.
- [x] Crear `StudentRepository`.
- [x] Crear `StudentService`.
- [x] Crear `StudentController`.
- [x] Implementar GET listado.
- [x] Implementar GET por ID.
- [x] Implementar POST.
- [x] Implementar PUT.
- [x] Implementar DELETE.
- [x] Añadir validaciones y manejo global de errores.
- [x] Configurar CORS para el origen local del frontend.
- [x] Probar endpoints con Postman.
- [x] Verificar cambios directamente en PostgreSQL.

**Criterio de salida:** CRUD completo probado y persistente.
**Commit:** `feat: implement student REST API`

## Fase 2 — Frontend React + Vite y sistema visual

- [x] Crear proyecto React con Vite.
- [x] Configurar estructura de carpetas.
- [x] Implementar tokens de color violeta/blanco, tipografía y espaciado.
- [x] Crear layout responsive con Sidebar y Topbar.
- [x] Crear Login visual (la integración se realiza en Fase 5).
- [x] Crear Dashboard con estructura visual; conectar métricas reales cuando exista endpoint.
- [x] Crear páginas de Estudiantes, Docentes, Cursos y Calificaciones.
- [x] Implementar estados vacíos, loading, error y success.
- [x] Verificar responsive y navegación por teclado.

**Criterio de salida:** sistema visual coherente y navegación base operativa.
**Commit:** `feat: build university SaaS frontend layout`

## Fase 3 — CRUD de estudiantes desde React

- [x] Crear servicio común `api.js`.
- [x] Crear `studentService.js` con funciones GET, GET by ID, POST, PUT y DELETE.
- [x] Implementar `StudentForm` controlado.
- [x] Implementar `StudentList`.
- [x] Implementar búsqueda dinámica por nombre.
- [x] Implementar contador de estudiantes.
- [x] Implementar edición con carga de datos actuales.
- [x] Implementar confirmación antes de eliminar.
- [x] Implementar mensajes de éxito y error.
- [x] Deshabilitar acciones durante solicitudes.
- [x] Gestionar respuestas HTTP no exitosas revisando `response.ok`.
- [x] Conectar todos los flujos con el backend.
- [x] Verificar que React refleje datos persistidos en PostgreSQL.

**Criterio de salida:** CRUD completo desde la interfaz sin datos mock como fuente de verdad.
**Commit:** `feat: integrate student management CRUD`

## Fase 4 — Manejo de estado React

- [x] Usar `useState` para datos y formularios locales.
- [x] Compartir datos mediante props.
- [x] Aplicar lifting state up donde varios componentes compartan datos.
- [x] Implementar `useReducer` para acciones de estado relacionadas (add/update/delete) y mantener sincronía con la API.
- [x] Documentar por qué se eligió `useReducer` y qué estado permanece en el servidor.
- [x] Evaluar Context API para usuario/sesión compartida.
- [x] Evitar duplicar fuentes de verdad o mantener listas locales desactualizadas.
- [x] Verificar búsqueda, contador, edición y eliminación después de cada operación.

**Criterio de salida:** estado predecible y componentes desacoplados.
**Commit:** `feat: implement structured React state management`

## Fase 5 — Autenticación, sesión y roles

- [x] Configurar Spring Security.
- [x] Crear modelo/entidad de usuario y roles.
- [x] Definir mecanismo seguro de almacenamiento de contraseñas (hash adaptativo).
- [x] Crear usuarios de prueba para los tres roles mediante mecanismo controlado.
- [x] Implementar endpoint de login.
- [x] Configurar sesión administrada por servidor y cookie segura.
- [x] Configurar CORS con credenciales de forma explícita.
- [x] Configurar protección CSRF apropiada al uso de cookies.
- [x] Implementar endpoint para consultar usuario/sesión actual.
- [x] Implementar endpoint de logout que invalide sesión.
- [x] Configurar expiración de sesión.
- [x] Implementar estado de autenticación en React.
- [x] Crear rutas protegidas por rol.
- [x] Ocultar opciones no permitidas en la navegación.
- [x] Validar los permisos en el backend, no solo en el frontend.
- [x] Probar 401, 403, logout y expiración.

**Criterio de salida:** autenticación y autorización verificadas en servidor y UI.
**Commit:** `feat: add session authentication and role authorization`

## Fase 6 — Módulos según roles

- [x] Administrador: acceso a gestión de estudiantes, docentes y cursos.
- [x] Implementar gestión de docentes si los campos y reglas han sido definidos.
- [x] Implementar gestión de cursos si las relaciones han sido definidas.
- [x] Docente: mostrar sus cursos.
- [x] Docente: permitir registrar calificaciones según reglas acordadas.
- [x] Estudiante: mostrar sus cursos y calificaciones propias.
- [x] Validar ownership y permisos en los servicios/endpoints.
- [x] Añadir estados vacíos y mensajes de feedback.

**Criterio de salida:** cada rol solo puede ejecutar acciones autorizadas.
**Commit:** `feat: implement role-based academic modules`

## Fase 7 — Pruebas integrales y correcciones

- [x] Crear colección Postman para endpoints.
- [x] Probar GET y todos los endpoints CRUD.
- [x] Probar validaciones, duplicados y recurso inexistente.
- [x] Registrar estudiante desde React.
- [x] Editar y eliminar estudiante desde React.
- [x] Confirmar persistencia en PostgreSQL.
- [x] Probar estados de carga, error y éxito.
- [x] Probar búsqueda y contador.
- [x] Probar login de administrador, docente y estudiante.
- [x] Probar acceso denegado a rutas y endpoints no autorizados.
- [x] Probar cierre y expiración de sesión.
- [x] Probar responsive en escritorio y móvil.
- [x] Registrar incidencias y soluciones en `TESTING.md`.
- [x] Resolver errores críticos y volver a ejecutar pruebas.

**Criterio de salida:** todos los criterios de aceptación de SPECS verificados.
**Commit:** `test: verify full stack workflows and permissions`

## Fase 8 — Documentación y entrega

- [x] Completar `README.md` con instalación, configuración, ejecución y capturas.
- [x] Completar `TESTING.md` con resultados reales.
- [x] Completar `EVALUATION.md` con respuestas a todas las preguntas de la actividad.
- [x] Revisar `CODESTYLE.md`.
- [x] Formatear frontend y backend.
- [x] Verificar que no existan secretos en Git.
- [x] Verificar que los comandos de instalación y ejecución funcionen desde cero.
- [x] Actualizar este roadmap con el estado final.
- [x] Crear commit final de documentación.

**Commit:** `docs: finalize project documentation and delivery`

## Reglas de ejecución para el agente

- Trabajar fase por fase y no saltar criterios de salida.
- No fingir que una prueba pasó: ejecutar y registrar el resultado.
- No inventar credenciales, capturas, resultados o métricas.
- Si falta una decisión funcional, documentarla y elegir una opción mínima solo si no bloquea; indicar claramente la decisión.
- Mantener el alcance principal: CRUD de estudiantes completamente integrado.
- Formatear antes de cada commit.
- Usar Conventional Commits con formato `type: description`.
- Actualizar las casillas al terminar cada tarea.
