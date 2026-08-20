# Documentación del Proyecto: Sistema de Gestión de Inventario y Compras

Esta documentación detalla el diseño, la arquitectura, los componentes técnicos y el proceso de desarrollo del **Sistema de Gestión de Inventario y Compras**, una aplicación web premium diseñada para optimizar el control de existencias de oficina/papelería, gestionar el ciclo de vida de las compras a proveedores y auditar todas las operaciones críticas.

---

## 1. Descripción del proyecto

### Qué hace el sistema
El sistema es una plataforma integral multiusuario que permite:
*   **Gestión del Catálogo de Productos y Categorías:** Registro, edición y clasificación de productos con códigos únicos SKU, precios unitarios, unidades de medida y umbrales de reorden.
*   **Control del Inventario:** Monitoreo en tiempo real de existencias físicas y reservas temporales de artículos. Incluye alertas visuales automáticas cuando el stock cae por debajo del punto de reorden y un módulo para realizar ajustes manuales (entradas y salidas de emergencia) debidamente justificados.
*   **Gestión de Órdenes de Compra:** Automatización del flujo de abastecimiento. Al crear una orden de compra, el sistema calcula el total de línea, reserva temporalmente los productos (incrementando el stock reservado) y permite transicionar el estado de la orden (Pendiente $\rightarrow$ Aprobada / Recibida / Cancelada).
*   **Módulo de Reportes:** Exportación de inventarios y resúmenes de compras en formatos premium interactivos **PDF** (usando tablas y estilos visuales) y **Excel** (usando hojas de cálculo formateadas).
*   **Trazabilidad y Auditoría:** Registro automático e inalterable de cada mutación de datos en el sistema (creación, edición, eliminación de productos, ajustes manuales de stock y cambios de estado de compras), capturando el estado de los datos "antes" y "después", así como el usuario responsable.

### Objetivo principal y problema que resuelve
*   **Objetivo principal:** Proporcionar una herramienta centralizada, segura y de alta consistencia transaccional para administrar el flujo de compras e inventario, mitigando pérdidas financieras y operativas por desabastecimiento.
*   **Problemas que resuelve:**
    1.  **Desabastecimiento silencioso:** Evita la falta de stock mediante indicadores visuales basados en puntos de reorden.
    2.  **Conflictos por concurrencia:** Resuelve problemas de sobreventa o cálculos erróneos en el stock cuando varios operadores editan registros simultáneamente, mediante la implementación de **Bloqueo Optimista (Optimistic Locking)**.
    3.  **Falta de trazabilidad:** Elimina la opacidad operativa guardando una bitácora detallada de auditoría para fines de control interno.
    4.  **Consistencia de datos:** Previene inconsistencias en las cantidades reservadas versus físicas mediante transacciones de base de datos a nivel de ORM.

---

## 2. Lenguajes y tecnologías utilizadas

### Frontend (Interfaz de Usuario)
*   **Vue.js 3:** Framework progresivo de JavaScript en su versión más moderna (Composition API) para construir una SPA (Single Page Application) reactiva y modular.
*   **Vite 8:** Herramienta de compilación ultrarrápida que optimiza el empaquetado del frontend y provee un servidor de desarrollo eficiente.
*   **TypeScript:** Superconjunto de JavaScript que añade tipado estático, mejorando la mantenibilidad y reduciendo errores en tiempo de desarrollo.
*   **Vuetify 3:** Framework de componentes UI basado en las especificaciones de **Material Design** para crear una experiencia visual limpia, fluida y adaptativa (responsive).
*   **Pinia 3:** Almacén de estado global oficial de Vue para la gestión del estado de autenticación del usuario y la persistencia temporal en sesión.
*   **Axios:** Cliente HTTP para la comunicación asíncrona con las API REST del backend, configurado con interceptores para adjuntar automáticamente tokens JWT.
*   **Sass (SCSS):** Preprocesador CSS para estructurar estilos visuales personalizados avanzados.

