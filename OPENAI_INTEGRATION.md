# Integración de OpenAI con Test Caracterológico

## Descripción

Esta aplicación ahora incluye integración con OpenAI para generar interpretaciones automáticas del **Test Caracterológico de Gaston Berger**. Cuando un usuario completa la encuesta, el sistema:

1. Envía los resultados del test a OpenAI
2. Genera una interpretación profesional y comprensible
3. Muestra la interpretación inmediatamente en la pantalla de resultados

## Arquitectura de la Integración

### Backend (Clean Architecture)

#### 1. **Puerto (Interface)**
- **Ubicación:** `internal/core/ports/services/interpretation_service.go`
- **Propósito:** Define el contrato para servicios de interpretación
```go
type InterpretationService interface {
    InterpretCaracterologico(ctx context.Context, questionData []domain.QuestionData) (string, error)
}
```

#### 2. **Adaptador (Implementación)**
- **Ubicación:** `internal/adapters/openai/openai_client.go`
- **Propósito:** Implementación concreta que se comunica con OpenAI
- **Características:**
  - Cliente HTTP con timeout de 120 segundos
  - Prompt especializado en Test Caracterológico de Gaston Berger
  - Manejo robusto de errores
  - Filtrado automático de preguntas GB (1-30)

#### 3. **Dominio**
- **Ubicación:** `internal/core/domain/tesis.go`
- **Campo añadido:**
```go
type Tesis struct {
    ...
    Interpretation string `bson:"interpretation,omitempty" json:"interpretation,omitempty"`
    ...
}
```

#### 4. **Caso de Uso**
- **Ubicación:** `internal/core/services/tesis_service.go`
- **Lógica:**
  - Valida la encuesta
  - Genera interpretación con IA (si está configurada)
  - Si falla la IA, continúa guardando sin interpretación (no bloquea)
  - Guarda en MongoDB

#### 5. **Configuración**
- **Ubicación:** `internal/platform/config/config.go`
- **Variables de entorno requeridas:**
```env
OPENAI_API_KEY=sk-proj-xxxxx
OPENAI_BASE_URL=https://api.openai.com/v1
GPT_DEFAULT_MODEL=gpt-4o-mini
```

### Frontend (React)

#### 1. **Tipos**
- **Ubicación:** `src/types/index.ts`
- **Campo añadido:**
```typescript
export interface SaveResponse {
    ...
    interpretation?: string;
    ...
}
```

#### 2. **Página Complete**
- **Ubicación:** `src/pages/Complete.tsx`
- **Funcionalidad:**
  - Recibe interpretación del state de navegación
  - Muestra interpretación en tarjeta elegante con gradiente
  - Incluye nota aclaratoria sobre generación automática

## Configuración

### 1. Obtener API Key de OpenAI

