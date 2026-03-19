package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"tesis_api/internal/adapters/handlers"
	"tesis_api/internal/adapters/openai"
	"tesis_api/internal/adapters/repositories"
	"tesis_api/internal/core/services"
	"tesis_api/internal/platform/config"
	"tesis_api/internal/platform/db"
	"tesis_api/internal/platform/logger"
)

func main() {
	// Inicializar logger
	appLogger := logger.NewSimpleLogger()
	appLogger.Info("Iniciando aplicación Tesis API...")

	// Cargar configuración
	cfg := config.LoadConfig()
	appLogger.Info("Configuración cargada exitosamente")

	// Conectar a MongoDB
	mongoClient, err := db.NewMongoClient(cfg.MongoURI, cfg.MongoDBName)
	if err != nil {
		appLogger.Error("Error al conectar a MongoDB: " + err.Error())
		log.Fatal(err)
	}
	defer func() {
		if err := mongoClient.Close(); err != nil {
			appLogger.Error("Error al cerrar conexión a MongoDB: " + err.Error())
		}
	}()

	// Inyección de dependencias (patrón de inversión de dependencias)
	tesisRepository := repositories.NewMongoTesisRepository(mongoClient.DB)

	// Crear servicio de interpretación de OpenAI
	interpretationService := openai.NewOpenAIClient(cfg.OpenAIAPIKey, cfg.OpenAIBaseURL, cfg.OpenAIModel)

	// Crear servicio de tesis con inyección de dependencias
	tesisService := services.NewTesisService(tesisRepository, interpretationService)
	tesisHandler := handlers.NewTesisHandler(tesisService)

	// Configurar router Gin
	router := setupRouter(tesisHandler)

	// Configurar servidor HTTP
	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: router,
	}

	// Goroutine para iniciar el servidor
	go func() {
		appLogger.Info("Servidor corriendo en el puerto: " + cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			appLogger.Error("Error al iniciar el servidor: " + err.Error())
			log.Fatal(err)
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	appLogger.Info("Apagando servidor...")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		appLogger.Error("Error al apagar el servidor: " + err.Error())
		log.Fatal(err)
	}

	appLogger.Info("Servidor apagado correctamente")
}

// setupRouter configura las rutas de la aplicación
func setupRouter(tesisHandler *handlers.TesisHandler) *gin.Engine {
	// Modo release en producción
	if os.Getenv("GIN_MODE") == "release" {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.Default()

	// Configurar CORS
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length", "Content-Disposition"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Rutas de API
	api := router.Group("/api")
	{
		tesis := api.Group("/tesis")
		{
			tesis.POST("/save", tesisHandler.CreateTesis)
			tesis.PUT("/update", tesisHandler.UpdateTesisEmail)
			tesis.GET("/", tesisHandler.ExportCSV)
		}
	}

	// Ruta de healthcheck
	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "ok",
			"time":   time.Now().Format(time.RFC3339),
		})
	})

	return router
}
