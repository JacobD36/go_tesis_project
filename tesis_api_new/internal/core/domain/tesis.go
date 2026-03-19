package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// UserData contiene la información demográfica del encuestado
type UserData struct {
	Edad          int    `bson:"edad" json:"edad"`
	Genero        string `bson:"genero" json:"genero"`
	GeneroOtro    string `bson:"genero_otro,omitempty" json:"genero_otro,omitempty"`
	Distrito      string `bson:"distrito" json:"distrito"`
	EsEstudiante  string `bson:"es_estudiante" json:"es_estudiante"`
	Carrera       string `bson:"carrera,omitempty" json:"carrera,omitempty"`
	Ciclo         string `bson:"ciclo,omitempty" json:"ciclo,omitempty"`
	TieneHijos    string `bson:"tiene_hijos" json:"tiene_hijos"`
	Hijos         int    `bson:"hijos,omitempty" json:"hijos,omitempty"`
	EstaLaborando string `bson:"esta_laborando" json:"esta_laborando"`
	Puesto        string `bson:"puesto,omitempty" json:"puesto,omitempty"`
	Dependencia   string `bson:"dependencia,omitempty" json:"dependencia,omitempty"`
	GradoPadre    string `bson:"grado_padre" json:"grado_padre"`
	GradoMadre    string `bson:"grado_madre" json:"grado_madre"`
	Email         string `bson:"email" json:"email"`
	Auth          bool   `bson:"auth" json:"auth"`
}

// QuestionData representa la respuesta de una pregunta del cuestionario
type QuestionData struct {
	ID    int `bson:"id" json:"id"`
	Num   int `bson:"num" json:"num"`
	Value int `bson:"value" json:"value"`
}

// Tesis es la entidad de dominio que representa un cuestionario completo
type Tesis struct {
	ID             primitive.ObjectID `bson:"_id,omitempty" json:"uid"`
	User           UserData           `bson:"user" json:"user"`
	Data           []QuestionData     `bson:"data" json:"data"`
	Interpretation string             `bson:"interpretation,omitempty" json:"interpretation,omitempty"`
	CreatedAt      time.Time          `bson:"createdAt" json:"createdAt"`
}

// NewTesis crea una nueva instancia de Tesis con valores por defecto
func NewTesis(user UserData, data []QuestionData) *Tesis {
	return &Tesis{
		ID:             primitive.NewObjectID(),
		User:           user,
		Data:           data,
		Interpretation: "", // Se llenará después con la interpretación de IA
		CreatedAt:      time.Now(),
	}
}

// Validate valida que los datos de la tesis sean correctos
func (t *Tesis) Validate() error {
	if t.User.Edad <= 0 {
		return ErrInvalidAge
	}
	if t.User.Genero == "" {
		return ErrMissingGender
	}
	if t.User.Distrito == "" {
		return ErrMissingDistrito
	}
	if len(t.Data) == 0 {
		return ErrNoQuestions
	}
	return nil
}

// UpdateEmail actualiza el email y la autorización del usuario
func (t *Tesis) UpdateEmail(email string, auth bool) {
	t.User.Email = email
	t.User.Auth = auth
}

// SetInterpretation establece la interpretación del test
func (t *Tesis) SetInterpretation(interpretation string) {
	t.Interpretation = interpretation
}
