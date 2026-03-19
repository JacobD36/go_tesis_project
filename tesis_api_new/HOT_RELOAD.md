# Hot Reload - Guía de Desarrollo

Esta guía explica cómo utilizar el hot reload (recarga automática) durante el desarrollo de la API.

## 🔥 ¿Qué es Hot Reload?

Hot reload es una funcionalidad que detecta cambios en el código fuente y reinicia automáticamente la aplicación sin que tú tengas que hacerlo manualmente. Esto acelera significativamente el ciclo de desarrollo.

## 🛠️ Herramientas Utilizadas

### Air
[Air](https://github.com/cosmtrek/air) es una herramienta de live reload para aplicaciones Go. Es rápida, liviana y fácil de configurar.

## 📦 Instalación

### Opción 1: Usando el Makefile

```bash
cd tesis_api_new
make air-install
```

### Opción 2: Instalación manual

```bash
go install github.com/cosmtrek/air@latest
```

Verifica la instalación:
```bash
air -v
```

## 🚀 Uso

### Desarrollo Local (sin Docker)

```bash
cd tesis_api_new

# Método 1: Usando el Makefile
make dev-watch

# Método 2: Usando Air directamente
air -c .air.toml

# Método 3: Sin especificar archivo de configuración (busca .air.toml automáticamente)
air
```

### Desarrollo con Docker

El proyecto tiene **dos archivos docker-compose**:

#### 1. docker-compose.dev.yml (Desarrollo con Hot Reload) 🔥

```bash
# Desde la raíz del proyecto
cd ..
docker-compose -f docker-compose.dev.yml up --build

# O con el Makefile desde tesis_api_new
cd tesis_api_new
make docker-dev-up

# Ver logs
make docker-dev-logs

# Detener
make docker-dev-down
```

**Características:**
- ✅ Hot reload con Air integrado
- ✅ Código fuente montado como volumen
- ✅ GIN_MODE=debug (logs detallados)
- ✅ Volúmenes separados (mongodb_data_dev)
- ✅ Ideal para desarrollo activo

#### 2. docker-compose.yml (Producción) 🚀

```bash
# Desde la raíz del proyecto
cd ..
docker-compose up --build

# O con el Makefile desde tesis_api_new
cd tesis_api_new
make docker-prod
```

**Características:**
- ❌ Sin hot reload (imagen optimizada)
- ❌ Código no montado (compilado en la imagen)
- ✅ GIN_MODE=release
- ✅ Multi-stage build
- ✅ Imagen pequeña (~20MB)
- ✅ Ideal para producción/staging

### Recomendación

Usa `docker-compose.dev.yml` durante el desarrollo para aprovechar el hot reload. Cambia a `docker-compose.yml` cuando vayas a desplegar en producción o necesites probar la imagen optimizada.

## ⚙️ Configuración

El archivo `.air.toml` contiene la configuración de Air:

```toml
root = "."
tmp_dir = "tmp"

[build]
  cmd = "go build -o ./tmp/main cmd/api/main.go"
  bin = "./tmp/main"
  include_ext = ["go", "tpl", "tmpl", "html"]
  exclude_dir = ["assets", "tmp", "vendor", "test", "bin"]
  delay = 1000  # Espera 1 segundo después del último cambio
```

### Parámetros importantes:

- **cmd**: Comando para compilar la aplicación
- **bin**: Ubicación del binario compilado
- **include_ext**: Extensiones de archivo que disparan la recarga
- **exclude_dir**: Directorios que se ignoran
- **delay**: Tiempo de espera (ms) después del último cambio antes de recompilar

## 📝 Ejemplos de Uso

### Ejemplo 1: Modificar un handler

1. Inicia la aplicación con hot reload:
   ```bash
   make dev-watch
   ```

2. Edita el archivo `internal/adapters/handlers/tesis_handler.go`

3. Guarda el archivo (Ctrl+S o Cmd+S)

4. Observa la terminal: Air detectará el cambio, recompilará y reiniciará automáticamente

### Ejemplo 2: Agregar una nueva ruta

1. Con Air ejecutándose, edita `cmd/api/main.go`

2. Agrega una nueva ruta:
   ```go
   router.GET("/api/test", func(c *gin.Context) {
       c.JSON(200, gin.H{"message": "Test endpoint"})
   })
   ```

3. Guarda el archivo

4. La aplicación se recarga automáticamente

5. Prueba el endpoint:
   ```bash
   curl http://localhost:8080/api/test
   ```

## 🐛 Troubleshooting

### Air no detecta cambios

**Solución 1**: Verifica que los archivos no estén en directorios excluidos
```bash
# Revisa la configuración en .air.toml
cat .air.toml | grep exclude_dir
```

**Solución 2**: Aumenta el delay si los cambios son muy rápidos
```toml
[build]
  delay = 2000  # Aumentar a 2 segundos
```

### Errores de compilación

Air muestra los errores de compilación en tiempo real. Si hay errores:

1. Revisa el log en la terminal
2. Corrige los errores en tu editor
3. Guarda el archivo
4. Air intentará recompilar automáticamente

### El puerto ya está en uso

Si ves un error como "bind: address already in use":

```bash
# Encuentra el proceso usando el puerto 8080
lsof -i :8080

# Mata el proceso
kill -9 <PID>

# O cambia el puerto en el .env
PORT=8081
```

### Hot reload no funciona en Docker

**Problema**: Usaste `docker-compose.yml` en lugar de `docker-compose.dev.yml`

**Solución 1**: Usa el archivo correcto para desarrollo

```bash
# Incorrecto (producción, sin hot reload)
docker-compose up

# Correcto (desarrollo, con hot reload)
docker-compose -f docker-compose.dev.yml up --build
```

**Solución 2**: Verifica que los volúmenes estén montados correctamente

```bash
# Verifica los volúmenes
docker-compose -f docker-compose.dev.yml config | grep volumes -A 5

# Debe mostrar:
# volumes:
#   - ./tesis_api_new:/app
#   - /app/bin
```

**Solución 3**: Reconstruye el contenedor

```bash
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml up --build --force-recreate
```

## 📊 Comparación: Con vs Sin Hot Reload

| Aspecto | Sin Hot Reload | Con Hot Reload |
|---------|---------------|----------------|
| **Tiempo de desarrollo** | Más lento | Más rápido |
| **Productividad** | Baja | Alta |
| **Flujo de trabajo** | Manual | Automático |
| **Errores olvidados** | Comunes | Raros |
| **Feedback** | Lento | Inmediato |

## 🎯 Mejores Prácticas

1. **Siempre usa hot reload en desarrollo**: Aumenta la productividad significativamente

2. **No uses hot reload en producción**: En producción usa el binario compilado

3. **Guarda frecuentemente**: Air solo detecta cambios en archivos guardados

4. **Revisa los logs**: Air muestra información útil sobre recompilaciones

5. **Usa GIN_MODE=debug**: En desarrollo para ver logs detallados

6. **Excluye pruebas**: Los archivos `*_test.go` están excluidos por defecto

## 🔄 Workflow Recomendado

### Desarrollo Local (sin Docker)

```bash
# 1. Inicia MongoDB en modo desarrollo
cd ..
docker-compose -f docker-compose.dev.yml up -d mongodb
cd tesis_api_new

# 2. Inicia la API con hot reload
make dev-watch

# 3. Desarrolla normalmente
# - Edita código
# - Guarda archivos
# - Prueba endpoints
# - Repite

# 4. Los logs aparecen automáticamente en la terminal
# 5. Los errores se muestran inmediatamente
# 6. No necesitas reiniciar manualmente
```

### Desarrollo con Docker (Recomendado)

```bash
# 1. Inicia todos los servicios con hot reload
cd ..
docker-compose -f docker-compose.dev.yml up --build

# 2. Desarrolla normalmente
# - Todo funciona igual que en local
# - Los cambios se detectan automáticamente
# - MongoDB y API en red aislada

# 3. Ver logs en tiempo real
docker-compose -f docker-compose.dev.yml logs -f tesis_api

# 4. Detener cuando termines
docker-compose -f docker-compose.dev.yml down
```

## 📚 Recursos Adicionales

- [Documentación oficial de Air](https://github.com/cosmtrek/air)
- [Configuración avanzada de .air.toml](https://github.com/cosmtrek/air/blob/master/air_example.toml)
- [Alternatives to Air](https://github.com/cosmtrek/air#alternatives)

## ⚡ Tip Pro

Combina Air con `entr` para recargar también cuando cambien archivos de configuración:

```bash
# Recarga automática cuando .env cambie
ls .env | entr -r make dev-watch
```

## 🎬 Demo Rápido

```bash
# Terminal 1: Inicia la API con hot reload
cd tesis_api_new && make dev-watch

# Terminal 2: Prueba la API
curl http://localhost:8080/health

# Terminal 3: Edita un archivo
echo '// Comentario de prueba' >> internal/adapters/handlers/tesis_handler.go

# Observa Terminal 1: Air detecta el cambio y recarga automáticamente
```

---

**¡Disfruta del desarrollo rápido con hot reload!** 🚀
