# Pruebas y evidencia de GestRegs

Revisión ejecutada el **28 de noviembre de 2026**. El entorno usó Java 17.0.12, Maven 3.10.2, Spring Boot 3.4.5, Node 22.9.0, Vite 6.4.6 y PostgreSQL 16.16 en Docker. Para aislar la base de demostración se usaron los puertos 55433 (PostgreSQL), 18080 (API), 15173 (Vite) y 18443 (verificación local de HTTPS).

## Compilación y pruebas automatizadas

| Comando o ejecución | Resultado observado |
|---|---|
| `./mvnw.cmd spotless:apply spotless:check verify` | Spotless pasó, se generó el JAR y pasaron 10 pruebas JUnit con H2 y MockMvc. |
| `npm ci`, `npm run format`, `npm run format:check`, `npm run lint`, `npm test` y `npm run build` | Instalación, formato, lint y compilación correctos. Pasaron las 3 pruebas del reducer. |
| `docker compose up -d --wait` y `./mvnw.cmd spring-boot:run` con configuración aislada | PostgreSQL quedó saludable y Flyway aplicó las tres migraciones a una base vacía. Vite arrancó con `npm run dev`. |
| Colección de Postman ejecutada con Newman 6.2.3 | 35 solicitudes, 54 aserciones aprobadas y 0 fallos. El caso manual de notas se probó desde React. |
| Edge 158 automatizado con Playwright | CRUD de estudiantes, estados de la interfaz, navegación por rol, registro y lectura de notas, cierre y expiración de sesión. |

Para repetir las pruebas HTTP, importa la [colección de Postman](docs/sgu-postman-collection.json) en Postman o usa Newman. El [README](README.md) indica la configuración de credenciales de demostración.

## Actividad 1 · Integración y persistencia

| Caso | Resultado observado en Newman |
|---|---|
| API-01 / API-02 | GET de la lista devolvió 200 y un arreglo JSON. GET por ID devolvió 200 con el código creado por la misma ejecución. |
| API-04 / API-05 / API-06 | La creación devolvió 201 y un ID. El formulario inválido devolvió 400 con errores de campo. El duplicado devolvió 409. |
| API-07 | PUT devolvió 200 con la carrera actualizada. |
| API-09 | DELETE devolvió 204. Una consulta posterior del mismo registro devolvió 404. |
| API-03 / API-08 / API-10 | GET, PUT y DELETE de un ID inexistente devolvieron 404. |

En Edge, el administrador creó, editó y eliminó el estudiante de prueba `STU-UI-3086419` desde la interfaz. Después de cada acción se consultó PostgreSQL directamente con `psql`.

```sql
SELECT version, success FROM flyway_schema_history ORDER BY installed_rank;
-- 1 → true, 2 → true, 3 → true

SELECT first_name, career FROM students WHERE student_code = 'STU-UI-3086419';
-- Tras el alta: Andrés | Ingeniería de Sistemas
-- Tras cancelar una edición: Andrés | Ingeniería de Sistemas
-- Tras guardar la edición: Andrés | Ciencia de Datos

SELECT count(*) FROM students WHERE student_code = 'STU-UI-3086419';
-- Tras confirmar el borrado: 0
```

## Actividad 2 · Estado en React

| Acción en el navegador | Resultado observado |
|---|---|
| Listar y buscar por nombre | Se mostraron 3 registros iniciales. «Lucía» filtró a 1 de 3, una búsqueda sin resultados mostró el estado vacío y limpiar restauró los 3 registros. |
| Enviar formulario vacío | Cinco campos mostraron errores. El correo quedó asociado a su mensaje mediante `aria-describedby`. |
| Alta con respuesta demorada | El botón de envío quedó deshabilitado durante la solicitud y el contador pasó de 3 a 4 al recibir la respuesta real. |
| Editar y cancelar | La apertura solicitó el registro por ID. Cancelar conservó los datos en PostgreSQL. Guardar actualizó la fila y la carrera almacenada. |
| Confirmar y cancelar borrado | El diálogo abrió con foco en «Cancelar». Escape lo cerró y conservó el registro. Tras confirmar el borrado, el contador volvió a 3. |
| Listado demorado, error de red y reintento | Playwright retrasó y abortó la solicitud para reproducir carga y error. «Reintentar» volvió a cargar la lista real. |
| Listado sin registros | Una respuesta simulada `[]` mostró «No hay estudiantes registrados». |

