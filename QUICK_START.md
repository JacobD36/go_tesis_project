# 🚀 Instrucciones de Inicio Rápido

## Stack Completo: MongoDB + API Go + Frontend React

### 📦 Prerequisitos

```bash
# Verificar que Docker esté instalado
docker --version
docker-compose --version
```

### ⚡ Inicio Rápido (Desarrollo)

```bash
# 1. Clonar variables de entorno
cp .env.example .env

# 2. Iniciar todos los servicios con hot reload
docker-compose -f docker-compose.dev.yml up --build

# 3. Esperar a que todos los servicios estén listos (30-60 segundos)

# 4. Acceder a la aplicación:
# Frontend: http://localhost:4200
# API: http://localhost:8080
# API Health: http://localhost:8080/health
```

### 🔥 Hot Reload Activado

Una vez iniciado, los cambios se recargan automáticamente:

- **Frontend**: Edita archivos en `tesis_front_new/src/` → HMR instantáneo
- **Backend**: Edita archivos `.go` en `tesis_api_new/` → Air recarga en ~2s
- **No necesitas reiniciar contenedores**

### 🛑 Detener Servicios

```bash
# Detener sin eliminar datos
docker-compose -f docker-compose.dev.yml down

# Detener y eliminar volúmenes (BORRA BASE DE DATOS)
docker-compose -f docker-compose.dev.yml down -v
```

### 🔍 Ver Logs

```bash
# Todos los servicios
docker-compose -f docker-compose.dev.yml logs -f

# Solo frontend
docker-compose -f docker-compose.dev.yml logs -f tesis_frontend

# Solo API
docker-compose -f docker-compose.dev.yml logs -f tesis_api

# Solo MongoDB
docker-compose -f docker-compose.dev.yml logs -f mongodb
```

### 🐛 Troubleshooting

#### El frontend no carga
```bash
# Ver logs del frontend
docker-compose -f docker-compose.dev.yml logs tesis_frontend

# Reconstruir el frontend
docker-compose -f docker-compose.dev.yml up --build tesis_frontend
```

#### La API no responde
```bash
# Ver logs de la API
docker-compose -f docker-compose.dev.yml logs tesis_api

# Verificar health check
curl http://localhost:8080/health

# Reconstruir la API
docker-compose -f docker-compose.dev.yml up --build tesis_api
```

#### MongoDB no inicia
```bash
# Ver logs de MongoDB
docker-compose -f docker-compose.dev.yml logs mongodb

# Reset completo (BORRA DATOS)
docker-compose -f docker-compose.dev.yml down -v
docker-compose -f docker-compose.dev.yml up mongodb
```

#### Puertos ocupados
```bash
# Verificar qué está usando el puerto
lsof -i :4200  # Frontend
lsof -i :8080  # API
lsof -i :27017 # MongoDB

# Matar proceso
kill -9 <PID>
```

### 📊 Servicios Individuales

```bash
# Solo MongoDB
docker-compose -f docker-compose.dev.yml up mongodb

# Solo API (requiere MongoDB)
docker-compose -f docker-compose.dev.yml up tesis_api

# Solo Frontend (requiere API)
docker-compose -f docker-compose.dev.yml up tesis_frontend
```

### 🔄 Reiniciar un Servicio

```bash
# Reiniciar frontend
docker-compose -f docker-compose.dev.yml restart tesis_frontend

# Reiniciar API
docker-compose -f docker-compose.dev.yml restart tesis_api

# Reiniciar MongoDB
docker-compose -f docker-compose.dev.yml restart mongodb
```

### 🏗️ Reconstruir Servicios

```bash
# Reconstruir todo
docker-compose -f docker-compose.dev.yml up --build

# Reconstruir solo frontend
docker-compose -f docker-compose.dev.yml up --build tesis_frontend

# Reconstruir solo API
docker-compose -f docker-compose.dev.yml up --build tesis_api

# Forzar reconstrucción desde cero
docker-compose -f docker-compose.dev.yml build --no-cache
```

### 📁 Desarrollo sin Docker

#### Frontend
```bash
cd tesis_front_new
npm install
cp .env.example .env
npm run dev
# http://localhost:4200
```

#### API
```bash
cd tesis_api_new
go mod download
cp .env.example .env
# Editar MONGODB_URI en .env
go run cmd/api/main.go
# http://localhost:8080
```

#### MongoDB
```bash
docker run -d \
  --name mongo \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:7.0
```

### 🚀 Modo Producción

```bash
# 1. Clonar variables de entorno
cp .env.example .env

# 2. Editar .env (cambiar passwords)
nano .env

# 3. Iniciar servicios optimizados
docker-compose up -d

# 4. Verificar estado
docker-compose ps

# 5. Ver logs
docker-compose logs -f
```

### 🧪 Probar la Aplicación

```bash
# 1. Health check de la API
curl http://localhost:8080/health

# 2. Abrir frontend en navegador
open http://localhost:4200

# 3. Completar formulario demográfico

# 4. Responder 50 preguntas del cuestionario

# 5. Verificar en MongoDB
docker exec -it tesis_mongodb_dev mongosh -u admin -p admin123
> use tesis
> db.tesis.find().pretty()
> exit
```

### 🎯 Flujo de Desarrollo Típico

```bash
# 1. Iniciar servicios
docker-compose -f docker-compose.dev.yml up -d

# 2. Ver logs en tiempo real
docker-compose -f docker-compose.dev.yml logs -f

# 3. Editar código (frontend o backend)
# Los cambios se recargan automáticamente

# 4. Probar en http://localhost:4200

# 5. Al terminar
docker-compose -f docker-compose.dev.yml down
```

### 📚 URLs Importantes

| Servicio | URL | Descripción |
|----------|-----|-------------|
| Frontend | http://localhost:4200 | Aplicación React |
| API | http://localhost:8080 | API REST |
| Health | http://localhost:8080/health | Estado de la API |
| MongoDB | mongodb://localhost:27017 | Base de datos |

### 🔑 Credenciales por Defecto

```
MongoDB:
  Usuario: admin
  Password: admin123
  DB: tesis

⚠️ CAMBIAR EN PRODUCCIÓN
```

### 💡 Tips

- **Hot reload no funciona**: Verifica que los volúmenes estén montados correctamente
- **Cambios en package.json**: Reconstruir el frontend (`--build`)
- **Cambios en go.mod**: Reconstruir la API (`--build`)
- **Error de permisos**: `sudo chown -R $USER:$USER .`
- **Limpiar todo**: `docker system prune -a --volumes` (⚠️ BORRA TODO)

---

**¿Listo para empezar?** 🎉

```bash
docker-compose -f docker-compose.dev.yml up --build
```