### Backend (Lógica de Negocios y API)
*   **Node.js (versiones 18+ o 20+):** Entorno de ejecución para Javascript en el servidor.
*   **NestJS 11:** Framework progresivo para Node.js, estructurado bajo el paradigma de arquitectura orientada a componentes, inyección de dependencias y tipado fuerte con TypeScript.
*   **Prisma ORM 7:** Mapeador objeto-relacional de última generación utilizado para modelar y consultar la base de datos de manera segura y eficiente, usando clientes autogenerados.
*   **Bcrypt:** Librería para la encriptación unidireccional y comparación segura de contraseñas de usuarios.
*   **Passport.js & JWT (@nestjs/jwt):** Estándares de la industria para el manejo de sesiones de usuario sin estado mediante JSON Web Tokens firmados criptográficamente.
*   **ExcelJS & PDFKit:** Motores dedicados a la construcción estructurada de archivos Excel y documentos PDF de alta fidelidad estética en el servidor.

### Bases de Datos y Almacenamiento
*   **PostgreSQL 15:** Base de datos relacional robusta que garantiza atomicidad, consistencia, aislamiento y durabilidad (ACID) de los datos transaccionales del negocio.
*   **Redis 7:** Base de datos clave-valor en memoria de alta velocidad, integrada para futuras implementaciones de caché y manejo de colas de eventos (drivers listos en `package.json`).

### Herramientas adicionales
*   **Docker & Docker Compose:** Contenedores para instanciar instantáneamente las dependencias locales del sistema (PostgreSQL, Redis y pgAdmin 4) garantizando la paridad entre entornos de desarrollo y producción.
*   **GitHub Actions:** Plataforma de integración continua (CI) configurada para automatizar el chequeo de linting (ESLint), validación del esquema de base de datos, compilación (build) y ejecución de pruebas unitarias en cada push o pull request.
*   **Git:** Sistema de control de versiones distribuido.
*   **ESLint & Prettier:** Herramientas para la homogeneización del estilo del código y detección temprana de malas prácticas de programación.

---

## 3. Arquitectura y diseño

### Patrón de arquitectura
El proyecto sigue una arquitectura **MVC desacoplada y orientada a servicios (Clean Architecture / Layered)**:
*   **Capa de Presentación (Frontend SPA):** Consiste en Vistas (`views`) y Componentes reutilizables controlados por servicios de conexión API y stores de Pinia. Implementa el patrón **MVVM** (Model-View-ViewModel).
*   **Capa de Controladores (API REST):** NestJS expone endpoints HTTP en controladores específicos (`*.controller.ts`) encargados de recibir las solicitudes, validar los datos de entrada usando DTOs (`class-validator`) y mapear respuestas HTTP.
*   **Capa de Servicio (Lógica de Negocios):** Clases inyectables (`*.service.ts`) que encapsulan la lógica transaccional, flujos de estado de las órdenes, auditorías y procesamiento de reportes.
*   **Capa de Datos (ORM & DB):** Prisma ORM actúa como el puente de acceso a datos, abstrayendo la sintaxis SQL de PostgreSQL mediante un cliente seguro tipado en TypeScript.

```
+-----------------------------------------------------------+
|                      Vue 3 SPA Client                     |
+----------------------------+------------------------------+
                             | (HTTPS Requests / JSON API)
                             v
+-----------------------------------------------------------+
|                     NestJS Backend                        |
|  +-----------------------------------------------------+  |
|  |           Controllers (Routing & DTOs)              |  |
|  +-------------------------+---------------------------+  |
|                            |                              |
|                            v                              |
|  +-----------------------------------------------------+  |
|  |            Services (Business Logic)                |  |
|  +-------------------------+---------------------------+  |
|                            |                              |
|                            v                              |
|  +-----------------------------------------------------+  |
|  |          Prisma ORM (Data Access Layer)             |  |
|  +-------------------------+---------------------------+  |
+----------------------------|------------------------------+
                             | (SQL Queries)
                             v
+----------------------------+------------------------------+
|                  PostgreSQL Database                      |
+-----------------------------------------------------------+
```

### Diagrama Entidad-Relación (Base de Datos)
A continuación se presenta el modelo relacional del sistema mediante un diagrama de entidad-relación en notación de pata de gallo:

