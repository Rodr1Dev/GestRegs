# Respuestas de evaluación del taller

## Actividad 1 · Integración de frontend y backend

### 1. ¿Qué función cumple `fetch()` en la integración frontend-backend?

Permite que el navegador haga solicitudes HTTP a la API de Spring Boot y lea sus respuestas. En GestRegs, `src/services/api.js` lo usa para enviar datos, incluir la cookie de sesión y transformar la respuesta JSON en datos para React. El servicio revisa `response.ok` porque un estado HTTP como 404 también entrega una respuesta resuelta. [Uso de Fetch en MDN](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

### 2. ¿Cuál es la diferencia entre una solicitud GET y una POST?

GET solicita una representación de un recurso y tiene semántica de lectura. Por ejemplo, `GET /api/students` devuelve la lista de estudiantes. POST le pide al servidor que procese datos enviados en el cuerpo. En `POST /api/students` ese procesamiento crea un estudiante y devuelve HTTP 201. [Semántica de los métodos HTTP](https://www.rfc-editor.org/rfc/rfc9110.html#name-methods)

### 3. ¿Qué función cumple `JSON.stringify()`?

Convierte un valor de JavaScript serializable en una cadena JSON. GestRegs la usa para enviar el objeto del formulario en el cuerpo de POST y PUT, con la cabecera `Content-Type: application/json`. Spring Boot convierte ese JSON en el DTO de entrada y valida sus campos.

### 4. ¿Por qué React no debe conectarse directamente a la base de datos?

El código de React se ejecuta en el navegador y cualquier credencial incluida en él quedaría expuesta. La API de Spring Boot conserva las credenciales de PostgreSQL en el servidor y aplica autenticación, permisos y validación antes de consultar o modificar datos.

### 5. ¿Qué es CORS y por qué es necesario configurarlo?

*Cross-Origin Resource Sharing* es el mecanismo mediante el cual un servidor indica qué orígenes pueden acceder a sus respuestas desde un navegador. Un origen incluye esquema, host y puerto, por lo que Vite en `localhost:5173` y Spring Boot en `localhost:8080` usan orígenes distintos. GestRegs habilita explícitamente el origen del frontend, las cabeceras requeridas y las solicitudes con credenciales. [CORS en MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

### 6. ¿Qué ventajas ofrece centralizar las llamadas a las API en una carpeta `services`?

Centralizar la URL base, las cookies, la serialización y el tratamiento de errores reduce la repetición. En GestRegs, `studentService.js` define las operaciones de estudiantes y delega el transporte a `api.js`. Los componentes consumen funciones como `createStudent` y se concentran en el formulario, la tabla y sus mensajes.

## Actividad 2 · Manejo de estado en React

### 1. ¿Qué es el estado en una aplicación frontend y cuál es su importancia?

Es la información que React conserva entre renderizados y que puede cambiar durante el uso de la aplicación. Al actualizarla, React vuelve a renderizar los componentes que la usan. Por ejemplo, cambiar el texto de búsqueda actualiza la tabla y su contador.

### 2. ¿Qué diferencias existen entre props y state en React?

Las *props* son entradas de solo lectura que un componente recibe de su padre, incluidos datos y callbacks. El *state* pertenece al componente que lo declara y se actualiza con su función de estado o con `dispatch`. En GestRegs, `StudentsPage` controla la búsqueda y pasa su valor y el callback de cambio a `StudentSearch`.

### 3. ¿Para qué se utiliza el Hook `useState`?

Declara un valor de estado y devuelve su valor actual y una función para actualizarlo. GestRegs lo usa para guardar la colección recibida de la API en `useStudents`, controlar los campos de `StudentForm` y conservar el texto de búsqueda en `StudentsPage`.

### 4. ¿Qué significa elevar el estado (*Lifting State Up*)?

Colocar el estado en el ancestro común más cercano de los componentes que deben compartirlo. `StudentsPage` obtiene la colección, calcula la lista filtrada y pasa los datos a la tabla y al contador. Ambos se actualizan a partir de la misma búsqueda. [Compartir estado entre componentes](https://react.dev/learn/sharing-state-between-components)

### 5. ¿Cuál es la diferencia entre Context API y Redux Toolkit?

Context API es una función de React que hace disponible un valor a los componentes descendientes. GestRegs la usa para compartir el usuario y las funciones de sesión. Redux Toolkit aporta un almacén Redux y herramientas como `configureStore` y `createSlice` para organizar actualizaciones de estado compartido. [Context en React](https://react.dev/learn/passing-data-deeply-with-context) · [Redux Toolkit](https://redux-toolkit.js.org/introduction/getting-started)

### 6. ¿En qué situaciones resulta conveniente utilizar `useReducer`?

Cuando varias interacciones producen transiciones relacionadas y conviene expresar sus reglas en una función pura. En GestRegs, `studentReducer` coordina el inicio y el fin de cada consulta, alta, edición o eliminación. La operación en curso bloquea acciones incompatibles y un error de listado habilita el reintento. La colección se actualiza cuando la API confirma la operación.

### 7. ¿Qué diferencia existe entre el estado de cliente y el estado de servidor?

El estado de cliente incluye el filtro, los campos aún sin guardar y el diálogo abierto. Los estudiantes, cursos y calificaciones pertenecen al estado de servidor y se conservan en PostgreSQL. React conserva en memoria una copia de los registros recibidos y la sincroniza con las respuestas de la API.

## Actividad 3 · Autenticación y sesiones

### 1. ¿Por qué HTTP es considerado un protocolo sin estado?

Cada solicitud se interpreta por sí misma. Para asociar varias solicitudes con el mismo usuario, GestRegs utiliza una cookie con un identificador que Spring Security vincula a una sesión. [Semántica de HTTP](https://www.rfc-editor.org/rfc/rfc9110.html#section-3.3)

### 2. ¿Qué diferencia existe entre una cookie y una sesión administrada por el servidor?

Una cookie es un dato que el navegador conserva y adjunta a las solicitudes permitidas por sus atributos. La sesión guarda en el servidor el estado asociado al identificador. En GestRegs, `SGU_SESSION` transporta ese identificador y el servidor guarda la identidad y el rol. [Gestión de sesiones en Spring Security](https://docs.spring.io/spring-security/reference/6.5/servlet/authentication/session-management.html)

### 3. ¿Cuáles son las diferencias entre `localStorage` y `sessionStorage`?

`localStorage` guarda datos por origen y normalmente los conserva al cerrar el navegador. `sessionStorage` separa los datos por origen y pestaña y los elimina cuando termina esa sesión de página. Ambos son accesibles desde JavaScript. GestRegs mantiene el usuario en memoria y la cookie de sesión usa `HttpOnly`. [Web Storage en MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)

### 4. ¿Qué es JWT y cuál es su utilidad en una API REST?

Un JSON Web Token es un formato compacto que transporta declaraciones como identidad, audiencia y expiración. Una API que acepta un JWT firmado verifica su firma y sus declaraciones antes de autorizar la solicitud. La implementación del taller utiliza una sesión de servidor identificada por una cookie. [Especificación JWT](https://www.rfc-editor.org/rfc/rfc7519.html)

### 5. ¿Cuál es la diferencia entre OAuth 2.0 y OpenID Connect?

OAuth 2.0 define cómo una aplicación obtiene autorización limitada para acceder a recursos. OpenID Connect añade una capa de autenticación sobre OAuth 2.0 y define el *ID Token* con información que permite verificar la identidad del usuario. [OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749.html) · [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)

### 6. ¿Qué es un ataque de secuestro de sesión (*Session Hijacking*)?

Ocurre cuando otra persona usa el identificador de una sesión activa para actuar con los permisos de su titular. GestRegs protege la cookie con `HttpOnly`, usa `Secure` en HTTPS, rota un identificador previo al autenticar y configura la expiración por inactividad.

### 7. ¿Por qué es importante invalidar una sesión cuando el usuario cierra sesión?

La invalidación elimina en el servidor la asociación entre el identificador y el usuario. Una copia de la cookie anterior pierde su validez. En GestRegs, `POST /api/auth/logout` invalida la sesión y una consulta posterior a `GET /api/auth/me` devuelve HTTP 401.

## Evidencia de la implementación

- Integración REST y persistencia. [Colección de Postman](docs/sgu-postman-collection.json) · [Resultados y consultas SQL](TESTING.md)
- Manejo de estado. [Hook de estudiantes](frontend/src/hooks/useStudents.js) · [Reducer de solicitudes](frontend/src/reducers/studentReducer.js) · [Página de estudiantes](frontend/src/pages/Students/StudentsPage.jsx)
- Autenticación y autorización. [Configuración Spring Security](backend/src/main/java/com/sgu/backend/security/SecurityConfig.java) · [Contexto de autenticación](frontend/src/context/AuthContext.jsx)
