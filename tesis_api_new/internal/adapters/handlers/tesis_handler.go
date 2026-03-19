package handlers

import (
	"encoding/csv"
	"net/http"
	"strconv"
	"time"

	"tesis_api/internal/core/domain"
	"tesis_api/internal/core/services"

	"github.com/gin-gonic/gin"
)

// TesisHandler maneja las peticiones HTTP relacionadas con tesis
type TesisHandler struct {
	service *services.TesisService
}

// NewTesisHandler crea una nueva instancia de TesisHandler
func NewTesisHandler(service *services.TesisService) *TesisHandler {
	return &TesisHandler{
		service: service,
	}
}

// CreateTesis maneja POST /save - Guarda un nuevo cuestionario
func (h *TesisHandler) CreateTesis(c *gin.Context) {
	var req CreateTesisRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Message: "Datos inválidos",
			Error:   err.Error(),
		})
		return
	}

	tesis, err := h.service.CreateTesis(c.Request.Context(), req.User, req.Data)
	if err != nil {
		statusCode := http.StatusInternalServerError
		if err == domain.ErrInvalidAge || err == domain.ErrMissingGender ||
			err == domain.ErrMissingDistrito || err == domain.ErrNoQuestions {
			statusCode = http.StatusBadRequest
		}
		c.JSON(statusCode, ErrorResponse{
			Message: "Error al guardar la tesis",
			Error:   err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, h.mapTesisToResponse(tesis))
}

// UpdateTesisEmail maneja PUT /update - Actualiza el email de un cuestionario
func (h *TesisHandler) UpdateTesisEmail(c *gin.Context) {
	var req UpdateTesisEmailRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Message: "Datos inválidos",
			Error:   err.Error(),
		})
		return
	}

	tesis, err := h.service.UpdateTesisEmail(c.Request.Context(), req.ID, req.Email, req.Auth)
	if err != nil {
		statusCode := http.StatusInternalServerError
		if err == domain.ErrTesisNotFound {
			statusCode = http.StatusNotFound
			c.JSON(statusCode, ErrorResponse{
				Message: "No existe un cuestionario con ese id",
			})
			return
		}
		c.JSON(statusCode, ErrorResponse{
			Message: "Error al actualizar la tesis",
			Error:   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, h.mapTesisToResponse(tesis))
}

// ExportCSV maneja GET / - Exporta todas las tesis a CSV
func (h *TesisHandler) ExportCSV(c *gin.Context) {
	tesisList, err := h.service.GetAllTesis(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Message: "Error al obtener las tesis",
			Error:   err.Error(),
		})
		return
	}

	// Configurar headers para descarga de CSV
	c.Header("Content-Type", "text/csv; charset=utf-8")
	c.Header("Content-Disposition", "attachment; filename=exported_data.csv")

	writer := csv.NewWriter(c.Writer)
	defer writer.Flush()

	// Escribir encabezados
	headers := []string{
		"EDAD", "DISTRITO", "GÉNERO", "OTRO GÉNERO", "ES ESTUDIANTE", "CARRERA", "CICLO",
		"TIENE HIJOS", "NRO. HIJOS", "ESTA LABORANDO", "PUESTO", "DEPENDENCIA",
		"GRADO PADRE", "GRADO MADRE", "CORREO", "AUTORIZA ENVIO", "FECHA DE CREACIÓN",
	}

	// Agregar headers de preguntas GB (30) y PIL (20)
	for i := 1; i <= 30; i++ {
		headers = append(headers, "GB1"+strconv.Itoa(i))
	}
	for i := 1; i <= 20; i++ {
		headers = append(headers, "PIL2"+strconv.Itoa(i))
	}

	if err := writer.Write(headers); err != nil {
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Message: "Error al escribir el CSV",
		})
		return
	}

	// Escribir datos
	for _, tesis := range tesisList {
		record := h.mapTesisToCSVRecord(tesis)
		if err := writer.Write(record); err != nil {
			c.JSON(http.StatusInternalServerError, ErrorResponse{
				Message: "Error al escribir el CSV",
			})
			return
		}
	}
}

// mapTesisToResponse convierte una tesis de dominio a respuesta
func (h *TesisHandler) mapTesisToResponse(tesis *domain.Tesis) TesisResponse {
	return TesisResponse{
		UID:            tesis.ID.Hex(),
		User:           tesis.User,
		Data:           tesis.Data,
		Interpretation: tesis.Interpretation,
		CreatedAt:      tesis.CreatedAt.Format(time.RFC3339),
	}
}

// mapTesisToCSVRecord convierte una tesis a un registro CSV
func (h *TesisHandler) mapTesisToCSVRecord(tesis *domain.Tesis) []string {
	authStr := "NO"
	if tesis.User.Auth {
		authStr = "SI"
	}

	record := []string{
		strconv.Itoa(tesis.User.Edad),
		tesis.User.Distrito,
		tesis.User.Genero,
		tesis.User.GeneroOtro,
		tesis.User.EsEstudiante,
		tesis.User.Carrera,
		tesis.User.Ciclo,
		tesis.User.TieneHijos,
		strconv.Itoa(tesis.User.Hijos),
		tesis.User.EstaLaborando,
		tesis.User.Puesto,
		tesis.User.Dependencia,
		tesis.User.GradoPadre,
		tesis.User.GradoMadre,
		tesis.User.Email,
		authStr,
		tesis.CreatedAt.Format("2006-01-02 15:04:05"),
	}

	// Agregar respuestas (50 preguntas)
	for i := 0; i < 50; i++ {
		if i < len(tesis.Data) {
			record = append(record, strconv.Itoa(tesis.Data[i].Value))
		} else {
			record = append(record, "")
		}
	}

	return record
}
