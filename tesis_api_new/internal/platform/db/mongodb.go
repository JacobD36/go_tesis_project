package db

import (
	"context"
	"fmt"
	"log"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// MongoClient encapsula la conexión a MongoDB
type MongoClient struct {
	Client *mongo.Client
	DB     *mongo.Database
}

// NewMongoClient crea una nueva conexión a MongoDB
func NewMongoClient(uri, dbName string) (*MongoClient, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Configurar opciones de cliente
	clientOptions := options.Client().ApplyURI(uri)

	// Conectar a MongoDB
	client, err := mongo.Connect(ctx, clientOptions)
	if err != nil {
		return nil, fmt.Errorf("error al conectar a MongoDB: %w", err)
	}

	// Verificar la conexión
	if err = client.Ping(ctx, nil); err != nil {
		return nil, fmt.Errorf("error al hacer ping a MongoDB: %w", err)
	}

	log.Println("Conexión exitosa a MongoDB")

	return &MongoClient{
		Client: client,
		DB:     client.Database(dbName),
	}, nil
}

// Close cierra la conexión a MongoDB
func (mc *MongoClient) Close() error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := mc.Client.Disconnect(ctx); err != nil {
		return fmt.Errorf("error al cerrar la conexión a MongoDB: %w", err)
	}

	log.Println("Conexión a MongoDB cerrada")
	return nil
}