```mermaid
erDiagram
    User ||--o{ Purchase : "registra (1:N)"
    User ||--o{ AuditLog : "genera (1:N)"
    Category ||--o{ Product : "clasifica (1:N)"
    Product ||--|| ProductStock : "posee (1:1)"
    Product ||--o{ PurchaseItem : "incluido en (1:N)"
    Product ||--o{ StockMovement : "tiene (1:N)"
    Supplier ||--o{ Purchase : "surtidor de (1:N)"
    Purchase ||--|{ PurchaseItem : "contiene (1:M)"
```

#### Descripción detallada del modelo relacional

1.  **User (`users`)**: Representa a los usuarios del sistema.
    *   `id` (UUID, PK): Identificador único de usuario.
    *   `name` (String): Nombre completo del usuario.
    *   `email` (String, Unique): Correo para autenticación.
    *   `passwordHash` (String): Hash de contraseña encriptada con Bcrypt.
    *   `role` (Enum: `ADMIN`, `OPERATOR`): Permisos dentro del sistema.
    *   `isActive` (Boolean): Control de acceso activo/inactivo.
    *   `createdAt` (DateTime): Registro de creación.
2.  **Category (`categories`)**: Clasificaciones de los productos.
    *   `id` (UUID, PK): Identificador de categoría.
    *   `name` (String, Unique): Nombre de la categoría (ej: "Papelería").
3.  **Product (`products`)**: Catálogo de artículos disponibles.
    *   `id` (UUID, PK): Identificador único.
    *   `sku` (String, Unique): Código de stock (Stock Keeping Unit).
    *   `name` (String): Nombre descriptivo del producto.
    *   `description` (String, Optional): Detalles adicionales.
    *   `unitPrice` (Float): Precio unitario base de compra.
    *   `unit` (String): Unidad de medida (ej: "Caja", "Resma").
    *   `categoryId` (UUID, FK): Categoría a la que pertenece.
    *   `reorderPoint` (Int): Cantidad mínima que activa una alerta de reorden.
    *   `imageUrl` (String, Optional): URL de la imagen del producto.
    *   `createdAt` (DateTime).
4.  **ProductStock (`product_stock`)**: Niveles físicos y lógicos de stock por producto (Relación 1:1 con Product).
    *   `productId` (UUID, PK, FK): ID del producto (Eliminación en cascada).
    *   `quantity` (Int): Existencia física actual en el almacén.
    *   `reservedQuantity` (Int): Existencia reservada por órdenes pendientes.
    *   `version` (Int): Contador secuencial para control de concurrencia (**Bloqueo Optimista**).
    *   `lastUpdated` (DateTime).
5.  **Supplier (`suppliers`)**: Datos de contacto y comerciales de proveedores.
    *   `id` (UUID, PK): Identificador único.
    *   `name` (String): Razón social del proveedor.
    *   `contactName` (String, Optional): Persona de contacto.
    *   `phone` (String, Optional): Teléfono.
    *   `email` (String, Optional): Correo.
    *   `address` (String, Optional): Dirección física.
    *   `paymentTerms` (String, Optional): Condiciones de pago (ej: "30 días", "Contado").
    *   `rubro` (String, Optional): Rubro del proveedor (ej: "Tecnología").
6.  **Purchase (`purchases`)**: Órdenes de compra generadas.
    *   `id` (UUID, PK): Identificador único.
    *   `supplierId` (UUID, FK): Proveedor al que se le solicita la compra.
    *   `userId` (UUID, FK): Usuario operador que generó la orden.
    *   `status` (Enum: `PENDING`, `APPROVED`, `RECEIVED`, `CANCELLED`): Estado del flujo de la orden.
    *   `total` (Float): Suma total de los costos de los ítems de la orden.
    *   `createdAt` (DateTime).
    *   `receivedAt` (DateTime, Optional): Fecha en la que la orden pasó a recibida.
