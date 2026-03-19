# Docker Compose - Guía de Uso

Este proyecto incluye **dos archivos docker-compose** para diferentes entornos:

## 📁 Archivos

- **docker-compose.yml** - Para producción y staging
- **docker-compose.dev.yml** - Para desarrollo con hot reload

## 🔥 docker-compose.dev.yml (Desarrollo)

### Cuándo usar
- ✅ Durante el desarrollo activo
- ✅ Cuando necesitas hot reload
- ✅ Para ver logs detallados de debug
- ✅ Testing local con cambios frecuentes

### Características
```yaml
Características principales:
├── Hot Reload: ✅ Sí (Air integrado)
├── Código montado: ✅ Como volumen
├── GIN_MODE: debug
├── Tamaño imagen: ~300MB (incluye Go, Air, herramientas)
├── Inicio: ~10-15 segundos
├── Base de datos: mongodb_data_dev (separada)
├── Red: tesis_network_dev
└── Containers: tesis_api_dev, tesis_mongodb_dev
```

### Uso

```bash
# Iniciar servicios
docker-compose -f docker-compose.dev.yml up --build

# Ver logs
docker-compose -f docker-compose.dev.yml logs -f

# Detener servicios
docker-compose -f docker-compose.dev.yml down

# Reiniciar solo la API
docker-compose -f docker-compose.dev.yml restart tesis_api

# Reconstruir todo
docker-compose -f docker-compose.dev.yml up --build --force-recreate
```

### Con Makefile (desde tesis_api_new/)

```bash
make docker-dev-up      # Iniciar
make docker-dev-logs    # Ver logs
make docker-dev-down    # Detener
```

### Estructura de volúmenes

```yaml
volumes:
  - ./tesis_api_new:/app    # Código fuente (hot reload)
  - /app/bin                # Excluir binarios
  - /app/tmp                # Excluir temporales de Air
```

**Resultado**: Cualquier cambio en archivos `.go` recarga automáticamente la aplicación.

## 🚀 docker-compose.yml (Producción)

### Cuándo usar
- ✅ Para despliegues de producción
- ✅ En entornos de staging
- ✅ Para CI/CD pipelines
- ✅ Testing de imagen optimizada

### Características
```yaml
Características principales:
├── Hot Reload: ❌ No
├── Código montado: ❌ Compilado en imagen
├── GIN_MODE: release
├── Tamaño imagen: ~20MB (multi-stage build)
├── Inicio: ~2-3 segundos
├── Base de datos: mongodb_data (producción)
├── Red: tesis_network
└── Containers: tesis_api, tesis_mongodb
```

### Uso

```bash
# Iniciar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Actualizar solo la API
docker-compose up -d --build tesis_api

# Reconstruir todo
docker-compose up --build --force-recreate
```

### Con Makefile (desde tesis_api_new/)

```bash
make docker-up       # Iniciar MongoDB
make docker-prod     # Iniciar todo
make docker-logs     # Ver logs
make docker-down     # Detener
```

### Dockerfile (Multi-stage build)

```dockerfile
# Stage 1: Build
FROM golang:1.21-alpine AS builder
# Compila la aplicación

# Stage 2: Runtime
FROM alpine:latest
# Solo el binario, sin Go ni código fuente
```

**Resultado**: Imagen ligera y optimizada para producción.

## 📊 Comparación Detallada

| Aspecto | docker-compose.dev.yml | docker-compose.yml |
|---------|------------------------|-------------------|
| **Propósito** | Desarrollo | Producción |
| **Hot Reload** | ✅ Sí | ❌ No |
| **Dockerfile** | Dockerfile.dev | Dockerfile |
| **GIN_MODE** | debug | release |
| **Tamaño imagen** | ~300 MB | ~20 MB |
| **Tiempo inicio** | 10-15 seg | 2-3 seg |
| **Volúmenes código** | ✅ Montados | ❌ No |
| **Logs detallados** | ✅ Sí | ❌ Mínimos |
| **Air instalado** | ✅ Sí | ❌ No |
| **Go en imagen** | ✅ Sí | ❌ No |
| **Código fuente** | ✅ Visible | ❌ No incluido |
| **Reinicio automático** | ✅ Sí | ⚠️ Manual |
| **BD volumen** | mongodb_data_dev | mongodb_data |
| **Red Docker** | tesis_network_dev | tesis_network |
| **Prefijo containers** | _dev | (sin sufijo) |

## 🎯 Flujo de Trabajo Recomendado

### 1. Desarrollo Inicial

