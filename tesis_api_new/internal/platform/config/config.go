package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

// Config contiene la configuración de la aplicación
type Config struct {
	Port        string
	MongoURI    string
	MongoDBName string
}

// LoadConfig carga la configuración desde variables de entorno
func LoadConfig() *Config {
	// Intentar cargar el archivo .env (no es obligatorio en producción)
	if err := godotenv.Load(); err != nil {
		log.Println("No se encontró archivo .env, usando variables de entorno del sistema")
	}

	return &Config{
		Port:        getEnv("PORT", "8080"),
		MongoURI:    getEnv("MONGODB_URI", "mongodb://admin:admin123@localhost:27017"),
		MongoDBName: getEnv("MONGODB_NAME", "tesis"),
	}
}

// getEnv obtiene una variable de entorno o devuelve un valor por defecto
func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}
