package services

import (
	"context"

	"tesis_api/internal/core/domain"
	"tesis_api/internal/core/ports/repositories"
)

// TesisService maneja la lógica de aplicación para las tesis
type TesisService struct {
	repository repositories.TesisRepository
}

// NewTesisService crea una nueva instancia de TesisService
func NewTesisService(repository repositories.TesisRepository) *TesisService {
	return &TesisService{
		repository: repository,
	}
}

// CreateTesis crea un nuevo cuestionario de tesis
func (s *TesisService) CreateTesis(ctx context.Context, user domain.UserData, data []domain.QuestionData) (*domain.Tesis, error) {
	tesis := domain.NewTesis(user, data)

	// Validar la tesis
	if err := tesis.Validate(); err != nil {
		return nil, err
	}

	// Guardar en el repositorio
	if err := s.repository.Save(ctx, tesis); err != nil {
		return nil, err
	}

	return tesis, nil
}

// UpdateTesisEmail actualiza el email y autorización de una tesis existente
func (s *TesisService) UpdateTesisEmail(ctx context.Context, id, email string, auth bool) (*domain.Tesis, error) {
	// Buscar la tesis
	tesis, err := s.repository.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Actualizar email
	tesis.UpdateEmail(email, auth)

	// Guardar cambios
	if err := s.repository.Update(ctx, id, tesis); err != nil {
		return nil, err
	}

	return tesis, nil
}

// GetAllTesis obtiene todas las tesis
func (s *TesisService) GetAllTesis(ctx context.Context) ([]*domain.Tesis, error) {
	return s.repository.FindAll(ctx)
}

// GetTesisByID obtiene una tesis por su ID
func (s *TesisService) GetTesisByID(ctx context.Context, id string) (*domain.Tesis, error) {
	return s.repository.FindByID(ctx, id)
}
