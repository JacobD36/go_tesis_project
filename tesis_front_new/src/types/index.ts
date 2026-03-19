// Tipos de datos del usuario
export interface UserInfo {
  edad: number;
  genero: string;
  genero_otro: string;
  distrito: string;
  es_estudiante: string;
  carrera: string;
  ciclo: string;
  tiene_hijos: string;
  hijos: number;
  esta_laborando: string;
  puesto: string;
  dependencia: string;
  grado_padre: string;
  grado_madre: string;
}

// Respuesta individual de pregunta
export interface DataSend {
  id: number;
  num: number;
  value: number;
}

// Payload completo para enviar al backend
export interface UserAnswers {
  user: UserInfo;
  data: DataSend[];
}

// Opción de respuesta para preguntas
export interface AnswerOption {
  opt: string;
  value: number;
}

// Estructura de pregunta
export interface Question {
  id: number;
  question?: string;
  answer_options: AnswerOption[];
}

// Estructura de datos para listas desplegables
export interface SelectOption {
  value: string;
  viewValue: string;
}

// Estructura de un test completo
export interface TestData {
  title: string;
  description: string;
  data: Question[];
}

// Estado de la sección/test actual
export interface SectionState {
  testId: number;
  currentQuestion: number;
  answers: DataSend[];
}

// Respuesta del backend al guardar
export interface SaveResponse {
  uid: string;
  user: UserInfo;
  data: DataSend[];
  interpretation?: string;
  createdAt: string;
}

// Respuesta de error del backend
export interface ErrorResponse {
  error: string;
  msg: string;
}
