package domain

import "errors"

var (
	// ErrTesisNotFound se produce cuando no se encuentra una tesis
	ErrTesisNotFound = errors.New("tesis no encontrada")

	// ErrInvalidAge se produce cuando la edad es inválida
	ErrInvalidAge = errors.New("edad inválida")

	// ErrMissingGender se produce cuando falta el género
	ErrMissingGender = errors.New("el género es obligatorio")

	// ErrMissingDistrito se produce cuando falta el distrito
	ErrMissingDistrito = errors.New("el distrito es obligatorio")

	// ErrNoQuestions se produce cuando no hay preguntas
	ErrNoQuestions = errors.New("debe incluir al menos una respuesta")

	// ErrInvalidID se produce cuando el ID no es válido
	ErrInvalidID = errors.New("ID inválido")
)
