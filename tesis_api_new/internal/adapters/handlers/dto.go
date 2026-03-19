package handlers

import (
	"tesis_api/internal/core/domain"
)

// CreateTesisRequest representa la petición para crear una tesis
type CreateTesisRequest struct {
	User domain.UserData       `json:"user" binding:"required"`
	Data []domain.QuestionData `json:"data" binding:"required"`
}

// UpdateTesisEmailRequest representa la petición para actualizar el email
type UpdateTesisEmailRequest struct {
	ID    string `json:"id" binding:"required"`
	Email string `json:"email" binding:"required,email"`
	Auth  bool   `json:"auth"`
}

// TesisResponse representa la respuesta de una tesis
type TesisResponse struct {
	UID            string                `json:"uid"`
	User           domain.UserData       `json:"user"`
	Data           []domain.QuestionData `json:"data"`
	Interpretation string                `json:"interpretation,omitempty"`
	CreatedAt      string                `json:"createdAt"`
}

// ErrorResponse representa una respuesta de error
type ErrorResponse struct {
	Message string `json:"msg"`
	Error   string `json:"error,omitempty"`
}