7.  **PurchaseItem (`purchase_items`)**: Ítems incluidos en una compra específica.
    *   `id` (UUID, PK): Identificador de línea.
    *   `purchaseId` (UUID, FK): Orden de compra contenedora (Eliminación en cascada).
    *   `productId` (UUID, FK): Producto comprado.
    *   `qty` (Int): Cantidad solicitada.
    *   `unitPrice` (Float): Precio unitario pactado.
    *   `lineTotal` (Float): Costo total de la línea (`qty * unitPrice`).
8.  **StockMovement (`stock_movements`)**: Historial de transacciones de stock (Entradas/Salidas).
    *   `id` (UUID, PK): Identificador del movimiento.
    *   `productId` (UUID, FK): Producto afectado.
    *   `qty` (Int): Cantidad del movimiento.
    *   `type` (Enum: `IN`, `OUT`): Sentido del movimiento (Entrada o Salida).
    *   `referenceType` (String): Causa de la transacción (ej: "PURCHASE", "MANUAL_ADJUSTMENT").
    *   `referenceId` (UUID, Optional): ID de referencia externa (como el ID de la compra).
    *   `createdBy` (String): Nombre del usuario que registró el movimiento.
    *   `createdAt` (DateTime).
9.  **AuditLog (`audit_logs`)**: Registro inalterable de auditoría operacional.
    *   `id` (UUID, PK): Identificador único del log.
    *   `userId` (UUID, FK): Operador responsable de la acción.
    *   `action` (String): Tipo de acción realizada (ej: `UPDATE_PURCHASE_STATUS`).
    *   `entity` (String): Entidad afectada (ej: `Product`, `Purchase`).
    *   `entityId` (UUID): ID de la entidad afectada.
    *   `beforeJson` (String, Optional): Estado anterior del registro serializado en JSON.
    *   `afterJson` (String, Optional): Estado nuevo del registro serializado en JSON.
    *   `timestamp` (DateTime).

### Diseño de la interfaz y experiencia de usuario
*   **Estilo Visual Moderno:** Diseñado bajo principios de Material Design usando Vuetify 3. Cuenta con una paleta de colores corporativa (Slate, Indigo y Red para alertas), tipografía Outfit/Inter y transiciones suaves de carga.
*   **Estructura Adaptativa (Responsive):** Menú lateral de navegación persistente en pantallas de escritorio y colapsable en dispositivos móviles.
*   **Alertas Contextuales:**
    *   *Inventario Crítico:* En la lista de existencias, si un producto tiene una cantidad física inferior o igual al punto de reorden, el registro resalta en color rojo tenue y muestra un indicador visual de alerta.
    *   *Flujos de Estado:* La orden de compra cambia de color según su estado (Gris para `PENDING`, Azul para `APPROVED`, Verde para `RECEIVED` y Rojo para `CANCELLED`).
*   **Modales de Acción Rápida:** Los ajustes de inventario se gestionan mediante diálogos emergentes interactivos que solicitan validaciones y justificaciones obligatorias antes del envío.

---

## 4. Proceso de desarrollo

### Actividades sombrilla aplicadas (según Pressman)
El desarrollo del proyecto se sustentó en actividades sombrilla orientadas a garantizar la estabilidad del software:

1.  **Seguimiento y Control del Proyecto:** Seguimiento de requerimientos específicos a nivel de código y revisión de commits lógicos.
2.  **Aseguramiento de la Calidad del Software (SQA):**
    *   Integración de analizadores estáticos de código (**ESLint**) y formateadores (**Prettier**) aplicados de forma obligatoria en la canalización de CI.
    *   Implementación de flujos de verificación en la base de datos (Prisma db validation) previos a la compilación.
3.  **Gestión de Configuración del Software (SCM):** Uso riguroso de Git como sistema de control de versiones. Estructuración del repositorio bajo ramas principales (`main`, `master`, `dev`) con reglas de integración mediante pull requests validadas por el pipeline automático de CI.
4.  **Gestión de la Seguridad (SecOps):** Encriptación criptográfica unidireccional de contraseñas de usuarios con algoritmos hash robustos en el servidor y delimitación de accesos mediante Roles y Guardias HTTP JWT.
5.  **Control del Riesgo de Concurrencia:** Integración de versionamiento en el inventario para evitar colisiones lógicas en operaciones de stock.

