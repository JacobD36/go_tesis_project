package openai

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"time"

	"tesis_api/internal/core/domain"
)

// OpenAIClient implementa el servicio de interpretación usando OpenAI
type OpenAIClient struct {
	apiKey  string
	baseURL string
	model   string
	client  *http.Client
}

// NewOpenAIClient crea una nueva instancia del cliente de OpenAI
func NewOpenAIClient(apiKey, baseURL, model string) *OpenAIClient {
	return &OpenAIClient{
		apiKey:  apiKey,
		baseURL: baseURL,
		model:   model,
		client: &http.Client{
			Timeout: 120 * time.Second,
		},
	}
}

// ChatCompletionRequest representa una solicitud a la API de OpenAI
type ChatCompletionRequest struct {
	Model    string    `json:"model"`
	Messages []Message `json:"messages"`
	Stream   bool      `json:"stream"`
}

// Message representa un mensaje en el chat
type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// ChatCompletionResponse representa la respuesta de OpenAI
type ChatCompletionResponse struct {
	ID      string   `json:"id"`
	Object  string   `json:"object"`
	Created int64    `json:"created"`
	Model   string   `json:"model"`
	Choices []Choice `json:"choices"`
}

// Choice representa una opción de respuesta
type Choice struct {
	Index        int     `json:"index"`
	Message      Message `json:"message"`
	FinishReason string  `json:"finish_reason"`
}

// InterpretCaracterologico implementa la interpretación del test caracterológico de Gaston Berger
func (c *OpenAIClient) InterpretCaracterologico(ctx context.Context, questionData []domain.QuestionData) (string, error) {
	if c.apiKey == "" {
		return "", errors.New("OpenAI API key no configurada")
	}

	// Separar preguntas GB (1-30) y PIL (31-50)
	gbQuestions := filterQuestionsByRange(questionData, 1, 30)

	// Crear el prompt con instrucciones precisas basadas en el manual de Gaston Berger
	prompt := buildCaracterologicoPrompt(gbQuestions)

	// Llamar a la API de OpenAI
	interpretation, err := c.callOpenAI(ctx, prompt)
	if err != nil {
		return "", fmt.Errorf("error al interpretar con OpenAI: %w", err)
	}

	return interpretation, nil
}

// filterQuestionsByRange filtra preguntas por rango de números
func filterQuestionsByRange(questions []domain.QuestionData, min, max int) []domain.QuestionData {
	var filtered []domain.QuestionData
	for _, q := range questions {
		if q.Num >= min && q.Num <= max {
			filtered = append(filtered, q)
		}
	}
	return filtered
}

