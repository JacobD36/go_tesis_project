package repositories

import (
	"context"
	"errors"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"

	"tesis_api/internal/core/domain"
)

// MongoTesisRepository implementa TesisRepository usando MongoDB
type MongoTesisRepository struct {
	collection *mongo.Collection
}

// NewMongoTesisRepository crea una nueva instancia de MongoTesisRepository
func NewMongoTesisRepository(db *mongo.Database) *MongoTesisRepository {
	return &MongoTesisRepository{
		collection: db.Collection("tesis"),
	}
}

// Save guarda un nuevo cuestionario de tesis
func (r *MongoTesisRepository) Save(ctx context.Context, tesis *domain.Tesis) error {
	_, err := r.collection.InsertOne(ctx, tesis)
	if err != nil {
		return err
	}
	return nil
}

// FindByID busca una tesis por su ID
func (r *MongoTesisRepository) FindByID(ctx context.Context, id string) (*domain.Tesis, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, domain.ErrInvalidID
	}

	var tesis domain.Tesis
	err = r.collection.FindOne(ctx, bson.M{"_id": objectID}).Decode(&tesis)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, domain.ErrTesisNotFound
		}
		return nil, err
	}

	return &tesis, nil
}

// FindAll obtiene todas las tesis
func (r *MongoTesisRepository) FindAll(ctx context.Context) ([]*domain.Tesis, error) {
	cursor, err := r.collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var tesisList []*domain.Tesis
	if err = cursor.All(ctx, &tesisList); err != nil {
		return nil, err
	}

	return tesisList, nil
}

// Update actualiza una tesis existente
func (r *MongoTesisRepository) Update(ctx context.Context, id string, tesis *domain.Tesis) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return domain.ErrInvalidID
	}

	filter := bson.M{"_id": objectID}
	update := bson.M{
		"$set": bson.M{
			"user": tesis.User,
			"data": tesis.Data,
		},
	}

	result, err := r.collection.UpdateOne(ctx, filter, update)
	if err != nil {
		return err
	}

	if result.MatchedCount == 0 {
		return domain.ErrTesisNotFound
	}

	return nil
}
