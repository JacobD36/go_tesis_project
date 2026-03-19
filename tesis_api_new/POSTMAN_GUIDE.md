# Guía de Uso - Colección de Postman

## Descripción
Esta guía explica cómo usar la colección de Postman para interactuar con la API de Tesis.

## Archivos Incluidos

- **Tesis_API.postman_collection.json**: Colección completa con los 4 endpoints
- **Tesis_API.postman_environment.json**: Variables de entorno (base_url, tesis_id)

## Instalación

### 1. Importar la Colección

1. Abre Postman
2. Click en **Import** (esquina superior izquierda)
3. Arrastra el archivo `Tesis_API.postman_collection.json` o selecciona **Choose Files**
4. Click en **Import**

### 2. Importar el Environment

1. Click en **Environments** (panel izquierdo)
2. Click en **Import**
3. Selecciona el archivo `Tesis_API.postman_environment.json`
4. Activa el environment "Tesis API - Environment" desde el dropdown superior derecho

## Variables de Entorno

La colección usa las siguientes variables:

| Variable    | Descripción                         | Valor por Defecto      |
|-------------|-------------------------------------|------------------------|
| `base_url`  | URL base de la API                  | http://localhost:8080  |
| `tesis_id`  | ID de la tesis (auto-capturado)     | (vacío)                |

### Cambiar entre Entornos

#### Desarrollo Local
```
base_url = http://localhost:8080
```

#### Producción
```
base_url = https://api-production.example.com
```

Puedes crear múltiples environments para diferentes entornos (local, staging, production).

## Endpoints Disponibles

### 1. Health Check
**GET** `/health`

Verifica que la API esté funcionando.

**Respuesta Esperada:**
```json
{
  "message": "API is running",
  "database": "connected"
}
```

**Tests Automáticos:**
- ✓ Status code es 200
- ✓ Response contiene "message"
- ✓ Response contiene "database"

---

### 2. Crear Nueva Encuesta
**POST** `/api/tesis/save`

Guarda una nueva encuesta de tesis con datos de usuario y 50 respuestas.

**Body (JSON):**
```json
{
  "user": {
    "edad": 22,
    "genero": "Masculino",
    "genero_otro": "",
    "distrito": "Lima",
    "es_estudiante": "Sí",
    "carrera": "Ingeniería de Sistemas",
    "ciclo": "7",
    "tiene_hijos": "No",
    "hijos": 0,
    "esta_laborando": "Sí",
    "puesto": "Desarrollador",
    "dependencia": "Privada",
    "grado_padre": "Superior",
    "grado_madre": "Superior",
    "email": "test@example.com",
    "auth": true
  },
  "data": [
    { "id": 1, "num": 1, "value": 4 },
    { "id": 2, "num": 2, "value": 5 },
    ...
  ]
}
```

**Respuesta Esperada:**
```json
{
  "uid": "60d5ec49f1b2c72b8c8e4b3a",
  "user": { ... },
  "data": [ ... ],
  "createdAt": "2024-03-18T10:30:00Z"
}
```

**Tests Automáticos:**
- ✓ Status code es 201
- ✓ Response contiene "uid"
- ✓ **Captura automáticamente el `uid` en la variable `tesis_id`**
- ✓ Response contiene "user" y "data"

**Importante:** El `tesis_id` se guarda automáticamente para usarlo en los siguientes requests.

---

### 3. Actualizar Email
**PUT** `/api/tesis/update`

Actualiza el email de una tesis existente.

**Body (JSON):**
```json
{
  "id": "{{tesis_id}}",
  "email": "newemail@example.com",
  "auth": true
}
```

**Nota:** Usa la variable `{{tesis_id}}` capturada del POST anterior.

**Respuesta Esperada:**
```json
{
  "uid": "60d5ec49f1b2c72b8c8e4b3a",
  "user": {
    "email": "newemail@example.com",
    ...
  },
  "data": [ ... ],
  "createdAt": "2024-03-18T10:30:00Z"
}
```

**Tests Automáticos:**
- ✓ Status code es 200
- ✓ Response contiene "uid"
- ✓ Email fue actualizado correctamente

---

### 4. Exportar CSV
**GET** `/api/tesis/`

Exporta todas las encuestas en formato CSV con 57 columnas.

**Respuesta:** Archivo CSV con las siguientes columnas:

**Columnas de Usuario (16):**
- edad, genero, genero_otro, distrito, es_estudiante, carrera, ciclo
- tiene_hijos, hijos, esta_laborando, puesto, dependencia
- grado_padre, grado_madre, email, auth

**Columnas de Respuestas (50):**
- Pregunta_1 hasta Pregunta_50

**Columna de Timestamp (1):**
- createdAt

**Tests Automáticos:**
- ✓ Status code es 200
- ✓ Content-Type es text/csv
- ✓ Response contiene headers CSV

---

## Flujo de Trabajo Recomendado

### 1. Verificar Conectividad
```
Health Check → Verifica que la API esté disponible
```

### 2. Crear Encuesta
```
POST /api/tesis/save → Guarda nueva encuesta
                      → Captura automáticamente el tesis_id
```

### 3. Actualizar Email (Opcional)
```
PUT /api/tesis/update → Usa el tesis_id capturado
                       → Actualiza el email
```

### 4. Exportar Datos
```
GET /api/tesis/ → Descarga CSV con todas las encuestas
```

## Personalización de Datos

### Modificar Datos de Usuario