1. Ve a [platform.openai.com](https://platform.openai.com/)
2. Crea una cuenta o inicia sesión
3. Ve a **API Keys**
4. Crea un nuevo **Secret Key**
5. Copia el key (empieza con `sk-proj-...`)

### 2. Configurar Variables de Entorno

**Backend:** Edita `/tesis_api_new/.env`

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-proj-TU_KEY_AQUI
OPENAI_BASE_URL=https://api.openai.com/v1
GPT_DEFAULT_MODEL=gpt-4o-mini
```

**Modelos disponibles:**
- `gpt-4o-mini` (recomendado, costo/rendimiento óptimo)
- `gpt-4o` (más preciso, más caro)
- `gpt-3.5-turbo` (más económico)

### 3. Reiniciar Servicios

```bash
cd /Volumes/DOCUMENTOS/Dev/Proyectos/go_tesis_api
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml up --build -d
```

## Flujo de Uso

1. **Usuario completa formulario demográfico**
2. **Usuario responde 50 preguntas del test**
3. **Frontend envía datos a POST `/api/tesis/save`**
4. **Backend:**
   - Valida datos
   - Filtra preguntas GB (1-30)
   - Construye prompt con contexto del Test Caracterológico
   - Llama a OpenAI con prompt especializado
   - Recibe interpretación en texto
   - Guarda tesis + interpretación en MongoDB
5. **Frontend recibe respuesta con interpretación**
6. **Muestra interpretación en pantalla de resultados**

## Prompt de OpenAI

El prompt incluye:

- Resultados numéricos de las 30 preguntas GB
- Contexto del Test Caracterológico de Gaston Berger
- Explicación de Emotividad, Actividad y Resonancia
- Sistema de puntuación (impares directo, pares invertido)
- Los 8 tipos caracterológicos
- Instrucciones para generar interpretación profesional

**Formato de respuesta solicitado:**
- 3-4 párrafos
- Tono cálido y profesional
- Lenguaje comprensible (sin jerga excesiva)
- Motivador y constructivo

## Estructura del Prompt

```
1. Contexto del test
2. Resultados numéricos (Pregunta X: Y)
3. Explicación del sistema (3 propiedades)
4. Sistema de puntuación
5. 8 tipos caracterológicos
6. Instrucciones de interpretación
7. Formato esperado
```

## Manejo de Errores

### Si OpenAI falla:
- La encuesta **se guarda de todas formas**
- El campo `interpretation` queda vacío
- No se bloquea el flujo del usuario
- Se logea el error (en producción usar logger apropiado)

### Si la API Key no está configurada:
- Interpretación no se genera
- Encuesta se guarda sin interpretación

## Costos Estimados (OpenAI)

Con `gpt-4o-mini`:
- ~1500 tokens de entrada (prompt + respuestas)
- ~500 tokens de salida (interpretación)
- Costo: ~$0.0003 USD por interpretación
- 1000 encuestas: ~$0.30 USD

Con `gpt-4o`:
- Mismo volumen de tokens
- Costo: ~$0.003 USD por interpretación
- 1000 encuestas: ~$3.00 USD

## Pruebas

### 1. Test Manual

```bash
# Iniciar servicios
docker-compose -f docker-compose.dev.yml up -d

# Abrir navegador
open http://localhost:4200
```

**Pasos:**
1. Completar formulario demográfico
2. Responder 30 preguntas GB (ajustar escala 1-5)
3. Responder 20 preguntas PIL  
4. Ver interpretación en pantalla de resultados

### 2. Test con cURL

```bash
curl -X POST http://localhost:8080/api/tesis/save \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "edad": 25,
      "genero": "Masculino",
      "distrito": "Lima",
      "es_estudiante": "Sí",
      "carrera": "Psicología",
      "ciclo": "5to",
      "tiene_hijos": "No",
      "hijos": 0,
      "esta_laborando": "No",
      "grado_padre": "Universitario completo",
      "grado_madre": "Universitario completo"
    },
    "data": [
      {"id":1,"num":1,"value":3},
      {"id":1,"num":2,"value":4},
      ... (50 preguntas)
    ]
  }'
```

## Logs

### Backend (Go)
```bash
docker logs -f tesis_api_dev
```

Buscar:
```
✅ Encuesta guardada con interpretación: {uid}
⚠️ No se pudo generar interpretación: {error}
```

### Frontend (React)
```bash
docker logs -f tesis_frontend_dev
```

Consola del navegador:
```
📡 POST /api/tesis/save
✅ Response: 201
✅ Encuesta guardada: {uid}
```

## Mejoras Futuras

1. **Caché de interpretaciones similares** (para reducir costos)
2. **Timeout configurable** por modelo
3. **Retry logic** con backoff exponencial
4. **Streaming de respuesta** para UX más fluida
5. **Interpretación offline** con modelos locales como fallback
6. **Análisis del Test PIL** (actualmente solo GB)
7. **Exportación de interpretación a PDF**
8. **Multiidioma** (inglés, portugués)

## Soporte

Si tienes problemas:

1. **Verificar API Key:** Asegúrate de que es válida y tiene créditos
2. **Revisar logs:** `docker logs tesis_api_dev`
3. **Verificar conectividad:** `curl https://api.openai.com/v1/models -H "Authorization: Bearer $OPENAI_API_KEY"`
4. **Timeout:** Aumentar si las respuestas son lentas (cambiar `120 * time.Second` en `openai_client.go`)

## Referencias

- [Documentación OpenAI API](https://platform.openai.com/docs/api-reference)
- [Test Caracterológico de Gaston Berger](https://es.wikipedia.org/wiki/Caracterolog%C3%ADa)
- [Clean Architecture en Go](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

---

**Última actualización:** 18 de marzo de 2026  
**Versión:** 1.0.0  
**Autor:** Implementación basada en Clean Architecture y principios SOLID
