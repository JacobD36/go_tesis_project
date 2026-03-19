# Instrucciones para GitHub Copilot

Este archivo establece las reglas arquitectónicas, de diseño y de estilo que Copilot debe seguir al generar código en este repositorio.

## Propósito del proyecto
Desarrollamos aplicaciones en Go siguiendo estrictamente **Clean Architecture**, **Arquitectura Hexagonal**, **Domain-Driven Design (DDD)** cuando aplica, y aplicamos **patrones de diseño** de forma consistente. El código debe ser limpio, mantenible, testeable y seguir las mejores prácticas de Go.

Dependiendo del contexto, el proyecto puede ser:
- Una **API REST monolítica** (carpeta `internal/` única).
- Un sistema de **microservicios**, donde cada servicio es un módulo independiente pero bajo las mismas directrices arquitectónicas.

## Estructura general de carpetas

### Para un monolito (API REST)

/
├── cmd/
│ └── api/
│ └── main.go # Punto de entrada, configuración e inyección de dependencias
├── internal/
│ ├── core/ # Capa de dominio y aplicación (independiente de infraestructura)
│ │ ├── domain/ # Entidades, value objects, aggregates (lógica de negocio pura)
│ │ ├── ports/ # Interfaces (puertos) que definen contratos con el exterior
│ │ │ ├── repositories/ # Interfaces de repositorios (ej: UserRepository)
│ │ │ └── services/ # Interfaces de servicios de dominio o aplicación (si es necesario)
│ │ └── services/ # Casos de uso (lógica de aplicación) que orquestan el dominio
│ ├── adapters/ # Implementaciones concretas de los puertos (infraestructura)
│ │ ├── handlers/ # Controladores HTTP (usan casos de uso)
│ │ ├── repositories/ # Implementaciones de repositorios (base de datos, API externas)
│ │ ├── auth/ # Adaptadores para autenticación (JWT, OAuth, etc.)
│ │ └── events/ # Adaptadores para mensajería/eventos (Kafka, RabbitMQ)
│ └── platform/ # Configuraciones, utilidades compartidas, clientes de infraestructura
│ ├── db/ # Configuración de base de datos (conexión, migraciones)
│ ├── logger/ # Logger
│ └── config/ # Carga de configuración (variables de entorno, archivos)
├── pkg/ # Librerías compartidas que pueden ser usadas externamente (opcional)
├── migrations/ # Archivos de migración de base de datos
├── scripts/ # Scripts de utilidad (build, docker, etc.)
├── test/ # Tests de integración, mocks, helpers
├── docker-compose.yml # Orquestación local
├── Dockerfile
└── .env.example


### Para un microservicio (Module First)
Cada microservicio reside en su propio repositorio o en una carpeta raíz separada, pero dentro de cada uno se sigue la misma estructura que el monolito. La diferencia clave es que **cada módulo (servicio) es autocontenido** y puede tener su propia base de datos, colas, etc. Además, se aplica el patrón **Module First**: dentro de `internal/`, podemos tener múltiples módulos (bounded contexts) si el microservicio es complejo, pero lo ideal es que cada microservicio represente un solo módulo.

Ejemplo de estructura para un microservicio (ej: `user-service`):

/user-service
├── cmd/api/main.go
├── internal/
│ ├── core/
│ │ ├── domain/ # Entidades del contexto de usuarios
│ │ ├── ports/
│ │ │ ├── repositories/ # Interfaz UserRepository
│ │ │ └── services/ # Interfaz de servicios de dominio (si los hay)
│ │ └── services/ # Casos de uso: RegisterUser, GetUser, etc.
│ ├── adapters/
│ │ ├── handlers/ # Handlers HTTP (Echo/Gin)
│ │ ├── repositories/ # Repositorio concreto usando PostgreSQL
│ │ └── auth/ # Adaptador JWT (si aplica)
│ └── platform/
│ ├── db/ # Conexión a DB del servicio
│ └── config/ # Configuración específica
├── pkg/ # Si hay código compartible con otros servicios
├── Dockerfile
└── ...