Edita el body del request **"Crear Nueva Encuesta"**:

```json
{
  "user": {
    "edad": 25,                          // Cambiar edad
    "genero": "Femenino",                 // Cambiar género
    "distrito": "Miraflores",            // Cambiar distrito
    "carrera": "Psicología",             // Cambiar carrera
    "email": "usuario@example.com"       // Cambiar email
  },
  "data": [ ... ]
}
```

### Modificar Respuestas (Escala Likert)

Las 50 preguntas usan escala de 1 a 5:
- 1 = Totalmente en desacuerdo
- 2 = En desacuerdo
- 3 = Neutral
- 4 = De acuerdo
- 5 = Totalmente de acuerdo

```json
{
  "data": [
    { "id": 1, "num": 1, "value": 4 },  // Pregunta 1: De acuerdo
    { "id": 2, "num": 2, "value": 5 },  // Pregunta 2: Totalmente de acuerdo
    { "id": 3, "num": 3, "value": 3 }   // Pregunta 3: Neutral
  ]
}
```

## Manejo de Errores

### Error 400 - Bad Request
```json
{
  "error": "validation error",
  "msg": "edad debe ser mayor o igual a 18"
}
```

**Causas comunes:**
- Edad menor a 18
- Género vacío
- Email inválido
- Faltan preguntas (debe haber 50)
- Valores de respuesta fuera del rango 1-5

### Error 404 - Not Found
```json
{
  "error": "document not found",
  "msg": "tesis not found"
}
```

**Causa:** El `tesis_id` no existe en la base de datos.

### Error 500 - Internal Server Error
```json
{
  "error": "database error",
  "msg": "failed to connect to MongoDB"
}
```

**Causa:** Problemas de conectividad con MongoDB.

## Tests Automatizados

Cada endpoint incluye tests automáticos que se ejecutan al recibir la respuesta:

### Ver Resultados de Tests

1. Ejecuta un request
2. Click en la pestaña **Test Results** (parte inferior)
3. Verás los tests que pasaron (✓) o fallaron (✗)

### Tests Incluidos

#### Health Check
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response contains message", function () {
    pm.expect(pm.response.json()).to.have.property('message');
});
```

#### Crear Encuesta
```javascript
pm.test("Status code is 201", function () {
    pm.response.to.have.status(201);
});

pm.test("Response has uid", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('uid');
    pm.collectionVariables.set("tesis_id", jsonData.uid);
});
```

#### Actualizar Email
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Email was updated", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.user.email).to.eql("newemail@example.com");
});
```

## Tips y Mejores Prácticas

### 1. Usar Variables
En lugar de copiar/pegar IDs manualmente:
```json
{
  "id": "{{tesis_id}}"  // ✓ Correcto: usa variable
}
```

### 2. Guardar Responses
Click derecho en un request → **Save response as example** para documentar casos de éxito/error.

### 3. Organizar por Carpetas
Si agregas más endpoints, crea carpetas:
```
Tesis API
├── Health
│   └── Health Check
├── Encuestas
│   ├── Crear Encuesta
│   ├── Actualizar Email
│   └── Exportar CSV
└── Usuarios (futuro)
    ├── Login
    └── Register
```

### 4. Duplicar Environment para Múltiples Entornos
1. Click derecho en "Tesis API - Environment"
2. **Duplicate**
3. Renombra a "Tesis API - Production"
4. Cambia `base_url` a la URL de producción

### 5. Usar Pre-request Scripts
Para generar datos dinámicos:
```javascript
// Generar email aleatorio
pm.collectionVariables.set("random_email", 
    "user" + Math.floor(Math.random() * 1000) + "@example.com"
);
```

## Solución de Problemas

### "Could not get any response"
- ✓ Verifica que la API esté corriendo: `docker-compose -f docker-compose.dev.yml up`
- ✓ Revisa que `base_url` sea `http://localhost:8080`
- ✓ Confirma que MongoDB esté corriendo

### "tesis_id is not defined"
- ✓ Ejecuta primero el request **"Crear Nueva Encuesta"**
- ✓ Verifica que el test de captura de `uid` haya pasado
- ✓ Revisa las variables: Environments → Tesis API - Environment

### "Invalid email format"
- ✓ Usa un email válido: `usuario@dominio.com`
- ✓ No uses emails sin `@` o sin dominio

### Tests Fallan
- ✓ Revisa la pestaña **Console** (View → Show Postman Console)
- ✓ Verifica que el formato de respuesta sea JSON
- ✓ Confirma que los campos esperados existan

## Comandos Útiles

### Limpiar Variables
```javascript
// En la consola de Postman
pm.collectionVariables.unset("tesis_id");
```

### Ver Todas las Variables
```javascript
console.log(pm.collectionVariables.toObject());
console.log(pm.environment.toObject());
```

## Recursos Adicionales

- [Documentación Oficial de Postman](https://learning.postman.com/docs/)
- [Postman Test Scripts Reference](https://learning.postman.com/docs/writing-scripts/test-scripts/)
- [Variables en Postman](https://learning.postman.com/docs/sending-requests/variables/)

## Soporte

Si encuentras problemas:

1. Revisa los logs de la API: `docker-compose -f docker-compose.dev.yml logs -f api`
2. Verifica el estado de MongoDB: `docker-compose -f docker-compose.dev.yml ps`
3. Ejecuta el Health Check para diagnosticar conectividad

---

**Última actualización:** 2024-03-18
