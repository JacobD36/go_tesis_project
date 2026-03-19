import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { questions_test1, questions_test2 } from '@/data/questions';
import { apiService } from '@/services/api';
import ProgressBar from '@/components/ProgressBar';
import Alert from '@/components/Alert';
import Loading from '@/components/Loading';
import { ChevronRight, CheckCircle2, FileText } from 'lucide-react';
import type { Question, TestData } from '@/types';

export default function Survey() {
  const navigate = useNavigate();
  const {
    userInfo,
    testId,
    currentQuestion,
    answers,
    setTest,
    nextQuestion,
    addAnswer,
    getUserAnswers,
  } = useStore();

  const [isIntro, setIsIntro] = useState(true);
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentTest: TestData = testId === 1 ? questions_test1 : questions_test2;
  const question: Question = currentTest.data[currentQuestion];
  const totalQuestions = currentTest.data.length;

  // Calcular progreso total (50 preguntas en total: 30 + 20)
  const totalProgress = testId === 1 ? currentQuestion + 1 : 30 + currentQuestion + 1;

  useEffect(() => {
    // Verificar que haya datos del usuario
    if (!userInfo) {
      navigate('/');
      return;
    }

    // Si es el inicio del test 2, mostrar introducción
    if (testId === 2 && currentQuestion === 0) {
      setIsIntro(true);
    }
  }, [userInfo, navigate, testId, currentQuestion]);

  const handleStartTest = () => {
    setIsIntro(false);
  };

  const handleSelectAnswer = (value: number) => {
    setSelectedValue(value);
  };

  const handleNext = async () => {
    if (selectedValue === null) return;

    // Guardar respuesta
    addAnswer({
      id: testId,
      num: currentQuestion + 1,
      value: selectedValue,
    });

    // Limpiar selección
    setSelectedValue(null);

    // Si es la última pregunta del test 1, pasar al test 2
    if (testId === 1 && currentQuestion === totalQuestions - 1) {
      setTest(2);
      setIsIntro(true);
      return;
    }

    // Si es la última pregunta del test 2, enviar todo al backend
    if (testId === 2 && currentQuestion === totalQuestions - 1) {
      setIsSubmitting(true);
      try {
        // Agregar la última respuesta
        const finalAnswers = [
          ...answers,
          {
            id: testId,
            num: currentQuestion + 1,
            value: selectedValue,
          },
        ];

        const payload = getUserAnswers();
        if (payload) {
          // Actualizar con todas las respuestas
          payload.data = finalAnswers;
          const response = await apiService.saveSurvey(payload);
          console.log('✅ Encuesta guardada:', response.uid);
          navigate('/complete', { 
            state: { 
              surveyId: response.uid,
              interpretation: response.interpretation 
            } 
          });
        }
      } catch (error) {
        console.error('❌ Error al guardar:', error);
        alert('Hubo un error al guardar tu encuesta. Por favor, intenta de nuevo.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Siguiente pregunta
    nextQuestion();
  };

  if (isSubmitting) {
    return (
      <div className="card">
        <Loading message="Analizando tus respuestas y generando tu perfil caracterológico... Esto puede tardar unos segundos." />
      </div>
    );
  }

  // Pantalla de introducción del test
  if (isIntro) {
    return (
      <div className="animate-fade-in">
        <div className="card">
          <div className="flex items-start gap-4 mb-6">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl flex-shrink-0">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {currentTest.title}
              </h2>
              <div
                className="text-gray-700 leading-relaxed space-y-3"
                dangerouslySetInnerHTML={{ __html: currentTest.description }}
              />
            </div>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mb-6">
            <p className="text-sm text-blue-900">
              <strong>Instrucciones:</strong> Lee cuidadosamente cada pregunta y selecciona la
              respuesta que mejor te describa. No hay respuestas correctas o incorrectas.
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg mb-6">
            <div>
              <p className="text-sm text-gray-600">Total de preguntas</p>
              <p className="text-2xl font-bold text-indigo-600">{totalQuestions}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Test {testId} de 2</p>
              <p className="text-2xl font-bold text-indigo-600">{testId === 1 ? '30' : '20'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Tiempo estimado</p>
              <p className="text-2xl font-bold text-indigo-600">~{testId === 1 ? '10' : '7'} min</p>
            </div>
          </div>

          <div className="flex justify-end">
            <button onClick={handleStartTest} className="btn-primary flex items-center gap-2">
              Comenzar Test
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla de pregunta
  return (
    <div className="animate-fade-in space-y-6">
      {/* Progreso */}
      <div className="card">
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">
              Test {testId}: {currentTest.title.split(' de ')[0]}
            </span>
            <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              Pregunta {currentQuestion + 1} de {totalQuestions}
            </span>
          </div>
          <ProgressBar current={totalProgress} total={50} label="Progreso Total" />
        </div>
      </div>

      {/* Pregunta */}
      <div className="card animate-slide-up">
        <div className="mb-6">
          <div className="flex items-start gap-3 mb-4">
            <span className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold rounded-full flex items-center justify-center shadow-lg">
              {currentQuestion + 1}
            </span>
            <div className="flex-1">
              {question.question && (
                <p className="text-lg font-semibold text-gray-900 mb-2">{question.question}</p>
              )}
            </div>
          </div>
        </div>

        {/* Opciones de respuesta */}
        <div className="space-y-3">
          {question.answer_options.map((option, index) => {
            const isSelected = selectedValue === option.value;
            return (
              <button
                key={index}
                type="button"
                onClick={() => handleSelectAnswer(option.value)}
                className={`w-full text-left radio-option ${
                  isSelected ? 'radio-option-selected' : ''
                } transform hover:scale-[1.01]`}
              >
                <input
                  type="radio"
                  checked={isSelected}
                  onChange={() => handleSelectAnswer(option.value)}
                  className="w-5 h-5 text-blue-600 flex-shrink-0 cursor-pointer"
                />
                <span className="flex-1 text-gray-800 leading-relaxed">{option.opt}</span>
                {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Botón siguiente */}
        <div className="flex justify-end mt-6 pt-6 border-t-2 border-gray-100">
          <button
            onClick={handleNext}
            disabled={selectedValue === null}
            className="btn-primary flex items-center gap-2"
          >
            {testId === 2 && currentQuestion === totalQuestions - 1 ? (
              <>
                Finalizar Encuesta
                <CheckCircle2 className="w-5 h-5" />
              </>
            ) : (
              <>
                Siguiente Pregunta
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Ayuda */}
      {currentQuestion === 0 && (
        <Alert
          type="info"
          message="Recuerda: No hay respuestas correctas o incorrectas. Responde con honestidad según lo que realmente sientes o piensas."
        />
      )}
    </div>
  );
}