Si el microservicio crece y aparecen varios subdominios, se puede dividir en **módulos internos**:

/internal/
├── users/ # Módulo de usuarios
│ ├── core/
│ │ ├── domain/
│ │ ├── ports/
│ │ └── services/
│ └── adapters/
│ ├── handlers/
│ └── repositories/
├── billing/ # Módulo de facturación (si aplica)
│ └── ...
└── shared/ # Cosas compartidas entre módulos internos
└── kernel/ # Value objects, interfaces comunes, etc.


## Principios arquitectónicos estrictos

1. **Independencia de capas**: La capa de dominio (`core/domain`) NO debe depender de ninguna otra capa. No importa nada de infraestructura.
2. **Inversión de dependencias**: Las capas externas (adapters) dependen de las interfaces definidas en `core/ports`. Los casos de uso (`core/services`) dependen solo de esas interfaces, no de implementaciones concretas.
3. **Separación de responsabilidades**: Cada archivo/carpeta tiene una responsabilidad única. No mezclar lógica de negocio con detalles de infraestructura.
4. **Casos de uso**: Deben ser orquestadores: reciben datos de entrada, validan (si es lógica de aplicación), llaman a los repositorios (a través de interfaces), ejecutan lógica de dominio si es necesario y devuelven resultados. No deben contener SQL, llamadas HTTP, etc.
5. **Entidades de dominio**: Deben contener lógica de negocio relevante y ser independientes de frameworks.
6. **Puertos (interfaces)**: Definidos en `core/ports`. Son los contratos que la capa de aplicación necesita. Ejemplo: `UserRepository` con métodos `Save`, `FindByID`, etc.
7. **Adaptadores**: Implementan los puertos. Pueden ser repositorios concretos (GORM, SQLX), clientes HTTP, servicios de mensajería, etc.

## Patrones de diseño obligatorios o recomendados

- **Repository**: Para abstraer el acceso a datos.
- **Factory**: Para crear objetos complejos (especialmente en dominio).
- **Strategy**: Cuando hay algoritmos intercambiables (ej: diferentes cálculos de impuestos).
- **Adapter**: Para conectar con servicios externos (ya es parte de la arquitectura).
- **Dependency Injection**: En el `main.go` se ensamblan todas las dependencias.
- **Middleware**: Para cross-cutting concerns (logging, auth, metrics) en la capa HTTP.
- **DTOs (Data Transfer Objects)**: Para entrada/salida de API, separados de las entidades de dominio.
- **Event-Driven**: Para comunicación entre servicios (si es microservicios), usar eventos de dominio.

## Buenas prácticas de código (Clean Code en Go)

- **Nombres**: Usar nombres en inglés, descriptivos y consistentes. Evitar abreviaturas.
- **Errores**: Siempre manejar errores explícitamente. No usar `_` para ignorar errores a menos que sea absolutamente seguro.
- **Funciones**: Cortas, que hagan una sola cosa. Límite de líneas: máximo 30-40.
- **Comentarios**: Documentar funciones exportadas con comentarios que expliquen qué hacen, no cómo. Usar el formato estándar de Go (comentarios de línea).
- **Tests**: Escribir tests unitarios para los casos de uso y dominio. Usar mocks generados con `mockery` o similar para las interfaces.
- **Inyección de dependencias**: Pasar dependencias como interfaces en los constructores. Ejemplo: `NewUserService(repo ports.UserRepository) *services.UserService`.
- **Interfaces pequeñas**: Preferir interfaces de 1 o 2 métodos.
- **Zero values**: Aprovechar los valores cero de Go para inicialización.
- **Contextos**: Pasar `context.Context` como primer parámetro en métodos que puedan necesitar cancelación o timeouts (especialmente en casos de uso y repositorios).

## Reglas específicas para generación de código

### Al crear un nuevo caso de uso (service)
1. Definir la interfaz del repositorio necesario en `ports/repositories` si no existe.
2. Crear el caso de uso en `core/services` con un constructor que reciba las interfaces necesarias.
3. Implementar el método con la lógica de aplicación: validaciones, llamadas a repositorios, etc.
4. NO poner lógica de infraestructura (HTTP, DB, etc.).

