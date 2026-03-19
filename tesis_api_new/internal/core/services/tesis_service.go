package services

import (
	"context"

	"tesis_api/internal/core/domain"
	"tesis_api/internal/core/ports/repositories"
	"tesis_api/internal/core/ports/services"
)

// TesisService maneja la lógica de aplicación para las tesis
type TesisService struct {
	repository            repositories.TesisRepository
	interpretationService services.InterpretationService
}

// NewTesisService crea una nueva instancia de TesisService
func NewTesisService(repository repositories.TesisRepository, interpretationService services.InterpretationService) *TesisService {
	return &TesisService{
		repository:            repository,
		interpretationService: interpretationService,
	}
}

// CreateTesis crea un nuevo cuestionario de tesis
func (s *TesisService) CreateTesis(ctx context.Context, user domain.UserData, data []domain.QuestionData) (*domain.Tesis, error) {
	tesis := domain.NewTesis(user, data)

	// Validar la tesis
	if err := tesis.Validate(); err != nil {
		return nil, err
	}

	// Generar interpretación con IA (si el servicio está disponible)
	if s.interpretationService != nil {
		interpretation, err := s.interpretationService.InterpretCaracterologico(ctx, data)
		if err != nil {
			// Log el error pero no falla el guardado
			// En producción, usar un logger apropiado
			// logger.Warn("No se pudo generar interpretación", "error", err)
		} else {
			tesis.SetInterpretation(interpretation)
		}
	}

	// G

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
