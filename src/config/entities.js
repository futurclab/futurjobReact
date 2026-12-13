/**
 * Configuración de las entidades que gestiona el panel de administración.
 *
 * Cada clave coincide con la ruta de la web (/centers) y con el endpoint de la API
 * (/api/v1/centers). Los componentes genéricos (listado, tarjetas, formularios, cabecera...) leen
 * esta configuración, de modo que para añadir una entidad nueva basta con añadir aquí un objeto
 * (siempre que la API tenga su controlador).
 *
 * Propiedades de cada entidad:
 * - path / label / singular: segmento de URL y endpoint, y nombre en plural y singular.
 * - group: grupo del menú de la cabecera.
 * - idField / titleField (o getTitle): campo que identifica al registro y campo (o función) que
 *   se usa como nombre en las tarjetas.
 * - fields: campos del formulario de creación (y de edición si no hay `editFields`).
 * - editFields, toFormValues, lookups: solo si editar usa un formato distinto de crear (usuarios).
 * - summaryFields: campos que se resumen en la tarjeta del listado (por defecto, `fields`).
 * - labels: etiquetas de atributos que no son campos de formulario (para la tarjeta de detalle).
 *
 * Propiedades de cada campo:
 * - name (campo del JSON), label, type (text, email, password, number, date, checkbox,
 *   textarea, select, multiselect), rules (validación de React Hook Form), defaultValue,
 *   options (fijas) u optionsFrom (cargadas de la API), omitIfEmpty.
 */

/** Fecha de hoy en formato yyyy-MM-dd, para los campos de fecha que se rellenan solos. */
const today = () => new Date().toISOString().slice(0, 10);

/** Regla de campo obligatorio. */
const required = (message) => ({ required: message });

/**
 * Crea la regla de validación de un texto obligatorio con longitud máxima.
 * @param {string} label Nombre del campo, para el mensaje.
 * @param {number} max Longitud máxima permitida.
 * @returns {object} Reglas de React Hook Form.
 */
const textRules = (label, max) => ({
  required: `${label} es obligatorio`,
  maxLength: { value: max, message: `Máximo ${max} caracteres` },
});

/**
 * Crea la definición de un desplegable cuyas opciones se cargan de otro endpoint.
 * @param {string} name Campo del JSON (por ejemplo "branchId").
 * @param {string} label Etiqueta visible.
 * @param {string} path Endpoint de donde salen las opciones.
 * @param {string} valueField Campo que se envía (el id).
 * @param {string|Function} label2 Campo o función que da el texto de cada opción.
 * @returns {object} Campo de tipo select.
 */
const relation = (name, label, path, valueField, label2, type = "select") => ({
  name,
  label,
  type,
  rules: type === "select" ? required(`Selecciona ${label.toLowerCase()}`) : undefined,
  optionsFrom: {
    path,
    valueField,
    ...(typeof label2 === "function" ? { getLabel: label2 } : { labelField: label2 }),
  },
});

