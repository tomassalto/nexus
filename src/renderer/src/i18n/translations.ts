export type Language = 'es' | 'en'

export type TranslationKey = keyof typeof translations.es

const translations = {
  es: {
    // --- TitleBar ---
    settings: 'Configuracion',

    // --- TabBar ---
    newRequest: 'Nueva peticion',
    addToCollection: 'Agregar a coleccion',
    createNewCollection: 'Crear nueva coleccion',
    added: 'Agregada',
    newCollectionEllipsis: 'Nueva coleccion...',
    newRequestLabel: 'New Request',

    // --- CollectionSidebar ---
    collections: 'Colecciones',
    history: 'Historial',
    clear: 'Limpiar',
    noHistory: 'Sin historial',
    noUrl: 'Sin URL',

    // --- CollectionTree ---
    newRequestPlus: '+ Nueva request',
    newFolderPlus: '+ Nueva carpeta',
    rename: 'Renombrar',
    delete: 'Eliminar',
    emptyCollection: 'Coleccion vacia',
    newCollection: 'Nueva coleccion',
    import: 'Importar',
    export: 'Exportar',
    namePlaceholder: 'Nombre...',
    newFolder: 'New Folder',

    // --- RequestPanel ---
    sending: 'Enviando...',
    send: 'Send',
    generateCode: 'Generar codigo',
    params: 'Params',
    headers: 'Headers',
    body: 'Body',
    auth: 'Auth',

    // --- ResponsePanel ---
    enterUrlPrompt: 'Ingresa una URL y hace click en Send para ver la respuesta',
    pressEnterHint: 'Tambien podes presionar Enter',
    sendingRequest: 'Enviando peticion...',

    // --- EnvironmentManager ---
    environmentVariables: 'Variables de Entorno',
    newEnvironment: 'Nuevo ambiente',
    selectOrCreateEnv: 'Selecciona o crea un ambiente',
    envUsageHint: 'Usa {{variable}} en URLs, headers o body para reemplazar automaticamente.',
    variableName: 'Variable name',
    value: 'Value',

    // --- EnvironmentSelector ---
    noEnvironment: 'Sin ambiente',
    manageEnvironments: 'Gestionar ambientes...',

    // --- CodeGenerator ---
    generateCodeTitle: 'Generar Codigo',
    copied: 'Copiado!',
    copyCode: 'Copiar codigo',

    // --- AuthConfigPanel ---
    noAuth: 'Sin auth',
    type: 'Tipo:',
    token: 'Token',
    bearerHint: 'Se enviara como: Authorization: Bearer <token>',
    username: 'Usuario',
    password: 'Password',
    basicHint: 'Se enviara como: Authorization: Basic base64(user:pass)',
    addTo: 'Agregar a:',
    key: 'Key',
    noAuthDescription: 'Esta peticion no incluye autenticacion.',

    // --- KeyValueEditor ---
    add: 'Agregar',
    parameterName: 'Parameter name',
    headerName: 'Header name',

    // --- Body format ---
    bodyFormat: 'Formato:',
    formFields: 'Campos del formulario',
    formFieldKey: 'Nombre del campo',
    formFieldValue: 'Valor',

    // --- Home / Projects ---
    myProjects: 'Mis Proyectos',
    newProject: 'Nuevo proyecto',
    noProjects: 'No tenes proyectos todavia',
    noProjectsHint: 'Crea un proyecto para organizar tus colecciones, requests y ambientes.',
    createFirstProject: 'Crear primer proyecto',
    projectName: 'Nombre del proyecto',
    created: 'Creado',
    updated: 'Actualizado',
    confirmDeleteProject: 'Estas seguro de eliminar este proyecto? Se perderan todas las colecciones, historial y ambientes.',
    backToProjects: 'Proyectos',
    cancel: 'Cancelar',

    // --- SettingsModal ---
    theme: 'Tema',
    darkMode: 'Oscuro',
    lightMode: 'Claro',
    language: 'Idioma',
    spanish: 'Español',
    english: 'Ingles',
    font: 'Fuente',
    unexpectedError: 'Error inesperado'
  },

  en: {
    // --- TitleBar ---
    settings: 'Settings',

    // --- TabBar ---
    newRequest: 'New request',
    addToCollection: 'Add to collection',
    createNewCollection: 'Create new collection',
    added: 'Added',
    newCollectionEllipsis: 'New collection...',
    newRequestLabel: 'New Request',

    // --- CollectionSidebar ---
    collections: 'Collections',
    history: 'History',
    clear: 'Clear',
    noHistory: 'No history',
    noUrl: 'No URL',

    // --- CollectionTree ---
    newRequestPlus: '+ New request',
    newFolderPlus: '+ New folder',
    rename: 'Rename',
    delete: 'Delete',
    emptyCollection: 'Empty collection',
    newCollection: 'New collection',
    import: 'Import',
    export: 'Export',
    namePlaceholder: 'Name...',
    newFolder: 'New Folder',

    // --- RequestPanel ---
    sending: 'Sending...',
    send: 'Send',
    generateCode: 'Generate code',
    params: 'Params',
    headers: 'Headers',
    body: 'Body',
    auth: 'Auth',

    // --- ResponsePanel ---
    enterUrlPrompt: 'Enter a URL and click Send to see the response',
    pressEnterHint: 'You can also press Enter',
    sendingRequest: 'Sending request...',

    // --- EnvironmentManager ---
    environmentVariables: 'Environment Variables',
    newEnvironment: 'New environment',
    selectOrCreateEnv: 'Select or create an environment',
    envUsageHint: 'Use {{variable}} in URLs, headers or body to automatically replace them.',
    variableName: 'Variable name',
    value: 'Value',

    // --- EnvironmentSelector ---
    noEnvironment: 'No environment',
    manageEnvironments: 'Manage environments...',

    // --- CodeGenerator ---
    generateCodeTitle: 'Generate Code',
    copied: 'Copied!',
    copyCode: 'Copy code',

    // --- AuthConfigPanel ---
    noAuth: 'No auth',
    type: 'Type:',
    token: 'Token',
    bearerHint: 'Will be sent as: Authorization: Bearer <token>',
    username: 'Username',
    password: 'Password',
    basicHint: 'Will be sent as: Authorization: Basic base64(user:pass)',
    addTo: 'Add to:',
    key: 'Key',
    noAuthDescription: 'This request does not include authentication.',

    // --- KeyValueEditor ---
    add: 'Add',
    parameterName: 'Parameter name',
    headerName: 'Header name',

    // --- Body format ---
    bodyFormat: 'Format:',
    formFields: 'Form fields',
    formFieldKey: 'Field name',
    formFieldValue: 'Value',

    // --- Home / Projects ---
    myProjects: 'My Projects',
    newProject: 'New project',
    noProjects: 'No projects yet',
    noProjectsHint: 'Create a project to organize your collections, requests, and environments.',
    createFirstProject: 'Create first project',
    projectName: 'Project name',
    created: 'Created',
    updated: 'Updated',
    confirmDeleteProject: 'Are you sure you want to delete this project? All collections, history, and environments will be lost.',
    backToProjects: 'Projects',
    cancel: 'Cancel',

    // --- SettingsModal ---
    theme: 'Theme',
    darkMode: 'Dark',
    lightMode: 'Light',
    language: 'Language',
    spanish: 'Spanish',
    english: 'English',
    font: 'Font',
    unexpectedError: 'Unexpected error'
  }
} as const

export default translations
