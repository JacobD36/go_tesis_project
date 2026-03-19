# Tesis API - Go Implementation

API REST para gestión de cuestionarios de tesis desarrollada en **Go** siguiendo **Clean Architecture**, **Arquitectura Hexagonal** y **Domain-Driven Design (DDD)**.

## 📋 Características

- ✅ Clean Architecture con separación de responsabilidades
- ✅ Arquitectura Hexagonal (puertos y adaptadores)
- ✅ Domain-Driven Design
- ✅ MongoDB para persistencia
- ✅ API REST con Gin Framework
- ✅ Exportación de datos a CSV
- ✅ CORS configurado
- ✅ Graceful shutdown
- ✅ Logging estructurado
- ✅ Hot Reload para desarrollo (Air)
- ✅ Docker support con Dockerfile.dev

## 🏗️ Estructura del Proyecto

```
tesis_api_new/
├── cmd/
│   └── api/
│       └── main.go                    # Punto de entrada, inyección de dependencias
├── internal/
│   ├── core/                          # Capa de dominio (independiente)
│   │   ├── domain/                    # Entidades, value objects
│   │   │   ├── tesis.go              # Entidad Tesis
│   │   │   └── errors.go             # Errores de dominio
│   │   ├── ports/                     # Interfaces (contratos)
│   │   │   └── repositories/
│   │   │       └── tesis_repository.go
│   │   └── services/                  # Casos de uso
│   │       └── tesis_service.go
│   ├── adapters/                      # Implementaciones concretas
│   │   ├── handlers/                  # Controladores HTTP
│   │   │   ├── dto.go                # DTOs para API
│   │   │   └── tesis_handler.go
│   │   └── repositories/              # Repositorios concretos
│   │       └── mongo_tesis_repository.go
│   └── platform/                      # Configuraciones e infraestructura
│       ├── config/                    # Configuración
│       │   └── config.go
│       ├── db/                        # Conexión a base de datos
│       │   └── mongodb.go
│       └── logger/                    # Logger
│           └── logger.go
├── .env                               # Variables de entorno (no commitear)
├── .env.example                       # Ejemplo de variables de entorno
├── .gitignore
├── go.mod
├── go.sum
├── Makefile
└── README.md
```

## 🚀 Instalación y Uso

### Prerequisitos

- Go 1.21 o superior
- Docker y Docker Compose (para MongoDB)
- Make (opcional, pero recomendado)

### 1. Clonar y configurar

```bash
cd tesis_api_new

# Copiar archivo de ejemplo
cp .env.example .env

# Instalar dependencias
make install
# o manualmente: go mod download
```

### 2. Levantar MongoDB

```bash
# Opción A: Solo MongoDB (desarrollo local)
cd ..
docker-compose -f docker-compose.dev.yml up -d mongodb
cd tesis_api_new

# Opción B: Solo MongoDB (producción)
cd ..
docker-compose up -d mongodb
cd tesis_api_new

# O usando el Makefile
make docker-up  # Producción
```

### 3. Ejecutar la aplicación

#### Opción A: Sin Hot Reload

```bash
make run
# o manualmente: go run cmd/api/main.go
```

#### Opción B: Con Hot Reload (Recomendado para desarrollo) 🔥

```bash
# Instalar Air (solo la primera vez)
make air-install

# Ejecutar con hot reload
make dev-watch
```

**Hot Reload con Air**: Los cambios en archivos `.go` se detectan automáticamente y la aplicación se recarga sin necesidad de reiniciarla manualmente. Configurado en [.air.toml](.air.toml).

#### Opción C: Con Docker (Hot Reload incluido)

```bash
# Desde la raíz del proyecto

# Desarrollo con hot reload
cd ..
docker-compose -f docker-compose.dev.yml up --build

# Producción (sin hot reload)
cd ..
docker-compose up --build

# Los cambios en el código se recargan automáticamente (solo en modo dev)
```

La API estará disponible en `http://localhost:8080`

### 4. Compilar para producción

```bash
make build
# Ejecutar el binario
./bin/api
```

## 📡 Endpoints de la API

### POST /api/tesis/save
Guarda un nuevo cuestionario.

**Request:**
```json
{
  "user": {
    "edad": 25,
    "genero": "MASCULINO",
    "distrito": "LIMA",
    "es_estudiante": "SI",
    "carrera": "INGENIERIA DE SISTEMAS",
    "ciclo": "8",
    "tiene_hijos": "NO",
    "esta_laborando": "SI",
    "puesto": "DESARROLLADOR",
    "dependencia": "TI",
    "grado_padre": "SECUNDARIA",
    "grado_madre": "UNIVERSITARIA",
    "email": "",
    "auth": false
  },
  "data": [
    {"id": 1, "num": 1, "value": 5},
    {"id": 2, "num": 2, "value": 4}
  ]
}
```

