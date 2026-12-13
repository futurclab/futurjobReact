# Futurclab Admin

Panel de administración web desarrollado con **React** para gestionar la información de Futurclab. La aplicación se comunica con una API REST desarrollada con Spring Boot y permite administrar diferentes entidades desde una interfaz sencilla e intuitiva.

## Tecnologías utilizadas

- **React 19:** desarrollo de la interfaz de usuario.
- **Vite:** herramienta de desarrollo y compilación.
- **React Router:** navegación entre páginas.
- **TanStack React Query:** gestión de consultas y peticiones a la API.
- **Axios:** comunicación HTTP con el backend.
- **React Hook Form:** gestión y validación de formularios.
- **JavaScript:** lenguaje principal del proyecto.
- **CSS:** estilos y diseño de la aplicación.

## Funcionalidades

- Inicio de sesión y registro de usuarios.
- Autenticación mediante tokens JWT.
- Almacenamiento de tokens en `localStorage`.
- Protección de las páginas que requieren autenticación.
- Cierre de sesión.
- Panel principal con un resumen de los registros.
- Navegación entre las diferentes entidades.
- Listado de registros con paginación.
- Consulta de los detalles de cada registro.
- Creación de nuevos registros.
- Edición de registros.
- Eliminación de registros.
- Formularios con validaciones.
- Gestión y visualización de errores de la API.
- Renovación automática del token de acceso cuando corresponde.

## Entidades gestionadas

El panel tiene configuradas las siguientes entidades:

- Usuarios.
- Roles.
- Perfiles de estudiantes.
- Perfiles de empresas.
- Perfiles de administradores.
- Centros.
- Sucursales.
- Ciclos formativos.
- Habilidades.
- Ofertas.
- Solicitudes.

La configuración de estas entidades se encuentra en `src/config/entities.js`.

## Estructura del proyecto

```text
src/
├── components/
│   ├── common/
│   ├── entities/
│   └── layout/
├── config/
│   └── entities.js
├── context/
│   ├── AuthContext.jsx
│   └── authContextValue.jsx
├── hooks/
│   ├── useAuth.jsx
│   └── usePagination.js
├── pages/
│   ├── auth/
│   ├── Dashboard.jsx
│   ├── EntityDetail.jsx
│   ├── EntityList.jsx
│   └── NotFound.jsx
├── routes/
│   ├── AppRoutes.jsx
│   └── ProtectedRoute.jsx
├── services/
│   ├── apiClient.js
│   ├── authService.js
│   └── entityService.js
├── styles/
│   └── panel.css
├── utils/
│   ├── constants.js
│   ├── formValues.js
│   ├── getErrorMessage.js
│   └── tokenStorage.js
├── App.jsx
├── index.css
└── main.jsx
```

## Requisitos previos

Para ejecutar el proyecto necesitas:

- Node.js y npm.
- El proyecto backend de Spring Boot.
- El backend iniciado y disponible en el puerto `8080`.

## Instalación

1. Clonar el repositorio:

```bash
git clone URL_DEL_REPOSITORIO
```

2. Entrar en la carpeta del proyecto:

```bash
cd Futurclab-Frontend
```

3. Instalar las dependencias:

```bash
npm install
```

4. Comprobar el archivo `.env` de la raíz del proyecto. Debe contener:

```env
VITE_API_URL=/api/v1
```

## Ejecución

Primero, inicia el backend de Spring Boot en el puerto `8080`.

Después, ejecuta el frontend:

```bash
npm run dev
```

Vite mostrará la dirección local donde se puede abrir la aplicación. Normalmente será:

```text
http://localhost:5173
```

Durante el desarrollo, Vite utiliza un proxy para enviar las peticiones que empiezan por `/api` al backend:

```text
http://localhost:8080
```

## Otros comandos

Comprobar errores de código:

```bash
npm run lint
```

Generar la versión de producción:

```bash
npm run build
```

Previsualizar la versión compilada:

```bash
npm run preview
```

## Autenticación

Para acceder a las secciones privadas es necesario iniciar sesión.

Los usuarios que se registran inicialmente necesitan que un administrador les asigne los permisos correspondientes para poder acceder al panel de administración.

## Autor

Proyecto desarrollado como parte de un trabajo académico sobre el desarrollo de aplicaciones web con React y Spring Boot.