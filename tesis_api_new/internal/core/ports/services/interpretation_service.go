package services

import (
	"context"

	"tesis_api/internal/core/domain"
)

// InterpretationService define el contrato para interpretar resultados de cuestionarios
type InterpretationService interface {
	// InterpretCaracterologico interpreta los resultados del test caracterológico de Gaston Berger
	InterpretCaracterologico(ctx context.Context, questionData []domain.QuestionData) (string, error)
}
