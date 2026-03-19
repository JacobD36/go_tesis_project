# Tesis API - Sistema de Encuestas Full Stack

Sistema completo para gestión de encuestas de tesis con API en Go siguiendo Clean Architecture, frontend en React con TypeScript y base de datos MongoDB.

## 🏗️ Arquitectura

El proyecto está organizado en los siguientes componentes:

- **tesis_api_new/**: API REST en Go con Clean Architecture (Hexagonal + DDD)
- **tesis_front_new/**: Frontend moderno en React + TypeScript + Tailwind CSS
- **tesis_api/**: Implementación original en TypeScript/Node.js (referencia)
- **tesis-front/**: Frontend original en Angular (referencia)
- **docker-compose.yml**: Orquestación para producción (optimizado)
- **docker-compose.dev.yml**: Orquestación para desarrollo (con hot reload)

## 🚀 Inicio Rápido con Docker

### Prerrequisitos

- Docker >= 20.10
- Docker Compose >= 2.0

### Modo Desarrollo (con Hot Reload) 🔥

Ideal para desarrollo activo. Los cambios en el código se recargan automáticamente.

```bash
# 1. Clonar variables de entorno
cp .env.example .env

# 2. Editar .env con tus credenciales (opcional)
nano .env

# 3. Levantar servicios en modo desarrollo
docker-compose -f docker-compose.dev.yml up --build

# 4. Verificar que los servicios están corriendo
docker-compose -f docker-compose.dev.yml ps
```

### Modo Producción 🚀

Imagen optimizada y sin hot reload. Ideal para producción o testing de producción.

```bash
# 1. Clonar variables de entorno
cp .env.example .env

# 2. Editar .env con tus credenciales
nano .env

# 3. Levantar servicios en modo producción
docker-compose up -d

# 4. Verificar que los servicios están corriendo
docker-compose ps
```

Los servicios estarán disponibles en:
- **Frontend**: http://localhost:4200
- **API**: http://localhost:8080
- **MongoDB**: localhost:27017
- **Health Check**: http://localhost:8080/health

### Comandos útiles

#### Desarrollo
```bash
# Ver logs de todos los servicios (desarrollo)
docker-compose -f docker-compose.dev.yml logs -f

# Ver logs solo de la API
docker-compose -f docker-compose.dev.yml logs -f tesis_api
Ver logs solo del frontend
docker-compose -f docker-compose.dev.yml logs -f tesis_frontend

# Detener servicios de desarrollo
docker-compose -f docker-compose.dev.yml down

# Detener y eliminar volúmenes (borra datos)
docker-compose -f docker-compose.dev.yml down -v

# Reconstruir después de cambios importantes
docker-compose -f docker-compose.dev.yml up --build --force-recreate

# Iniciar solo un servicio específico
docker-compose -f docker-compose.dev.yml up tesis_frontend
docker-compose -f docker-compose.dev.yml up --build --force-recreate
```

#### Producción
```bash
# Ver logs solo del frontend
docker-compose logs -f tesis_frontend

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes (borra datos)
docker-compose down -v

# Reconstruir servicios después de cambios
docker-compose up -d --build tesis_api
docker-compose up -d --build tesis_frontend

# Iniciar solo un servicio específico
docker-compose up -d tesis_frontend

# Detener y eliminar volúmenes (borra datos)
docker-compose down -v

# Reconstruir la API después de cambios
docker-compose up -d --build tesis_api
```

## 📡 API Endpoints

### Health Check
```bash
curl http://localhost:8080/health
```

### Guardar Tesis (Encuesta Completa)
```bash
curl -X POST http://localhost:8080/api/tesis/save \
  -H "Content-Type: application/json" \
  -d '{
    "userData": {
      "email": "estudiante@ejemplo.com",
      "age": 22,
      "gender": "Masculino",
      "university": "Universidad Nacional",
      "career": "Ingeniería de Sistemas",
      "semester": "8vo",
      "ip": "192.168.1.1"
    },
    "questionsData": [
      {"questionNumber": 1, "questionType": "GB", "answer": 4},
      {"questionNumber": 2, "questionType": "GB", "answer": 5}
    ]
  }'
```

### Actualizar Email
```bash
curl -X PUT http://localhost:8080/api/tesis/update \
  -H "Content-Type: application/json" \
  -d '{
    "oldEmail": "viejo@ejemplo.com",
    "newEmail": "nuevo@ejemplo.com"
  }'
```

### Exportar a CSV
```bash
curl -O http://localhost:8080/api/tesis/
# Descarga: tesis_YYYYMMDD_HHMMSS.csv
```

## 🎨 Frontend (React + TypeScript + Tailwind)

### Características

- ✅ **React 18** con TypeScript para type safety
- ✅ **Vite** como bundler (desarrollo ultra-rápido)
- ✅ **Tailwind CSS** para estilos modernos y responsive
- ✅ **Zustand** para manejo de estado (más simple que Redux)
- ✅ **React Hook Form** para formularios con validaciones
- ✅ **React Router v6** para navegación
- ✅ **Axios** para peticiones HTTP
- ✅ **Persistencia** en localStorage
- ✅ **Docker** con hot reload en desarrollo

### Flujo de Usuario

1. **Formulario Demográfico** (`/`)
   - 14 campos de información personal
   - Validaciones dinámicas con React Hook Form
   - Campos condicionales (ej: si es estudiante → mostrar carrera)
   - Datos guardados en localStorage

2. **Cuestionario** (`/survey`)
   - **Test 1 (GB)**: 30 preguntas caracterológicas (valores 1 o 9)
   - **Test 2 (PIL)**: 20 preguntas de sentido de vida (escala 1-7)
   - Navegación paso a paso con barra de progreso
   - Persistencia durante el proceso
   - Guardado automático al finalizar (POST /api/tesis/save)

3. **Confirmación** (`/complete`)
   - Mensaje de éxito con ID de encuesta
   - Opción para agregar email (opcional)
   - Botón para realizar nueva encuesta

### Desarrollo Local del Frontend

```bash
# Ir al directorio del frontend
cd tesis_front_new

# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env

# Iniciar servidor de desarrollo (puerto 4200)
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

### Variables de Entorno del Frontend

Archivo `tesis_front_new/.env`:

```env
VITE_API_URL=http://localhost:8080
```

### Estructura del Frontend

```
tesis_front_new/
├── src/
│   ├── components/        # Componentes reutilizables
│   │   ├── Layout.tsx     # Layout principal con header/footer
│   │   ├── ProgressBar.tsx # Barra de progreso animada
│   │   ├── Alert.tsx      # Alertas (info/warning/success/error)
│   │   └── Loading.tsx    # Spinner de carga
│   ├── pages/             # Páginas principales
│   │   ├── DataForm.tsx   # Formulario demográfico (14 campos)
│   │   ├── Survey.tsx     # 50 preguntas del cuestionario
│   │   └── Complete.tsx   # Pantalla de finalización
│   ├── store/             # Estado global con Zustand
│   │   └── useStore.ts
│   ├── services/          # Cliente API (Axios)
│   │   └── api.ts
│   ├── types/             # Tipos TypeScript
│   │   └── index.ts
│   ├── data/              # Datos estáticos
│   │   ├── questions.ts   # 50 preguntas (GB + PIL)
│   │   └── lists.ts       # Listas de opciones (distritos, carreras, etc)
│   ├── App.tsx            # Router principal
│   └── main.tsx           # Punto de entrada
├── Dockerfile             # Build de producción con Nginx
├── Dockerfile.dev         # Desarrollo con hot reload
├── nginx.conf             # Configuración Nginx
├── vite.config.ts         # Configuración Vite
├── tailwind.config.js     # Tema Tailwind customizado
└── package.json
```

### Scripts Disponibles (Frontend)

```bash
npm run dev         # Servidor de desarrollo (puerto 4200)
npm run build       # Build de producción
npm run preview     # Preview del build
npm run lint        # Linter de código
```

## 🔧 Desarrollo Local

### Opción 1: Docker Compose Desarrollo (Recomendado) ⚡

Usa hot reload automático dentro de Docker. Los cambios en el código se recargan instantáneamente.

```bash
# Levantar todos los servicios con hot reload
docker-compose -f docker-compose.dev.yml up --build

# Los cambios en el código se recargan automáticamente
# Edita cualquier archivo .go y verás la recarga en tiempo real
```

### Opción 2: Docker Compose Producción 🚀

Imagen optimizada sin hot reload. Para pruebas de producción.

```bash
# Levantar todos los servicios (producción)
docker-compose up --build
```

### Opción 3: Desarrollo sin Docker

```bash
# 1. Ir al directorio de la API
cd tesis_api_new

# 2. Instalar dependencias
go mod download

# 3. Copiar variables de entorno
cp .env.example .env

# 4. Editar .env (ajustar MONGODB_URI si es necesario)
nano .env

# 5. Asegurarse de que MongoDB está corriendo
docker-compose -f ../docker-compose.dev.yml up -d mongodb

# 6a. Ejecutar sin hot reload
go run cmd/api/main.go

# 6b. O con hot reload usando Air
make dev-watch

# O usar el Makefile
make run
```

### Hot Reload (Air) 🔥

El proyecto está configurado con [Air](https://github.com/cosmtrek/air) para recarga automática durante el desarrollo:

```bash
# Instalar Air (solo la primera vez)
make air-install

# O manualmente
go install github.com/cosmtrek/air@latest

# Ejecutar con hot reload
cd tesis_api_new
air -c .air.toml

# O usando el Makefile
make dev-watch
```

**Configuración**: El archivo [.air.toml](tesis_api_new/.air.toml) contiene la configuración de Air. Los cambios en archivos `.go` recargan automáticamente la aplicación.

### Variables de Entorno

Archivo `.env` en la raíz del proyecto:

```env
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=tu_password_segura
MONGO_DB_NAME=tesis
MONGO_PORT=27017

# API
API_PORT=8080
GIN_MODE=debug  # usar 'release' en producción

# Frontend
FRONTEND_PORT=4200
```

## 📁 Estructura del Proyecto

```
/
├── tesis_api_new/          # API en Go (Clean Architecture)
│   ├── cmd/api/            # Punto de entrada
│   ├── internal/
│   │   ├── core/           # Dominio + Casos de Uso
│   │   │   ├── domain/     # Entidades de negocio
│   │   │   ├── ports/      # Interfaces (contratos)
│   │   │   └── services/   # Lógica de aplicación
│   │   ├── adapters/       # Implementaciones
│   │   │   ├── handlers/   # Controllers HTTP (Gin)
│   │   │   └── repositories/ # MongoDB
│   │   └── platform/       # Infraestructura
│   ├── Dofront_new/        # Frontend React + TypeScript
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/          # Páginas (DataForm, Survey, Complete)
│   │   ├── store/          # Estado global (Zustand)
│   │   ├── services/       # Cliente API (Axios)
│   │   ├── types/          # Tipos TypeScript
│   │   └── data/           # Preguntas y listas
│   ├── Dockerfile          # Build multi-stage con Nginx
│   └── Dockerfile.dev      # Desarrollo con Vite
│
├── tesis_api/              # API TypeScript (referencia)
├── tesis-front/            # Frontend Angular (referencia)
├── docker-compose.yml      # Orquestación producción
├── docker-compose.dev.yml  # Orquestación desarrollo
├── tesis_api/              # API TypeScript (referencia)
├── tesis-front/            # Frontend
├── docker-compose.yml      # Orquestación
├── .env                    # Variables de entorno
└── README.md               # Este archivo
```

## 🧪 Testing

```bash
cd tesis_api_new
docker-compose.yml (Producción)

**Servicio MongoDB**
- **Imagen**: mongo:7.0
- **Puerto**: 27017
- **Volumen persistente**: `mongodb_data`
- **Health check**: Ping cada 10s
- **Red**: tesis_network

**Servicio tesis_api**
- **Build**: Multi-stage (Dockerfile) - imagen optimizada
- **Puerto**: 8080
- **GIN_MODE**: release (sin logs de debug)
- **Dependencia**: Espera a que MongoDB esté saludable
- **Reinicio**: unless-stopped
- **Uso**: Producción, staging, CI/CD

**Servicio tesis_frontend**
- **Build**: Multi-stage con Nginx (Dockerfile)
- **Puerto**: 80 (mapeado a 4200 en host)
- **Build**: Node 20 → npm build → Nginx Alpine
- **Tamaño**: Optimizado (~15MB)
- **Dependencia**: Espera a tesis_api
- **Uso**: Servir archivos estáticos de producción
- **Configuración**: nginx.conf con compresión gzip y cache

### docker-compose.dev.yml (Desarrollo con Hot Reload)

**Servicio MongoDB**
- **Imagen**: mongo:7.0
- **Puerto**: 27017
- **Volumen persistente**: `mongodb_data_dev` (separado de producción)
- **Health check**: Ping cada 10s
- **Red**: tesis_network_dev
- **Container**: tesis_mongodb_dev

**Servicio tesis_api**
- **Build**: Dockerfile.dev con Air instalado
- **Puerto**: 8080
- **GIN_MODE**: debug (logs detallados)
- **Volúmenes montados**:
  - `./tesis_api_new:/app` - Código fuente (hot reload)
  - `/app/bin` - Excluir binarios
  - `/app/tmp` - Excluir temporales de Air
- **Hot Reload**: Cambios detectados automáticamente
- **Container**: tesis_api_dev
- **Uso**: Desarrollo local activo

**Servicio tesis_frontend**
- **Build**: Dockerfile.dev con Vite
- **Puerto**: 4200
- **Volúmenes montados**:
  - `./tesis_front_new:/app` - Código fuente (hot reload)
  - `/app/node_modules` - Excluir dependencias
- **Hot Reload**: HMR (Hot Module Replacement) automático
- **Container**: tesis_frontend_dev
- **Uso**: Desarrollo con recarga instantánea

### Diferencias Clave

| Característica | Producción | Desarrollo |
|----------------|-----------|------------|
| **Backend Hot Reload** | ❌ No | ✅ Sí (Air) |
| **Frontend Hot Reload** | ❌ No | ✅ Sí (Vite HMR) |
| **Volúmenes de código** | ❌ No | ✅ Sí |
| **GIN_MODE** | release | debug |
| **Frontend Server** | Nginx estático | Vite dev server |
| **Tamaño Frontend** | ~15MB | ~400MB |
| **Velocidad de inicio** | Más rápido | Más lento |
| **Logs** | Mínimos | Detallados |
| **Uso de caso** | Producción, CI/CD | Desarrollo activo |

## 📚 Documentación Adicional

- [API Go - Documentación Detallada](tesis_api_new/README.md)
- [Arquitectura y Patrones](tesis_api_new/README.md#arquitectura)

## 🔒 Consideraciones de Seguridad

- En producción, cambiar todas las contraseñas por defecto
- Usar `GIN_MODE=release` en producción
- No exponer el puerto de MongoDB (27017) en producción
- Configurar CORS apropiadamente según tu frontend
- Usar HTTPS/TLS para conexiones MongoDB en producción

## 📝 Notas

- Los datos de MongoDB se persisten en el volumen `mongodb_data`
- Para reset completo: `docker-compose down -v`
- La API usa el modo `debug` de Gin por defecto (ver logs detallados)
- El CSV se genera con 57 columnas (14 userData + 50 questions + date + ID)

## 🤝 Contribuir

1. Fork el proyecto
2. Crear una rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto es parte de una tesis de investigación.