export const ENTITIES = {
  users: {
    path: "users",
    label: "Usuarios",
    singular: "Usuario",
    group: "Cuentas",
    idField: "userId",
    titleField: "username",
    // Crear usuario: UserCreateDto
    fields: [
      { name: "username", label: "Usuario", type: "text", rules: textRules("El usuario", 45) },
      {
        name: "email",
        label: "Email",
        type: "email",
        rules: {
          ...textRules("El email", 150),
          pattern: { value: /^\S+@\S+\.\S+$/, message: "Introduce un email válido" },
        },
      },
      {
        name: "password",
        label: "Contraseña",
        type: "password",
        rules: {
          required: "La contraseña es obligatoria",
          minLength: { value: 8, message: "Mínimo 8 caracteres" },
          maxLength: { value: 100, message: "Máximo 100 caracteres" },
        },
      },
      relation("rolId", "Rol", "roles", "rolId", "rolName"),
    ],
    // Editar usuario: UserUpdateDto (la contraseña es opcional)
    editFields: [
      { name: "username", label: "Usuario", type: "text", rules: textRules("El usuario", 45) },
      {
        name: "email",
        label: "Email",
        type: "email",
        rules: {
          ...textRules("El email", 150),
          pattern: { value: /^\S+@\S+\.\S+$/, message: "Introduce un email válido" },
        },
      },
      {
        name: "password",
        label: "Nueva contraseña (déjala vacía para no cambiarla)",
        type: "password",
        omitIfEmpty: true,
        rules: { minLength: { value: 8, message: "Mínimo 8 caracteres" } },
      },
      relation("rolId", "Rol", "roles", "rolId", "rolName"),
      { name: "isLocked", label: "Cuenta bloqueada", type: "checkbox" },
      { name: "isEnabled", label: "Cuenta activa", type: "checkbox" },
      {
        name: "accountExpirationDate",
        label: "Caducidad de la cuenta",
        type: "date",
        rules: required("La fecha es obligatoria"),
      },
      {
        name: "credentialsExpirationDate",
        label: "Caducidad de la contraseña",
        type: "date",
        rules: required("La fecha es obligatoria"),
      },
    ],
    // La API devuelve el nombre del rol (userRolName), no su id: se busca en la lista de roles.
    lookups: [{ key: "roles", path: "roles" }],
    toFormValues: (user, { roles }) => ({
      username: user.username,
      email: user.email,
      password: "",
      rolId: String(roles.find((rol) => rol.rolName === user.userRolName)?.rolId ?? ""),
      isLocked: Boolean(user.isLocked),
      isEnabled: Boolean(user.isEnabled),
      accountExpirationDate: user.accountExpirationDate ?? "",
      credentialsExpirationDate: user.credentialsExpirationDate ?? "",
    }),
    summaryFields: [
      { name: "email", label: "Email" },
      { name: "userRolName", label: "Rol" },
      { name: "isEnabled", label: "Activo" },
      { name: "isLocked", label: "Bloqueado" },
    ],
    labels: {
      userId: "Id",
      username: "Usuario",
      email: "Email",
      createDate: "Fecha de alta",
      accountExpirationDate: "Caducidad de la cuenta",
      isLocked: "Cuenta bloqueada",
      credentialsExpirationDate: "Caducidad de la contraseña",
      isEnabled: "Cuenta activa",
      userRolName: "Rol",
    },
  },

  roles: {
    path: "roles",
    label: "Roles",
    singular: "Rol",
    group: "Cuentas",
    idField: "rolId",
    titleField: "rolName",
    fields: [{ name: "rolName", label: "Nombre del rol", type: "text", rules: textRules("El nombre", 45) }],
  },

  "student-profiles": {
    path: "student-profiles",
    label: "Estudiantes",
    singular: "Perfil de estudiante",
    group: "Perfiles",
    idField: "studentProfileId",
    titleField: "name",
    getTitle: (item) => `${item.name} ${item.surname}`,
    fields: [
      { name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 255) },
      { name: "surname", label: "Apellidos", type: "text", rules: textRules("Los apellidos", 255) },
      { name: "cvFile", label: "Archivo del CV", type: "text", rules: textRules("El CV", 200) },
      { name: "city", label: "Ciudad", type: "text", rules: textRules("La ciudad", 255) },
      { name: "availability", label: "Disponibilidad horaria", type: "text", rules: textRules("La disponibilidad", 100) },
      { name: "presentation", label: "Presentación", type: "textarea", rules: required("La presentación es obligatoria") },
      relation("userId", "Usuario", "users", "userId", "username"),
      relation("cycleId", "Ciclo", "cycles", "cycleId", "name"),
      relation("centerId", "Centro", "centers", "centerId", "name"),
      relation("skillIds", "Habilidades", "skills", "skillId", "name", "multiselect"),
    ],
    summaryFields: [
      { name: "city", label: "Ciudad" },
      { name: "availability", label: "Disponibilidad" },
      { name: "skillIds", label: "Habilidades (ids)" },
    ],
  },

  "company-profiles": {
    path: "company-profiles",
    label: "Empresas",
    singular: "Perfil de empresa",
    group: "Perfiles",
    idField: "companyProfileId",
    titleField: "name",
    fields: [
      { name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 255) },
      { name: "sector", label: "Sector", type: "text", rules: textRules("El sector", 255) },
      { name: "website", label: "Sitio web", type: "text", rules: textRules("El sitio web", 255) },
      { name: "city", label: "Ciudad", type: "text", rules: textRules("La ciudad", 255) },
      { name: "description", label: "Descripción", type: "textarea", rules: required("La descripción es obligatoria") },
      { name: "cif", label: "CIF", type: "text", rules: textRules("El CIF", 15) },
      { name: "phone", label: "Teléfono", type: "text", rules: textRules("El teléfono", 45) },
      { name: "address", label: "Dirección", type: "text", rules: textRules("La dirección", 255) },
      relation("userId", "Usuario", "users", "userId", "username"),
    ],
    summaryFields: [
      { name: "sector", label: "Sector" },
      { name: "city", label: "Ciudad" },
      { name: "cif", label: "CIF" },
    ],
  },

  "admin-profiles": {
    path: "admin-profiles",
    label: "Administradores",
    singular: "Perfil de administrador",
    group: "Perfiles",
    idField: "adminProfileId",
    titleField: "name",
    getTitle: (item) => `${item.name} ${item.surname}`,
    fields: [
      { name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 255) },
      { name: "surname", label: "Apellidos", type: "text", rules: textRules("Los apellidos", 255) },
      relation("userId", "Usuario", "users", "userId", "username"),
    ],
    summaryFields: [{ name: "userId", label: "Id de usuario" }],
  },

  centers: {
    path: "centers",
    label: "Centros",
    singular: "Centro",
    group: "Formación",
    idField: "centerId",
    titleField: "name",
    fields: [
      { name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 100) },
      { name: "city", label: "Ciudad", type: "text", rules: textRules("La ciudad", 100) },
      {
        name: "contactEmail",
        label: "Email de contacto",
        type: "email",
        rules: {
          ...textRules("El email", 150),
          pattern: { value: /^\S+@\S+\.\S+$/, message: "Introduce un email válido" },
        },
      },
    ],
  },

  branches: {
    path: "branches",
    label: "Ramas",
    singular: "Rama",
    group: "Formación",
    idField: "branchId",
    titleField: "name",
    fields: [{ name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 100) }],
  },

  cycles: {
    path: "cycles",
    label: "Ciclos",
    singular: "Ciclo",
    group: "Formación",
    idField: "cycleId",
    titleField: "name",
    fields: [
      { name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 150) },
      relation("branchId", "Rama", "branches", "branchId", "name"),
    ],
    summaryFields: [{ name: "branchId", label: "Id de rama" }],
  },

  skills: {
    path: "skills",
    label: "Habilidades",
    singular: "Habilidad",
    group: "Formación",
    idField: "skillId",
    titleField: "name",
    fields: [{ name: "name", label: "Nombre", type: "text", rules: textRules("El nombre", 100) }],
  },

  offers: {
    path: "offers",
    label: "Ofertas",
    singular: "Oferta",
    group: "Empleo",
    idField: "offerId",
    titleField: "title",
    fields: [
      { name: "title", label: "Título", type: "text", rules: textRules("El título", 255) },
      { name: "description", label: "Descripción", type: "textarea", rules: required("La descripción es obligatoria") },
      { name: "tasks", label: "Tareas a realizar", type: "textarea", rules: required("Las tareas son obligatorias") },
      { name: "requirements", label: "Requisitos", type: "textarea", rules: required("Los requisitos son obligatorios") },
      { name: "city", label: "Ciudad", type: "text", rules: textRules("La ciudad", 255) },
      { name: "paid", label: "Remunerada", type: "checkbox" },
      {
        name: "salary",
        label: "Salario / bolsa de ayuda (€)",
        type: "number",
        step: "0.01",
        rules: { min: { value: 0, message: "No puede ser negativo" } },
      },
      {
        name: "publicationDate",
        label: "Fecha de publicación",
        type: "date",
        defaultValue: today,
        rules: required("La fecha es obligatoria"),
      },
      { name: "schedule", label: "Horario", type: "text", rules: textRules("El horario", 50) },
      {
        name: "status",
        label: "Estado",
        type: "select",
        options: [
          { value: "ACTIVA", label: "Activa" },
          { value: "INACTIVA", label: "Inactiva" },
        ],
        rules: required("Selecciona el estado"),
      },
      {
        name: "moderationStatus",
        label: "Estado de moderación",
        type: "select",
        options: [
          { value: "PENDIENTE", label: "Pendiente" },
          { value: "APROBADA", label: "Aprobada" },
          { value: "RECHAZADA", label: "Rechazada" },
        ],
        rules: required("Selecciona el estado de moderación"),
      },
      relation("branchId", "Rama", "branches", "branchId", "name"),
      relation("companyId", "Empresa", "company-profiles", "companyProfileId", "name"),
    ],
    summaryFields: [
      { name: "city", label: "Ciudad" },
      { name: "status", label: "Estado" },
      { name: "moderationStatus", label: "Moderación" },
      { name: "paid", label: "Remunerada" },
    ],
  },

  applications: {
    path: "applications",
    label: "Solicitudes",
    singular: "Solicitud",
    group: "Empleo",
    idField: "applicationId",
    titleField: "applicationId",
    getTitle: (item) => `Solicitud #${item.applicationId}`,
    fields: [
      {
        name: "applicationDate",
        label: "Fecha de la solicitud",
        type: "date",
        defaultValue: today,
        rules: required("La fecha es obligatoria"),
      },
      {
        name: "status",
        label: "Estado",
        type: "select",
        options: [
          { value: "PENDIENTE", label: "Pendiente" },
          { value: "ACEPTADA", label: "Aceptada" },
          { value: "RECHAZADA", label: "Rechazada" },
        ],
        rules: required("Selecciona el estado"),
      },
      { name: "message", label: "Mensaje", type: "textarea", rules: required("El mensaje es obligatorio") },
      relation("offerId", "Oferta", "offers", "offerId", "title"),
      relation("studentId", "Estudiante", "student-profiles", "studentProfileId", (item) => `${item.name} ${item.surname}`),
    ],
    summaryFields: [
      { name: "applicationDate", label: "Fecha" },
      { name: "status", label: "Estado" },
      { name: "offerId", label: "Id de oferta" },
    ],
  },
};

/**
 * Obtiene la configuración de una entidad a partir del segmento de la URL.
 * @param {string} entidad Nombre de la entidad (por ejemplo "centers").
 * @returns {object|null} Configuración de la entidad, o null si no existe.
 */
export function getEntityConfig(entidad) {
  return ENTITIES[entidad] ?? null;
}

/**
 * Devuelve el texto que identifica a un registro (su "título") en tarjetas y listados.
 * @param {object} config Configuración de la entidad.
 * @param {object} entity Registro de la API.
 * @returns {string} Título del registro.
 */
export function getEntityTitle(config, entity) {
  return config.getTitle ? config.getTitle(entity) : String(entity[config.titleField]);
}