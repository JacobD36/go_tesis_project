# 🚀 Quick Start - Tesis API

Guía rápida para iniciar el proyecto según tu necesidad.

## 🔥 Desarrollo (con Hot Reload)

**Usa esto durante el desarrollo activo. Los cambios se recargan automáticamente.**

```bash
# 1. Configurar variables de entorno
cp .env.example .env

# 2. Iniciar servicios
docker-compose -f docker-compose.dev.yml up --build

# 3. ¡Listo! Edita código y verás los cambios automáticamente
# API: http://localhost:8080
# MongoDB: localhost:27017
```

**Detener:**
```bash
docker-compose -f docker-compose.dev.yml down
```

## 🚀 Producción (Optimizado)

**Usa esto para pruebas de producción o deployment real.**

```bash
# 1. Configurar variables de entorno
cp .env.example .env

# 2. Iniciar servicios
docker-compose up -d

# 3. Verificar
curl http://localhost:8080/health
```

**Detener:**
```bash
docker-compose down
```

## 📝 Variables de Entorno

Edita el archivo `.env`:

```env
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=cambiar_en_produccion
MONGO_DB_NAME=tesis
MONGO_PORT=27017

# API
API_PORT=8080
GIN_MODE=debug  # 'debug' desarrollo, 'release' producción
```

## 🧪 Probar la API

### Health Check
```bash
curl http://localhost:8080/health
```

### Guardar Encuesta
```bash
curl -X POST http://localhost:8080/api/tesis/save \
  -H "Content-Type: application/json" \
  -d '{
    "userData": {
      "email": "test@example.com",
      "age": 25,
      "gender": "Masculino",
      "university": "Universidad Nacional",
      "career": "Ingeniería",
      "semester": "8vo",
      "district": "Lima",
      "hasChildren": "No",
      "isWorking": "Si",
      "position": "Desarrollador",
      "department": "TI"
    },
    "questionsData": [
      {"questionNumber": 1, "questionType": "GB", "answer": 5},
      {"questionNumber": 2, "questionType": "GB", "answer": 4}
    ]
  }'
```

### Exportar CSV
```bash
curl -O http://localhost:8080/api/tesis/
```

## 🔧 Comandos Útiles

### Ver logs en tiempo real
```bash
# Desarrollo
docker-compose -f docker-compose.dev.yml logs -f

# Producción
docker-compose logs -f
```

### Reiniciar solo la API
```bash
# Desarrollo
docker-compose -f docker-compose.dev.yml restart tesis_api

# Producción
docker-compose restart tesis_api
```

### Limpiar todo (incluye datos)
```bash
# Desarrollo
docker-compose -f docker-compose.dev.yml down -v

# Producción
docker-compose down -v
```

## 🎯 ¿Qué Archivo Usar?

| Situación | Archivo | Comando |
|-----------|---------|---------|
| Desarrollo activo | `docker-compose.dev.yml` | `docker-compose -f docker-compose.dev.yml up` |
| Testing local | `docker-compose.dev.yml` | `docker-compose -f docker-compose.dev.yml up` |
| Prueba de producción | `docker-compose.yml` | `docker-compose up` |
| Deployment | `docker-compose.yml` | `docker-compose up -d` |

## 📚 Documentación Completa

- [README.md](README.md) - Documentación completa del proyecto
- [DOCKER_COMPOSE_GUIDE.md](DOCKER_COMPOSE_GUIDE.md) - Guía detallada de docker-compose
- [tesis_api_new/README.md](tesis_api_new/README.md) - Documentación de la API
- [tesis_api_new/HOT_RELOAD.md](tesis_api_new/HOT_RELOAD.md) - Guía de hot reload

## ❓ Problemas Comunes

### Puerto ya en uso
```bash
# Encuentra el proceso
lsof -i :8080

# Mata el proceso
kill -9 <PID>

# O cambia el puerto en .env
API_PORT=8081
```

### Hot reload no funciona
```bash
# Asegúrate de usar el archivo correcto
docker-compose -f docker-compose.dev.yml up --build

# No: docker-compose up (este es producción)
```

### Cambios no se reflejan
```bash
# Reconstruir todo
docker-compose -f docker-compose.dev.yml up --build --force-recreate
```

---

**🎉 ¡Listo! Ya puedes empezar a desarrollar.**

Para más detalles, consulta la [documentación completa](README.md).
