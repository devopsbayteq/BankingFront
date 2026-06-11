# BankingFront

Aplicación web en React que expone una pantalla de landing con accesos tipo botón para consumir los servicios definidos en la **Banking Transactions API** (OpenAPI 3.0).

**Contrato de referencia:** [swagger.json](http://bbol-poc-ssd-ia-api-01.us-east-1.elasticbeanstalk.com/api-docs/v1/swagger.json)

---

## Descripción general

BankingFront es un portal ligero orientado a pruebas y demostración. Permite invocar los endpoints REST del backend de transacciones bancarias desde el navegador, visualizar las respuestas JSON y manejar errores de forma controlada.

La implementación sigue una arquitectura por capas:

- **Configuración:** catálogo de servicios derivado del contrato OpenAPI.
- **Servicios:** cliente HTTP tipado con `fetch`.
- **Componentes:** interfaz de usuario (landing, formulario de parámetros y panel de resultados).
- **Tipos:** modelos TypeScript alineados con los schemas del Swagger.

---

## Stack tecnológico

| Tecnología | Uso |
|------------|-----|
| React 19 | Interfaz de usuario |
| TypeScript | Tipado estático |
| Vite 8 | Bundler y servidor de desarrollo |
| Vitest | Ejecución de unit tests |
| Testing Library | Pruebas de componentes React |
| jsdom | Entorno DOM para tests |

---

## Servicios integrados

Los tres endpoints expuestos en el contrato OpenAPI v1 están disponibles desde la landing:

| Operación | Método | Ruta | Descripción |
|-----------|--------|------|-------------|
| `GetAccount` | `GET` | `/api/v1/accounts/{accountId}` | Obtiene el detalle de una cuenta |
| `GetTransactions` | `GET` | `/api/v1/accounts/{accountId}/transactions` | Lista transacciones paginadas y filtrables |
| `GetTransactionById` | `GET` | `/api/v1/accounts/{accountId}/transactions/{transactionId}` | Obtiene una transacción específica |

### Parámetros soportados en la UI

| Campo | Aplica a | Descripción |
|-------|----------|-------------|
| `accountId` | Todos | Identificador de cuenta (ej. `ACC-001`) |
| `transactionId` | GetTransactionById | Identificador de transacción (ej. `TXN-0001`) |
| `page` | GetTransactions | Número de página (default: 1) |
| `pageSize` | GetTransactions | Tamaño de página, máx. 100 (default: 10) |
| `type` | GetTransactions | Filtro por tipo: `DEBIT` o `CREDIT` |

---

## Estructura del proyecto

```
BankingFront/
├── public/                     # Recursos estáticos
├── src/
│   ├── components/
│   │   ├── LandingPage.tsx     # Pantalla principal con botones de servicios
│   │   ├── LandingPage.test.tsx
│   │   ├── ServiceResultPanel.tsx  # Panel de respuesta / errores
│   │   └── ...
│   ├── config/
│   │   ├── apiServices.ts      # Catálogo de endpoints y URL base
│   │   └── apiServices.test.ts
│   ├── services/
│   │   ├── bankingApi.ts       # Cliente HTTP (fetch)
│   │   └── bankingApi.test.ts
│   ├── types/
│   │   └── banking.ts          # Tipos: Account, Transaction, ErrorResponse, etc.
│   ├── test/
│   │   └── setup.ts            # Configuración global de Vitest
│   ├── App.tsx
│   ├── App.css
│   ├── main.tsx
│   └── index.css
├── .env.example                # Plantilla de variables de entorno
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Detalles de implementación

### Catálogo de servicios (`src/config/apiServices.ts`)

El archivo `apiServices.ts` centraliza la definición de los endpoints consumidos. Cada servicio incluye:

- `id`: identificador interno
- `operationId`: nombre de la operación en OpenAPI
- `tag`: agrupación (`Accounts` / `Transactions`)
- `method`, `path`, `summary`, `description`

La URL base se obtiene de la variable de entorno `VITE_API_BASE_URL`, con fallback al host de Elastic Beanstalk del entorno POC.

### Cliente API (`src/services/bankingApi.ts`)

El módulo `bankingApi` encapsula las llamadas HTTP:

- **`getAccount(accountId)`** — consulta detalle de cuenta.
- **`getTransactions(accountId, filters)`** — lista transacciones con query params opcionales.
- **`getTransactionById(accountId, transactionId)`** — consulta una transacción individual.
- **`buildTransactionsQuery(filters)`** — construye la cadena de query string.
- **`ApiError`** — excepción tipada para respuestas HTTP con error (`status`, `message`, `body`).

Todas las peticiones usan la API nativa `fetch`. Los identificadores de ruta se codifican con `encodeURIComponent`.

### Landing (`src/components/LandingPage.tsx`)

La pantalla de landing está compuesta por:

1. **Cabecera** — título, descripción y URL base activa.
2. **Formulario de parámetros** — campos reutilizables para los distintos servicios.
3. **Tarjetas de servicio** — una por endpoint, con botón **Consumir servicio**.
4. **Panel de resultados** — componente `ServiceResultPanel` que muestra JSON, errores o estado de carga.

**Validaciones en cliente:**

- `accountId` es obligatorio para cualquier servicio.
- `transactionId` es obligatorio solo para `GetTransactionById`.

**Estados manejados:** `loading`, `error`, `result`, `activeService`.

### Tipos (`src/types/banking.ts`)

Los interfaces TypeScript reflejan los schemas del Swagger:

- `Account`
- `Transaction`
- `TransactionPagedResponse`
- `ErrorResponse`
- `TransactionFilters`
- `ApiServiceDefinition`

### Estilos

Los estilos están en `index.css` (base global) y `App.css` (layout de la landing). El diseño usa una paleta azul corporativa, tarjetas con sombra y panel de JSON con fondo oscuro para facilitar la lectura de respuestas.

---

## Configuración

### Variables de entorno

Copie `.env.example` a `.env` y ajuste la URL si es necesario:

```env
VITE_API_BASE_URL=http://bbol-poc-ssd-ia-api-01.us-east-1.elasticbeanstalk.com
```

> El archivo `.env` está excluido del control de versiones mediante `.gitignore`.

### Requisitos previos

- Node.js 18 o superior
- npm

---

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (http://localhost:5173)
npm run dev

# Build de producción
npm run build

# Vista previa del build
npm run preview
```

---

## Pruebas unitarias

El proyecto incluye **9 unit tests** distribuidos en 3 archivos:

| Archivo | Cobertura |
|---------|-----------|
| `src/config/apiServices.test.ts` | Verifica que el catálogo exponga los 3 endpoints del Swagger |
| `src/services/bankingApi.test.ts` | Prueba construcción de query, llamadas `fetch` y manejo de `ApiError` |
| `src/components/LandingPage.test.tsx` | Renderizado de servicios, consumo exitoso y validación de campos |

```bash
# Ejecutar tests una vez
npm test

# Modo watch
npm run test:watch
```

**Configuración de Vitest** (`vite.config.ts`):

- Entorno: `jsdom`
- Setup: `src/test/setup.ts` (integración con `@testing-library/jest-dom`)
- Globals habilitados para `describe`, `it`, `expect`, `vi`

---

## Flujo de uso

```mermaid
flowchart LR
    A[Usuario en Landing] --> B[Completa parámetros]
    B --> C[Click en Consumir servicio]
    C --> D{bankingApi}
    D --> E[API Banking Transactions]
    E --> F{Respuesta}
    F -->|200 OK| G[Panel JSON]
    F -->|Error| H[Panel de error]
```

1. El usuario ingresa `accountId` (y opcionalmente otros parámetros).
2. Presiona el botón del servicio deseado.
3. `LandingPage` invoca la función correspondiente en `bankingApi`.
4. El resultado o el error se muestran en `ServiceResultPanel`.

---

## Consideraciones

### CORS

Si el navegador bloquea las peticiones por política CORS, será necesario:

- Habilitar CORS en el backend (API en Elastic Beanstalk), o
- Configurar un proxy en `vite.config.ts` para desarrollo local.

### Autenticación

El contrato OpenAPI define un esquema `Bearer` (JWT). La implementación actual **no envía token de autorización**, ya que los endpoints del entorno POC están expuestos sin autenticación. Para integrar JWT, extienda la función `request` en `bankingApi.ts` con el header `Authorization`.

---

## Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo Vite |
| `npm run build` | Compila TypeScript y genera el bundle en `dist/` |
| `npm run preview` | Sirve el build de producción localmente |
| `npm test` | Ejecuta la suite de unit tests |
| `npm run test:watch` | Ejecuta tests en modo observación |

---

## Licencia

Proyecto interno — Banco Bolivariano / DevOps Banking Team.
