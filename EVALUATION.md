# EVALUATION.md — Preguntas de evaluación

Este documento responde las preguntas incluidas en las tres actividades prácticas. Las respuestas son material de estudio y deben contrastarse con la implementación real del proyecto.

---

## Actividad 1: Integración de frontend y backend

### 1. ¿Qué función cumple `fetch()` en la integración frontend-backend?

`fetch()` es una función del navegador que permite realizar solicitudes HTTP desde el frontend hacia un servidor. En este proyecto, React la utiliza para enviar solicitudes a la API REST de Spring Boot y recibir respuestas, normalmente en formato JSON. Así se pueden listar, registrar, modificar y eliminar estudiantes.

### 2. ¿Cuál es la diferencia entre una solicitud GET y una POST?

- **GET:** solicita información al servidor. Por ejemplo, obtener la lista de estudiantes.
- **POST:** envía información al servidor para crear un recurso. Por ejemplo, registrar un nuevo estudiante.

GET se utiliza principalmente para consultar; POST para enviar datos y crear recursos.

### 3. ¿Qué función cumple `JSON.stringify()`?

Convierte un objeto o valor de JavaScript en una cadena de texto con formato JSON. Se utiliza, por ejemplo, para enviar los datos de un formulario en el cuerpo de una solicitud POST o PUT:

```js
fetch("/api/students", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(student)
});
```

### 4. ¿Por qué React no debe conectarse directamente a la base de datos?

Porque el navegador no es un entorno seguro para guardar credenciales de base de datos y no debe tener acceso directo a ella. El backend controla la autenticación, autorización, validación y reglas de negocio. React se comunica con Spring Boot mediante una API REST, y Spring Boot accede a PostgreSQL.

### 5. ¿Qué es CORS y por qué es necesario configurarlo?

CORS (Cross-Origin Resource Sharing) es un mecanismo de seguridad del navegador que controla cuándo una página puede realizar solicitudes a un servidor de otro origen. Si React y Spring Boot se ejecutan en distintos puertos u orígenes, el backend debe permitir explícitamente el origen del frontend y los métodos y headers necesarios.

### 6. ¿Qué ventajas ofrece centralizar las llamadas a las API en una carpeta `services`?

- Evita repetir código de solicitudes HTTP.
- Mantiene los componentes enfocados en la interfaz.
- Facilita cambiar la URL base o headers en un solo lugar.
- Permite normalizar errores y respuestas.
- Facilita las pruebas y el mantenimiento.
- Mejora la organización de la aplicación.

---

## Actividad 2: Manejo de estado en React

### 1. ¿Qué es el estado en una aplicación frontend y cuál es su importancia?

El estado es la información que una aplicación mantiene y que puede cambiar mientras el usuario interactúa. Es importante porque permite que la interfaz se actualice cuando se agrega, edita o elimina un estudiante, cuando se escribe en un formulario o cuando llega una respuesta del servidor.

### 2. ¿Qué diferencias existen entre props y state en React?

- **Props:** datos que un componente recibe desde su componente padre. El componente hijo no debe modificarlas.
- **State:** datos internos que un componente administra y que pueden cambiar durante su funcionamiento.

Las props permiten comunicar componentes; el state permite controlar información dinámica.

### 3. ¿Para qué se utiliza el Hook `useState`?

`useState` permite crear y actualizar estado dentro de un componente funcional. Por ejemplo, almacenar los datos de un formulario, el texto de búsqueda o la lista de estudiantes que se muestra en pantalla.

### 4. ¿Qué significa elevar el estado (Lifting State Up)?

Significa mover un estado compartido desde componentes hijos hacia su ancestro común más cercano. Así, varios componentes pueden recibir la misma información mediante props y mantenerse sincronizados.

### 5. ¿Cuál es la diferencia entre Context API y Redux Toolkit?

- **Context API:** herramienta integrada en React para compartir datos entre componentes sin pasar props por muchos niveles. Puede ser suficiente para información global relativamente sencilla, como el usuario autenticado.
- **Redux Toolkit:** conjunto recomendado para organizar Redux, administrar estado global más complejo, definir reducers y manejar actualizaciones de forma estructurada.

No es necesario utilizar Redux Toolkit en todos los proyectos; depende de la complejidad del estado compartido.

### 6. ¿En qué situaciones resulta conveniente utilizar `useReducer`?

Cuando el estado tiene varias propiedades o muchas acciones relacionadas. Por ejemplo, administrar operaciones de agregar, actualizar y eliminar estudiantes mediante acciones identificables y una función reducer centralizada.

