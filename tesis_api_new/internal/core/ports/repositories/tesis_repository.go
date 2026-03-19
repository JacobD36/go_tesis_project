package repositories

import (
	"context"

	"tesis_api/internal/core/domain"
)

// TesisRepository define el contrato para persistencia de tesis
type TesisRepository interface {
	// Save guarda un nuevo cuestionario de tesis
	Save(ctx context.Context, tesis *domain.Tesis) error

	// FindByID busca una tesis por su ID
	FindByID(ctx context.Context, id string) (*domain.Tesis, error)

	// FindAll obtiene todas las tesis
	FindAll(ctx context.Context) ([]*domain.Tesis, error)

	// Update actualiza una tesis existente
	Update(ctx context.Context, id string, tesis *domain.Tesis) error
}