// buildCaracterologicoPrompt construye el prompt para la interpretación
func buildCaracterologicoPrompt(questions []domain.QuestionData) string {
	// Separar preguntas por factor
	emotividadItems := filterQuestionsByRange(questions, 1, 10)
	actividadItems := filterQuestionsByRange(questions, 11, 20)
	resonanciaItems := filterQuestionsByRange(questions, 21, 30)

	// Construir resumen detallado
	var emotividadSummary, actividadSummary, resonanciaSummary string
	for _, q := range emotividadItems {
		emotividadSummary += fmt.Sprintf("Item %d: %d\n", q.Num, q.Value)
	}
	for _, q := range actividadItems {
		actividadSummary += fmt.Sprintf("Item %d: %d\n", q.Num, q.Value)
	}
	for _, q := range resonanciaItems {
		resonanciaSummary += fmt.Sprintf("Item %d: %d\n", q.Num, q.Value)
	}

	prompt := fmt.Sprintf(`Eres un psicólogo experto en el Test Caracterológico de Gaston Berger. Debes calcular e interpretar los resultados basándote en el manual oficial.

**PASO 1: CÁLCULO DE PUNTAJES**

**EMOTIVIDAD (Items 01-10):**
%s
Cálculo: Suma total de los 10 items
- Preguntas impares (1,3,5,7,9): puntaje directo
- Preguntas pares (2,4,6,8,10): puntaje invertido (6 - valor respondido)

**ACTIVIDAD (Items 11-20):**
%s
Cálculo: Suma total de los 10 items
- Preguntas impares (11,13,15,17,19): puntaje directo
- Preguntas pares (12,14,16,18,20): puntaje invertido (6 - valor respondido)

**RESONANCIA (Items 21-30):**
%s
Cálculo: Suma total de los 10 items
- Preguntas impares (21,23,25,27,29): puntaje directo
- Preguntas pares (22,24,26,28,30): puntaje invertido (6 - valor respondido)

**PASO 2: APLICACIÓN DEL CUADRO DE CALIFICACIÓN**

Basándote en el puntaje total de cada factor, determina la categoría según el Cuadro de Calificación oficial:

**Factor EMOTIVIDAD:**
- Varones: 60+ puntos = EMOTIVO (E) | 25- puntos = NO EMOTIVO (nE)
- Damas: 66+ puntos = EMOTIVO (E) | 32- puntos = NO EMOTIVO (nE)
- Puntajes intermedios: ubicar en tabla media (categorías A, B, C, D, E)

**Factor ACTIVIDAD:**
- 68+ puntos = ACTIVO (A) | 38- puntos = NO ACTIVO (nA)
- Puntajes intermedios: ubicar en tabla correspondiente

**Factor RESONANCIA:**
- 69+ puntos = SECUNDARIO (S) | 38- puntos = PRIMARIO (P)
- Puntajes intermedios: ubicar en tabla correspondiente

**Importante:** Si el puntaje está en la parte media de la tabla (categoría C), tomar el inmediato superior (B). Las características deben interpretarse como TENDENCIA, no como rasgo absoluto.

**PASO 3: DETERMINACIÓN DEL TIPO CARACTEROLÓGICO**

Los 8 tipos caracterológicos son:
1. **Nervioso (E-nA-P)**: Emotivo, No Activo, Primario
2. **Sentimental (E-nA-S)**: Emotivo, No Activo, Secundario
3. **Colérico (E-A-P)**: Emotivo, Activo, Primario
4. **Apasionado (E-A-S)**: Emotivo, Activo, Secundario
5. **Sanguíneo (nE-A-P)**: No Emotivo, Activo, Primario
6. **Flemático (nE-A-S)**: No Emotivo, Activo, Secundario
7. **Amorfo (nE-nA-P)**: No Emotivo, No Activo, Primario
8. **Apático (nE-nA-S)**: No Emotivo, No Activo, Secundario

**PASO 4: INTERPRETACIÓN PARA EL ENCUESTADO**

Proporciona una interpretación en lenguaje natural, cálido y profesional que incluya:
1. La fórmula caracterológica obtenida (ejemplo: E-nA-P)
2. El tipo caracterológico resultante (ejemplo: NERVIOSO)
3. Características principales de su personalidad basadas en este tipo
4. Fortalezas y áreas de desarrollo
5. Recomendaciones prácticas para su crecimiento personal

**FORMATO DE RESPUESTA:**
Escribe 3-4 párrafos, evitando jerga técnica excesiva. Tono motivador y constructivo. Recuerda que las características son TENDENCIAS, no rasgos absolutos.`, emotividadSummary, actividadSummary, resonanciaSummary)

	return prompt
}

// callOpenAI realiza la llamada a la API de OpenAI
func (c *OpenAIClient) callOpenAI(ctx context.Context, prompt string) (string, error) {
	reqBody := ChatCompletionRequest{
		Model: c.model,
		Messages: []Message{
			{
				Role:    "system",
				Content: "Eres un psicólogo experto en evaluación de personalidad, especializado en el Test Caracterológico de Gaston Berger. Proporciona interpretaciones profesionales, comprensibles y constructivas.",
			},
			{
				Role:    "user",
				Content: prompt,
			},
		},
		Stream: false,
	}

	jsonData, err := json.Marshal(reqBody)
	if err != nil {
		return "", fmt.Errorf("error al serializar request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, "POST", c.baseURL+"/chat/completions", bytes.NewBuffer(jsonData))
	if err != nil {
		return "", fmt.Errorf("error al crear request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+c.apiKey)

	resp, err := c.client.Do(req)
	if err != nil {
		return "", fmt.Errorf("error al llamar a OpenAI: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", fmt.Errorf("error al leer respuesta: %w", err)
	}

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("OpenAI API error (status %d): %s", resp.StatusCode, string(body))
	}

	var chatResp ChatCompletionResponse
	if err := json.Unmarshal(body, &chatResp); err != nil {
		return "", fmt.Errorf("error al deserializar respuesta: %w", err)
	}

	if len(chatResp.Choices) == 0 {
		return "", errors.New("no se recibió ninguna respuesta de OpenAI")
	}

	return chatResp.Choices[0].Message.Content, nil
}