```bash
# Usa el archivo de desarrollo
docker-compose -f docker-compose.dev.yml up --build

# Desarrolla con hot reload activado
# Los cambios se reflejan automáticamente
```

### 2. Testing de Producción

```bash
# Detén desarrollo
docker-compose -f docker-compose.dev.yml down

# Inicia producción
docker-compose up --build

# Prueba la imagen optimizada
curl http://localhost:8080/health
```

### 3. Deployment

```bash
# En producción, usa docker-compose.yml
docker-compose up -d

# O mejor aún, usa orquestadores como Kubernetes, Docker Swarm
```

## 🔧 Configuración de Variables

Ambos archivos usan el mismo `.env`:

```env
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=tu_password_segura
MONGO_DB_NAME=tesis
MONGO_PORT=27017

# API
API_PORT=8080
GIN_MODE=debug  # Cambiar a 'release' en producción
```

**Nota**: `GIN_MODE` se sobrescribe en cada docker-compose según el entorno.

## 🐛 Troubleshooting

### Conflicto de puertos

**Problema**: No puedes ejecutar ambos docker-compose al mismo tiempo en los mismos puertos.

**Solución**:
```bash
# Detén uno antes de iniciar el otro
docker-compose -f docker-compose.dev.yml down
docker-compose up
```

### Datos compartidos entre entornos

**Problema**: Quieres que desarrollo y producción usen la misma base de datos.

**Solución**: Edita `docker-compose.dev.yml` y cambia el volumen:
```yaml
volumes:
  - mongodb_data:/data/db  # Usa el mismo volumen que producción
```

### Hot reload no funciona

**Problema**: Los cambios no se detectan en `docker-compose.dev.yml`.

**Verificación**:
```bash
# 1. Verifica que usas el archivo correcto
docker-compose -f docker-compose.dev.yml ps

# 2. Verifica los volúmenes
docker inspect tesis_api_dev | grep -A 10 Mounts

# 3. Reconstruye
docker-compose -f docker-compose.dev.yml up --build --force-recreate
```

### Imagen muy grande en producción

**Problema**: La imagen de producción es muy grande.

**Causa**: Probablemente estás usando `docker-compose.dev.yml` o `Dockerfile.dev`.

**Solución**:
```bash
# Asegúrate de usar el correcto
docker-compose up --build

# Verifica el tamaño
docker images | grep tesis_api
```

## 📚 Comandos Rápidos

### Desarrollo
```bash
# Iniciar
docker-compose -f docker-compose.dev.yml up

# En background
docker-compose -f docker-compose.dev.yml up -d

# Ver logs en tiempo real
docker-compose -f docker-compose.dev.yml logs -f tesis_api

# Detener
docker-compose -f docker-compose.dev.yml down

# Limpiar todo (incluye volúmenes)
docker-compose -f docker-compose.dev.yml down -v
```

### Producción
```bash
# Iniciar
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down

# Limpiar todo
docker-compose down -v
```

## 🎓 Mejores Prácticas

### Durante el desarrollo
1. ✅ Usa `docker-compose.dev.yml`
2. ✅ Mantén el servicio corriendo mientras desarrollas
3. ✅ Edita código, guarda y observa la recarga automática
4. ✅ Usa `GIN_MODE=debug` para logs detallados

### Antes de producción
1. ✅ Prueba con `docker-compose.yml` localmente
2. ✅ Verifica el tamaño de la imagen (`docker images`)
3. ✅ Confirma que `GIN_MODE=release`
4. ✅ Realiza pruebas de carga y performance

### En producción
1. ✅ Usa `docker-compose.yml` (o mejor: orquestador)
2. ✅ Configura límites de recursos (CPU, memoria)
3. ✅ Implementa healthchecks
4. ✅ Usa volúmenes persistentes para MongoDB
5. ✅ No expongas MongoDB al exterior
6. ✅ Usa secretos para credenciales (Docker Secrets, Vault)

## 🔄 Migración de Desarrollo a Producción

```bash
# 1. Desarrollo completo
docker-compose -f docker-compose.dev.yml up

# 2. Testing local de producción
docker-compose -f docker-compose.dev.yml down
docker-compose up --build

# 3. Verificación
curl http://localhost:8080/health
curl http://localhost:8080/api/tesis/

# 4. Deploy remoto
# Copia docker-compose.yml y .env al servidor
# En el servidor:
docker-compose up -d
```

---

**Consejo**: Mantén ambos archivos actualizados. Los cambios en servicios, puertos o variables deben reflejarse en ambos según corresponda.