**Response:** `201 Created`
```json
{
  "uid": "507f1f77bcf86cd799439011",
  "user": {...},
  "data": [...],
  "createdAt": "2026-03-18T10:30:00Z"
}
```

### PUT /api/tesis/update
Actualiza el email de un cuestionario.

**Request:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "usuario@ejemplo.com",
  "auth": true
}
```

**Response:** `200 OK`

### GET /api/tesis
Exporta todos los cuestionarios a CSV.

**Response:** Archivo CSV descargable

### GET /health
Healthcheck de la aplicación.

**Response:**
```json
{
  "message": "API is running",
  "database": "connected"
}
```

## 📮 Probando la API con Postman

Este proyecto incluye una colección completa de Postman para facilitar las pruebas de la API.

### Archivos Incluidos

- **Tesis_API.postman_collection.json**: Colección con los 4 endpoints documentados
- **Tesis_API.postman_environment.json**: Variables de entorno (base_url, tesis_id)
- **POSTMAN_GUIDE.md**: Guía completa de uso

### Importar en Postman

1. Abre Postman
2. Click en **Import** → Selecciona `Tesis_API.postman_collection.json`
3. Import → Selecciona `Tesis_API.postman_environment.json`
4. Activa el environment "Tesis API - Environment" desde el dropdown superior

### Características de la Colección

- ✅ Tests automáticos para cada endpoint
- ✅ Variables de entorno preconfiguradas
- ✅ Captura automática del `tesis_id` al crear una encuesta
- ✅ Ejemplos de requests con datos completos (50 preguntas)
- ✅ Ejemplos de responses (éxito y errores)
- ✅ Documentación detallada de cada endpoint

### Flujo de Trabajo

```bash
1. Health Check → Verifica que la API esté disponible
2. POST /save   → Crea encuesta (captura automáticamente el tesis_id)
3. PUT /update  → Actualiza email (usa el tesis_id capturado)
4. GET /        → Exporta CSV con todas las encuestas
```

Para más detalles, consulta la [Guía de Postman](POSTMAN_GUIDE.md).

## 🛠️ Comandos Disponibles (Makefile)

```bash
make help            # Muestra todos los comandos disponibles
make install         # Instala dependencias
make air-install     # Instala Air para hot reload
make build           # Compila la aplicación
make run             # Ejecuta la aplicación
make dev-watch       # Ejecuta con hot reload (Air)
make test            # Ejecuta los tests
make clean           # Limpia archivos generados

# Docker Producción
make docker-up       # Levanta MongoDB (producción)
make docker-down     # Detiene servicios (producción)
make docker-logs     # Muestra logs (producción)
make docker-prod     # Levanta todos los servicios (producción)

# Docker Desarrollo
make docker-dev-up   # Levanta servicios con hot reload
make docker-dev-down # Detiene servicios (desarrollo)
make docker-dev-logs # Muestra logs (desarrollo)

make dev             # Levanta MongoDB y ejecuta la app
make fmt  an         # Limpia archivos generados
make docker-up     # Levanta MongoDB
make docker-down   # Detiene MongoDB
make docker-logs   # Muestra logs de Docker
make docker-dev    # Levanta todos los servicios con hot reload
make dev           # Levanta MongoDB y ejecuta la app
make fmt           # Formatea el código
```

## 🔧 Configuración

Las variables de entorno se configuran en el archivo `.env`:

```env
# Application
PORT=8080
GIN_MODE=debug  # debug o release

# MongoDB
MONGODB_URI=mongodb://admin:admin123@localhost:27017
MONGODB_NAME=tesis
```

## 🏛️ Principios Arquitectónicos

Esta API sigue estrictamente las siguientes reglas:

1. **Independencia de capas**: El dominio NO depende de infraestructura
2. **Inversión de dependencias**: Las capas externas dependen de las internas
3. **Separación de responsabilidades**: Cada archivo tiene una única responsabilidad
4. **Casos de uso como orquestadores**: No contienen lógica de infraestructura
5. **Puertos (interfaces)**: Contratos definidos en `core/ports`
6. **Adaptadores**: Implementaciones concretas de los puertos

## 📦 Dependencias Principales

- **gin-gonic/gin**: Framework web HTTP
- **mongo-driver**: Cliente oficial de MongoDB
- **godotenv**: Carga de variables de entorno
- **gin-contrib/cors**: Middleware CORS

## 🧪 Testing

```bash
make test
# o manualmente: go test -v ./...
```

## 📝 Notas de Desarrollo

- El código sigue las convenciones de Go
- Los errores se manejan explícitamente
- No se usan variables globales para dependencias
- La inyección de dependencias se hace en `main.go`
- Los DTOs están separados de las entidades de dominio

## 📄 Licencia

Este proyecto es parte de una tesis académica.