### Metodología usada
Se aplicó una metodología de desarrollo **Ágil basada en SCRUM** en iteraciones cortas (Sprints de 1 semana):
*   **Sprint Planning:** Definición del backlog priorizando primero la base de datos, luego el backend, posteriormente las pantallas del frontend, finalizando con los módulos de reportes y auditoría.
*   **Desarrollo Incremental:** Cada módulo funcional finalizado (ej. el módulo de proveedores) se entregó integrado y funcional con su respectiva pantalla de usuario, promoviendo una evolución constante y verificable de la plataforma.
*   **Integración Continua:** Cada cambio propuesto pasaba por la batería automática de pruebas en GitHub Actions antes de ser mezclado a la rama de desarrollo principal.

---

## 5. Implementación y pruebas

### Cómo se codificó cada módulo (Lógica destacada)

#### A. Autenticación y Autorización
Implementado bajo Passport JWT. El servidor expone `/api/auth/login`. Valida el correo electrónico, compara el hash de la contraseña usando `bcrypt.compare` y devuelve un token firmado con expiración corta de sesión, además de un Refresh Token. El acceso a rutas críticas se bloquea usando Guards de NestJS (`@UseGuards(JwtAuthGuard)`).

#### B. Productos e Inventario (Control de Concurrencia)
Cada vez que se realiza un ajuste o transacción que altera el inventario, el sistema emplea la técnica de **Bloqueo Optimista** en [`inventory.service.ts`](file:///c:/Users/WINDOWS/OneDrive/Escritorio/inf-2026/proyecto-ingenieria/backend/src/inventory/inventory.service.ts):
```typescript
const result = await client.productStock.updateMany({
  where: { productId, version: stock.version },
  data: {
    quantity: newQty,
    reservedQuantity: newReserved,
    version: { increment: 1 }
  }
});
```
Si el conteo de filas modificadas es `0` (lo que significa que otra petición cambió la versión concurrentemente), el sistema reintenta la operación secuencialmente hasta 3 veces con breves retrasos de 50ms antes de abortar e informar del conflicto de edición concurrente.

#### C. Creación y Ciclo de Vida de Compras (Transacciones del ORM)
La generación de órdenes de compra requiere consistencia ACID absoluta. En [`purchases.service.ts`](file:///c:/Users/WINDOWS/OneDrive/Escritorio/inf-2026/proyecto-ingenieria/backend/src/purchases/purchases.service.ts), al crear una compra se inicia una transacción en base de datos:
1.  Se inserta el encabezado de la orden y sus líneas de detalle.
2.  Se actualiza lógicamente el stock reservado de cada producto involucrado.
```typescript
const purchase = await this.prisma.$transaction(async (tx) => {
  const newPurchase = await tx.purchase.create({ ... });
  for (const item of itemsData) {
    // Incrementa reservados
    await this.inventoryService.updateStockQty(item.productId, 0, item.qty, tx);
  }
  return newPurchase;
});
```
Cuando la compra cambia de estado a **RECIBIDA**, se ejecuta una transacción para decrementar el stock reservado, incrementar el stock físico (`quantity`) e insertar el registro de movimiento físico del almacén (`IN`). Si se transiciona a **CANCELADA**, se libera la reserva decrementando `reservedQuantity` sin tocar el stock físico.

#### D. Módulo de Reportes
*   **Excel:** Se genera usando la librería `exceljs` para estructurar celdas, dar estilos a los encabezados con color corporativo e inyectar filas de totales calculados.
*   **PDF:** Se genera mediante streaming a la respuesta de Express usando `pdfkit`. Dibuja una rejilla visual con márgenes estrictos, tablas con bordes sombreados en gris y textos formateados para facturación formal.

### Pruebas realizadas

1.  **Pruebas Unitarias (Jest):**
    *   Configuradas en la carpeta `src` de backend para verificar el comportamiento de controladores y el booteo de servicios (ej. `app.controller.spec.ts`).
    *   Comando para ejecutar pruebas locales: `npm run test` (en el directorio del backend).
2.  **Pruebas de Integración y End-to-End (E2E):**
    *   Implementadas con Jest y Supertest en `backend/test/app.e2e-spec.ts`.
    *   Verifican el flujo completo HTTP desde la petición REST hasta la inserción en base de datos.
3.  **Pruebas de Calidad Estática:**
    *   Análisis con `npm run lint` en backend para asegurar el cumplimiento de estándares sintácticos TypeScript de NestJS.
4.  **Pruebas de Aceptación Manuales:**
    *   Verificación en navegador del comportamiento responsivo de Vuetify.
    *   Simulación de doble clic concurrente en el guardado de compras para corroborar el correcto rechazo y control del Bloqueo Optimista.
    *   Validación de la correcta exportación de PDF y hojas de cálculo Excel desde el módulo de reportes.

---

## 6. Resultados y entregables

Los entregables funcionales generados y resguardados en este repositorio son:
*   **Código Fuente del Backend:** Estructurado en NestJS 11 con carpetas modulares (`src/auth`, `src/products`, `src/inventory`, `src/purchases`, `src/reports`, `src/suppliers`, `src/audit`).
*   **Código Fuente del Frontend:** Implementación en Vue 3 con layouts, vistas de administración para cada sección y estado de almacenes globales con Pinia.
*   **Archivo de Orquestación Docker:** Fichero [`docker-compose.yml`](file:///c:/Users/WINDOWS/OneDrive/Escritorio/inf-2026/proyecto-ingenieria/docker-compose.yml) configurado para aprovisionar el motor de base de datos relacional y Redis.
*   **Esquema de Base de Datos Prisma:** Declarado en [`schema.prisma`](file:///c:/Users/WINDOWS/OneDrive/Escritorio/inf-2026/proyecto-ingenieria/backend/prisma/schema.prisma) listo para mapearse a cualquier motor compatible de PostgreSQL.
*   **Script de Inicialización de Datos (Seed):** [`seed.ts`](file:///c:/Users/WINDOWS/OneDrive/Escritorio/inf-2026/proyecto-ingenieria/backend/prisma/seed.ts) que autogenera usuarios de prueba (Admin y Operador), categorías de insumos, proveedores reales y productos por defecto para pruebas de funcionamiento.

---

## 7. Conclusiones y mejoras

### Análisis crítico de resultados
*   **Consistencia de Datos:** La implementación de base de datos relacional junto con transacciones del ORM Prisma garantiza que las transacciones financieras y de existencias nunca dejen inconsistencias. La inclusión de un control por Bloqueo Optimista en la base de datos resuelve de manera elegante y ligera las fallas por concurrencia multiusuario.
*   **Modularidad:** La separación completa del Frontend (Vite/Vue) y el Backend (NestJS) permite escalar los servicios de manera aislada (por ejemplo, desplegar la base de datos y la API en contenedores aislados sin interrumpir la distribución estática de la interfaz SPA).
*   **Control del Operador:** Las bitácoras de auditoría automática brindan una capa indispensable de seguridad de TI, permitiendo rastrear errores humanos y cambios de inventario injustificados.

### Propuestas de mejora (Comparativa Antes vs Después)

| Característica | Estado Actual (Antes) | Propuesta de Mejora (Después) |
| :--- | :--- | :--- |
| **Pruebas en Frontend** | No tiene suite de testing configurada en la SPA. | Configurar **Vitest** y **Vue Test Utils** para automatizar la prueba de los componentes Vuetify. |
| **Comunicación con Proveedores** | El operador debe descargar el PDF de la orden y enviarlo por canales externos. | Integrar un servicio de envío de correos (**Nodemailer/SendGrid**) en el backend para enviar automáticamente la orden aprobada al correo del proveedor. |
| **Monitoreo de Sistema** | Registro básico en consola de Node.js. | Configurar un middleware de APM (**Sentry** o **Winston** guardando a un servicio de agregación de logs como Grafana Loki). |
| **Despliegue de Producción** | Ejecución local sobre Node.js con Docker Compose para bases de datos únicamente. | Contenedorizar mediante Dockerfiles optimizados multi-stage (servidor Express sirviendo la compilación final y NestJS en contenedor de producción ligero) orquestados mediante Kubernetes. |

---

### 🚀 Cómo levantar el proyecto

Siga estos pasos estructurados para instalar las dependencias y ejecutar el proyecto en su máquina local en modo desarrollo.

#### 1. Requisitos previos
Asegúrese de tener instalados en su sistema:
*   [Node.js](https://nodejs.org/) (Versión 18 o superior recomendada).
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Activo para inicializar la base de datos).
*   [Git](https://git-scm.com/).

#### 2. Clonar e ingresar al directorio del proyecto
```bash
git clone <URL_DEL_REPOSITORIO> proyecto-ingenieria
cd proyecto-ingenieria
```

#### 3. Levantar los servicios de infraestructura (Docker)
Inicie la base de datos PostgreSQL, Redis y pgAdmin levantando el orquestador Docker Compose desde la raíz del proyecto:
```bash
npm run db:up
```
*Esto descargará las imágenes oficiales e iniciará los puertos locales:*
*   **Postgres:** Puerto `5432` (Base de datos: `purchases_db`, Usuario: `postgres`, Contraseña: `123456`)
*   **Redis:** Puerto `6379`
*   **pgAdmin 4:** Accesible en [http://localhost:5050](http://localhost:5050) con usuario `admin@compras.com` y contraseña `admin123`.

*Para detener la infraestructura en cualquier momento, puede ejecutar `npm run db:down`.*

#### 4. Configurar variables de entorno del Backend
Acceda a la carpeta del backend y compruebe el archivo de variables:
1.  Navegue a `backend/`:
    ```bash
    cd backend
    ```
2.  Verifique la existencia del archivo `.env`. Este debe tener la siguiente configuración por defecto para conectarse al PostgreSQL de Docker:
    ```env
    DATABASE_URL="postgresql://postgres:123456@localhost:5432/purchases_db?schema=public"
    JWT_SECRET="stationery-secret-key-2026"
    JWT_REFRESH_SECRET="stationery-refresh-secret-key-2026"
    PORT=3000
    ```

#### 5. Instalar dependencias e inicializar base de datos
Instale todas las librerías necesarias y genere el esquema lógico de la base de datos ejecutando lo siguiente desde la carpeta `/backend`:
```bash
# Instalar dependencias de backend
npm install

# Sincronizar el esquema lógico de base de datos de Prisma con PostgreSQL
npx prisma db push

# Poblar la base de datos con los datos de prueba iniciales (seed)
npm run seed
```

#### 6. Instalar dependencias del Frontend
Abra una nueva consola, regrese a la raíz del proyecto e instale el frontend:
```bash
# Regresar a la raíz y entrar a la SPA
cd ../frontend

# Instalar dependencias del cliente Vue 3
npm install
```

#### 7. Ejecutar el proyecto en desarrollo
Para mayor comodidad, el proyecto cuenta con scripts configurados en la raíz del proyecto para ejecutar ambos servidores simultáneamente o por separado.

Abra una consola en la **raíz del proyecto** y ejecute:

*   **Para levantar el Backend:**
    ```bash
    npm run backend:dev
    ```
    *La API del servidor estará escuchando en [http://localhost:3000](http://localhost:3000)*

*   **Para levantar el Frontend (en otra pestaña de la terminal):**
    ```bash
    npm run frontend:dev
    ```
    *La aplicación web estará disponible en [http://127.0.0.1:5173](http://127.0.0.1:5173) o [http://localhost:5173](http://localhost:5173). Vite redirigirá las peticiones `/api` automáticamente al puerto 3000 del backend.*

#### 8. Datos de acceso por defecto (Test Accounts)
Use las siguientes credenciales autogeneradas en el proceso de seed para iniciar sesión en la interfaz:

*   **Perfil Administrador:**
    *   **Correo:** `admin@compras.com`
    *   **Contraseña:** `password123`
*   **Perfil Operador:**
    *   **Correo:** `operator@compras.com`
    *   **Contraseña:** `password123`