### 7. ¿Qué diferencia existe entre el estado de cliente y el estado de servidor?

- **Estado de cliente:** información temporal de la interfaz, como el texto de búsqueda, el modal abierto o los valores que se están escribiendo en un formulario.
- **Estado de servidor:** información que administra y persiste el backend, como los estudiantes guardados en PostgreSQL.

El frontend puede mantener una representación de los datos del servidor, pero la base de datos y la API son la fuente persistente de verdad.

---

## Actividad 3: Autenticación y manejo de sesiones

### 1. ¿Por qué HTTP es considerado un protocolo sin estado?

Porque cada solicitud HTTP es independiente y el protocolo, por sí mismo, no recuerda las solicitudes anteriores del usuario. Para mantener una sesión, la aplicación utiliza mecanismos adicionales, como cookies e identificadores de sesión.

### 2. ¿Qué diferencia existe entre una cookie y una sesión administrada por el servidor?

- **Cookie:** pequeño dato que el navegador almacena y envía al servidor según sus atributos y dominio.
- **Sesión del servidor:** información que el servidor mantiene asociada a un identificador de sesión.

En una autenticación basada en sesión, el navegador puede guardar una cookie con el identificador, mientras el servidor conserva los datos de la sesión.

### 3. ¿Cuáles son las diferencias entre `localStorage` y `sessionStorage`?

- **localStorage:** mantiene datos en el navegador incluso después de cerrar y volver a abrirlo, hasta que se eliminen.
- **sessionStorage:** mantiene datos asociados a la sesión de una pestaña y normalmente se elimina al cerrar esa pestaña.

Ambos son almacenamiento accesible desde JavaScript; por ello no deben utilizarse para guardar contraseñas ni secretos sensibles.

### 4. ¿Qué es JWT y cuál es su utilidad en una API REST?

JWT (JSON Web Token) es un formato compacto para representar información o claims que pueden verificarse mediante una firma. Puede utilizarse para transmitir información de autenticación y autorización entre cliente y servidor. No es lo mismo que una sesión tradicional administrada por el servidor; la actividad propuesta utiliza sesiones mediante cookies seguras.

### 5. ¿Cuál es la diferencia entre OAuth 2.0 y OpenID Connect?

- **OAuth 2.0:** protocolo de autorización que permite conceder acceso limitado a recursos.
- **OpenID Connect (OIDC):** capa de identidad construida sobre OAuth 2.0 que permite autenticar al usuario y obtener información sobre su identidad.

OAuth 2.0 trata principalmente sobre autorización; OIDC añade autenticación.

### 6. ¿Qué es un ataque de secuestro de sesión (Session Hijacking)?

Es un ataque en el que una persona malintencionada obtiene o utiliza el identificador de sesión de otro usuario para hacerse pasar por él. Se reduce el riesgo usando HTTPS, cookies `HttpOnly` y `Secure`, expiración de sesiones, protección contra XSS y CSRF, y cierre de sesión que invalide la sesión en el servidor.

### 7. ¿Por qué es importante invalidar una sesión cuando el usuario cierra sesión?

Porque así el identificador de sesión deja de ser válido en el servidor. Si solo se cambia la pantalla o se borra un dato del navegador, una sesión que siga activa podría continuar siendo utilizada por quien conserve su identificador.

---

## Evidencia aplicada en la implementación

- **Actividad 1 (Integración frontend-backend):** `frontend/src/services/api.js`, `frontend/src/services/studentService.js`, `backend/src/main/java/com/sgu/backend/controller/StudentController.java`, `StudentService.java`, `StudentRepository.java`, `GlobalExceptionHandler.java`, colección `docs/sgu-postman-collection.json` y verificación SQL en `TESTING.md`.
- **Actividad 2 (Manejo de estado en React):** `frontend/src/reducers/studentReducer.js`, `frontend/src/reducers/studentReducer.test.js`, `frontend/src/hooks/useStudents.js`, `frontend/src/pages/Students/StudentsPage.jsx` (Lifting State Up + props hacia `StudentForm`, `StudentList`, `StudentSearch` y `StudentCounter`).
- **Actividad 3 (Autenticación, sesiones y roles):** `backend/src/main/java/com/sgu/backend/security/SecurityConfig.java`, `CsrfCookieFilter.java`, `AuthController.java`, `AuthSecurityTest.java`, `AcademicModulesTest.java`, `frontend/src/context/AuthContext.jsx` y `frontend/src/routes/ProtectedRoute.jsx`.
