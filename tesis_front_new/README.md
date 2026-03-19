# Tesis Frontend - React + TypeScript + Tailwind

Frontend moderno para el sistema de encuestas de tesis desarrollado con React, TypeScript y Tailwind CSS.

## 🚀 Características

- ✅ React 18 con TypeScript
- ✅ Vite para desarrollo rápido
- ✅ Tailwind CSS para estilos modernos
- ✅ Zustand para manejo de estado (más ligero que Redux)
- ✅ React Router v6 para navegación
- ✅ React Hook Form para formularios
- ✅ Axios para peticiones HTTP
- ✅ Persistencia en localStorage
- ✅ Interfaz responsive y atractiva
- ✅ Animaciones suaves con Tailwind
- ✅ Docker support (dev + prod)

## 📋 Requisitos Previos

- Node.js 20 o superior
- npm o yarn
- Docker y Docker Compose (opcional)

## 🛠️ Instalación

### Desarrollo Local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# La aplicación estará disponible en http://localhost:4200
```

### Con Docker (Desarrollo)

```bash
# Desde la raíz del proyecto
docker-compose -f docker-compose.dev.yml up frontend

# O construir e iniciar
docker-compose -f docker-compose.dev.yml up --build frontend
```

### Con Docker (Producción)

```bash
# Desde la raíz del proyecto
docker-compose up frontend

# O construir e iniciar
docker-compose up --build frontend
```

## 📁 Estructura del Proyecto

```
tesis_front_new/
├── src/
│   ├── components/        # Componentes reutilizables
│   │   ├── Layout.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── Alert.tsx
│   │   └── Loading.tsx
   ├── pages/             # Páginas principales
│   │   ├── DataForm.tsx   # Formulario demográfico
│   │   ├── Survey.tsx     # 50 preguntas del cuestionario
│   │   └── Complete.tsx   # Pantalla final
│   ├── store/             # Estado global con Zustand
│   │   └── useStore.ts
│   ├── services/          # API y servicios
│   │   └── api.ts
│   ├── types/             # Tipos TypeScript
│   │   └── index.ts
│   ├── data/              # Datos estáticos
│   │   ├── questions.ts   # 50 preguntas de los tests
│   │   └── lists.ts       # Listas de opciones
│   ├── App.tsx            # Componente principal
│   ├── main.tsx           # Punto de entrada
│   └── index.css          # Estilos globales
├── public/
├── Dockerfile             # Build de producción
├── Dockerfile.dev         # Build de desarrollo
├── nginx.conf             # Configuración Nginx
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 🎯 Flujo de la Aplicación

1. **`/` - Formulario Demográfico**
   - 14 campos de información personal
   - Validaciones dinámicas con React Hook Form
   - Campos condicionales (ej: si es estudiante, mostrar carrera)
   - Datos guardados en localStorage

2. **`/survey` - Cuestionario (50 preguntas)**
   - **Test 1 (GB)**: 30 preguntas caracterológicas (opciones 1 o 9)
   - **Test 2 (PIL)**: 20 preguntas de sentido de vida (escala 1-7)
   - Navegación paso a paso con barra de progreso
   - Persistencia en localStorage durante el proceso
   - Guardado automático al finalizar

3. **`/complete` - Finalización**
   - Confirmación de envío exitoso
   - Opción para agregar email (opcional)
   - Opción para realizar nueva encuesta

## 🎨 Características de UI/UX

- **Diseño moderno**: Gradientes, sombras y bordes redondeados
- **Responsive**: Funciona en móviles, tablets y desktop
- **Animaciones**: Transiciones suaves con Tailwind
- **Accesibilidad**: Etiquetas y controles accesibles
- **Feedback visual**: Estados de carga, errores y éxito
- **Progreso claro**: Barra de progreso con porcentaje
- **Colores intuitivos**: Paleta azul/índigo profesional

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz:

```env
VITE_API_URL=http://localhost:8080
```

### Conexión con el Backend

La aplicación se conecta a la API Go en el puerto configurado (por defecto 8080):

- **POST** `/api/tesis/save` - Guarda encuesta completa
- **PUT** `/api/tesis/update` - Actualiza email y autorización

## 📦 Comandos Disponibles

```bash
npm run dev         # Inicia servidor de desarrollo (puerto 4200)
npm run build       # Build de producción
npm run preview     # Preview del build de producción
npm run lint        # Linter de código
```

## 🐳 Docker

### Desarrollo (con hot reload)

```dockerfile
FROM node:20-alpine
# ... instala dependencias y ejecuta npm run dev
# Puerto: 4200
```

### Producción (multi-stage build con Nginx)

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
# ... construye la aplicación

# Stage 2: Serve
FROM nginx:alpine
# ... sirve archivos estáticos
# Puerto: 80
```

## 🔄 Manejo de Estado

Usamos **Zustand** en lugar de Redux por:

- ✅ Mucho más simple (menos boilerplate)
- ✅ TypeScript first-class support
- ✅ Persistencia integrada con middleware
- ✅ Mejor rendimiento
- ✅ Hooks nativos de React
- ✅ Tamaño pequeño (~1KB)

```typescript
// Ejemplo de uso del store
const { userInfo, setUserInfo, addAnswer } = useStore();
```

## 🎨 Tailwind CSS

Clases customizadas definidas:

- `.btn-primary` - Botón principal con gradiente
- `.btn-secondary` - Botón secundario
- `.card` - Tarjeta con sombra
- `.input-field` - Campo de entrada estilizado
- `.select-field` - Select estilizado
- `.radio-option` - Opción de radio personalizada
- `.error-text` - Texto de error

## 📊 Estructura de Datos

### UserInfo (16 campos)
```typescript
{
  edad, genero, genero_otro, distrito,
  es_estudiante, carrera, ciclo,
  tiene_hijos, hijos,
  esta_laborando, puesto, dependencia,
  grado_padre, grado_madre
}
```

### DataSend (Respuesta individual)
```typescript
{
  id: number;    // 1 o 2 (test)
  num: number;   // Número de pregunta
  value: number; // Valor seleccionado
}
```

## 🚀 Siguientes Pasos

- [ ] Implementar tests con Vitest
- [ ] Agregar internacionalización (i18n)
- [ ] Modo oscuro
- [ ] PWA support
- [ ] Análisis con Google Analytics

## 📝 Licencia

Este proyecto es parte de una investigación académica.

---

**✨ Desarrollado con React + TypeScript + Tailwind CSS**