### Al crear un nuevo handler HTTP
1. Recibir el caso de uso (interfaz) por inyección.
2. Parsear request (DTO), validar datos de entrada.
3. Llamar al caso de uso.
4. Construir respuesta (DTO) con los códigos HTTP apropiados.
5. Manejar errores y traducirlos a códigos HTTP.

### Al crear un nuevo repositorio concreto
1. Implementar la interfaz definida en `ports/repositories`.
2. Usar la tecnología específica (GORM, SQLX, etc.) pero sin filtrar lógica de negocio.
3. Recibir la conexión a la base de datos (u otro cliente) por inyección.

### Al crear una entidad de dominio
1. Definir la estructura con campos exportados solo si es necesario; preferir campos privados con getters/setters si hay reglas de negocio.
2. Incluir métodos de negocio que operen sobre la entidad.
3. Evitar anotaciones de frameworks (ej: tags de GORM) en la entidad de dominio; si se necesitan, usar una estructura separada para la persistencia (ej: `UserDB` en el adaptador).

## Microservicios: consideraciones adicionales (Module First)

- **Cada microservicio es un módulo Go independiente** (go.mod propio). Si están en el mismo repo, usar carpetas separadas con su propio `go.mod`.
- **Comunicación síncrona**: Usar APIs REST o gRPC. Definir contratos claros (protobuf si es gRPC) y mantenerlos versionados.
- **Comunicación asíncrona**: Usar eventos (Kafka, RabbitMQ). Los eventos se publican desde los casos de uso a través de un puerto (ej: `EventPublisher`) y se implementan en adaptadores.
- **Base de datos por servicio**: Cada microservicio tiene su propia base de datos. No compartir tablas.
- **Descubrimiento de servicios**: No implementar lógica de descubrimiento en el código; usar herramientas de infraestructura (Kubernetes, Consul) o configuración estática para desarrollo.
- **Módulos internos (bounded contexts)**: Si un microservicio tiene varios contextos, separarlos en carpetas dentro de `internal/`, cada uno con su propio `core`, `adapters`, etc. pero compartiendo `platform/` para utilidades comunes.

## Generación de código en el contexto actual

Cuando se te pida implementar una funcionalidad, DEBES:
1. Identificar si es para un monolito o microservicio (según la estructura existente).
2. Seguir la estructura de carpetas descrita.
3. Aplicar las reglas de separación de responsabilidades.
4. Usar los patrones de diseño adecuados.
5. Generar código limpio, testeable y con manejo de errores.

SIEMPRE que generes un nuevo archivo, colócalo en la carpeta correcta según su responsabilidad. Si es un caso de uso, en `core/services`; si es un handler, en `adapters/handlers`; etc.

## Ejemplo de flujo para una nueva entidad "Product"

1. **Dominio**: `internal/core/domain/product.go` con la estructura `Product` y métodos de negocio.
2. **Puerto**: `internal/core/ports/repositories/product_repository.go` con interfaz `ProductRepository`.
3. **Caso de uso**: `internal/core/services/product_service.go` con `CreateProduct`, `GetProduct`, etc. (recibe `ProductRepository`).
4. **Handler**: `internal/adapters/handlers/product_handler.go` con endpoints HTTP (recibe el caso de uso).
5. **Repositorio concreto**: `internal/adapters/repositories/product_repository_impl.go` (implementa `ProductRepository` usando GORM).
6. **Inyección en main.go**: instanciar DB, luego repositorio, luego servicio, luego handler, y registrar rutas.

## Prohibiciones explícitas

- No generar código que mezcle lógica de negocio con detalles de infraestructura (ej: consultas SQL dentro de casos de uso).
- No generar dependencias cíclicas entre paquetes.
- No usar variables globales para dependencias.
- No exponer detalles de implementación en las interfaces de puertos.
- No usar frameworks en la capa de dominio.
- No ignorar errores.
- No poner lógica de validación de dominio en los handlers.

---

Estas instrucciones son vinculantes para toda sugerencia de código en este repositorio. Si no están claras, preguntar antes de generar código.