Las tres pruebas unitarias cubrieron el inicio y fin de cada operación del reducer, el reintento tras error del listado y la conservación del estado para acciones desconocidas. La ejecución en navegador verificó que formulario, tabla, buscador y contador se mantuvieran sincronizados.

## Actividad 3 · Sesiones y roles

| Caso | Resultado observado |
|---|---|
| Inicio de sesión y consulta de sesión | Newman obtuvo HTTP 200 con los roles ADMIN, TEACHER y STUDENT. Las credenciales incorrectas devolvieron 401 y Edge mostró feedback. El perfil comprobó la sesión contra el servidor. |
| Cierre de sesión | POST devolvió 204 y `GET /api/auth/me` devolvió 401. En Edge, un fallo de red simulado mostró el error sin representar el cierre como exitoso. El reintento invalidó la sesión. MockMvc también verificó 403 sin CSRF y la rotación del identificador previo al autenticar. |
| Expiración por inactividad | Con `SESSION_TIMEOUT_MINUTES=1`, el perfil mostró «1 minuto». Tras 65 segundos sin solicitar datos, el servidor devolvió 401 y React redirigió a `/login` con el aviso de expiración. El backend HTTPS con la configuración predeterminada informó 30 minutos. |
| Sesión y CORS | HTTP local emitió `SGU_SESSION` con `Path=/`, `HttpOnly` y `SameSite=Lax`, junto con `XSRF-TOKEN`. HTTPS local con `COOKIE_SECURE=true` añadió `Secure`. El preflight autorizó el origen de Vite con credenciales y rechazó un origen distinto con 403. |
| Administrador | Newman obtuvo 200 en estudiantes, docentes, cursos y dashboard. MockMvc verificó el CRUD de docentes y cursos, la matrícula y su retiro. |
| Docente | Edge mostró los cursos asignados y bloqueó la ruta de estudiantes. Registró 18.25 en «Base de Datos II» con HTTP 201. La consulta SQL devolvió 18.25. Newman verificó 403 al intentar crear un curso. MockMvc verificó 403 al consultar matriculados de un curso ajeno. |
| Estudiante | Edge mostró cursos matriculados y calificaciones propias, incluida la nota registrada por el docente. La ruta de docentes mostró «Acceso restringido». Newman verificó 403 al consultar gestión de estudiantes y las notas de otro estudiante. |

## Interfaz y accesibilidad

- Escritorio de 1440 × 900, tablet de 768 × 1024 y móvil de 390 × 844 verificados en Edge. En móvil, el desplazamiento horizontal quedó dentro del contenedor de la tabla.
- Se verificaron foco visible, apertura del menú móvil con Enter, retorno del foco con Escape, desplazamiento horizontal de la tabla con flechas y cancelación del diálogo con Escape. Se revisó el contraste de texto en fondos claros y de las etiquetas de estado intervenidas. Los pares ajustados alcanzan al menos 5.7:1.
- Las capturas se tomaron sobre registros de demostración. [Inicio de sesión](docs/screenshots/login.png) · [Inicio de sesión móvil](docs/screenshots/login-mobile.png) · [Estudiantes en escritorio](docs/screenshots/students-desktop.png) · [Estudiantes en móvil](docs/screenshots/students-mobile.png)

## Incidencias y correcciones

| Hallazgo | Corrección y verificación |
|---|---|
| La colección cerraba la sesión de administrador antes de ejecutar el CRUD. | Se reordenó según el flujo de autenticación, se añadieron aserciones y se ejecutó completa en Newman. |
| La lista de estudiantes se guardaba exclusivamente en el reducer y el formulario de edición reutilizaba la fila visible. | Se incorporó `useState` para la lista, se mantuvo `useReducer` para las operaciones y se carga el registro vigente al editar. |
| Una sesión expirada dejaba una vista autenticada y el perfil mostraba un plazo fijo. | Los módulos protegidos atienden HTTP 401. El perfil lee el plazo real de la sesión. Se verificó la expiración con un plazo de un minuto. |
| Un error al cerrar sesión se trataba visualmente como cierre exitoso. | Se muestra feedback y se permite reintentar mientras el servidor conserva la sesión. Se verificó en Edge. |
| Algunas etiquetas de estado tenían contraste bajo sobre fondos teñidos y el diálogo de borrado carecía de foco inicial. | Se ajustaron los colores de texto y se usó un diálogo nativo que recibe el foco y responde a Escape. |
| Windows bloqueó el JAR durante el reempaquetado al quedar una instancia de pruebas en ejecución. | Se cerró esa instancia, se repitió `verify` y se validó el arranque con Maven Wrapper. |
