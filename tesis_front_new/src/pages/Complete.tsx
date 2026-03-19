import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { apiService } from '@/services/api';
import { useStore } from '@/store/useStore';
import Alert from '@/components/Alert';
import { CheckCircle2, Mail, RefreshCw, Send, Sparkles } from 'lucide-react';

interface EmailForm {
  email: string;
  authorization: boolean;
}

export default function Complete() {
  const location = useLocation();
  const navigate = useNavigate();
  const { reset } = useStore();
  
  const surveyId = location.state?.surveyId;
  const interpretation = location.state?.interpretation;
  const [emailSaved, setEmailSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<EmailForm>({
    defaultValues: {
      email: '',
      authorization: false,
    },
  });

  const authorization = watch('authorization');

  const onSubmit = async (data: EmailForm) => {
    if (!surveyId) {
      alert('No se encontró el ID de la encuesta');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.updateEmailAuth(surveyId, data.email, data.authorization);
      setEmailSaved(true);
    } catch (error) {
      console.error('Error al guardar email:', error);
      alert('Hubo un error al guardar tu email. Por favor, intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewSurvey = () => {
    reset();
    navigate('/');
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Mensaje de éxito */}
      <div className="card text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full mb-6 shadow-2xl">
          <CheckCircle2 className="w-12 h-12 text-white" />
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
          ¡Encuesta Completada!
        </h1>
        
        <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
          Muchas gracias por tu tiempo y participación. Tus respuestas han sido guardadas exitosamente
          y serán utilizadas para fines académicos e investigación.
        </p>

        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
          <Sparkles className="w-4 h-4" />
          <span>ID de registro: <code className="bg-gray-100 px-2 py-1 rounded text-blue-600 font-mono">{surveyId}</code></span>
        </div>
      </div>

      {/* Interpretación del Test Caracterológico (si existe) */}
      {interpretation && (
        <div className="card animate-slide-up">
          <div className="flex items-start gap-4 mb-6">
            <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-3 rounded-xl flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Tu Perfil Caracterológico
              </h2>
              <p className="text-gray-600 text-sm">
                Basado en el Test Caracterológico de Gaston Berger
              </p>
            </div>
          </div>

          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border-2 border-purple-100">
              <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                {interpretation}
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border-2 border-blue-100">
            <p className="text-sm text-blue-800 leading-relaxed">
              <strong>Nota:</strong> Esta interpretación ha sido generada automáticamente por 
              inteligencia artificial basándose en tus respuestas al Test Caracterológico. 
              Es una guía orientativa para tu autoconocimiento y desarrollo personal.
            </p>
          </div>
        </div>
      )}

      {/* Sección de email (solo si no se ha guardado) */}
      {!emailSaved && (
        <div className="card animate-slide-up">
          <div className="flex items-start gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl flex-shrink-0">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                ¿Deseas recibir los resultados?
              </h2>
              <p className="text-gray-600 text-sm">
                Opcionalmente, puedes dejarnos tu correo electrónico para enviarte un resumen de los
                resultados del estudio cuando esté completado.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Correo electrónico</label>
              <input
                type="email"
                className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                {...register('email', {
                  required: 'El email es requerido',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Email inválido',
                  },
                })}
                placeholder="tu@email.com"
              />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
              <input
                type="checkbox"
                {...register('authorization')}
                className="w-5 h-5 text-blue-600 rounded mt-0.5 cursor-pointer"
              />
              <label className="text-sm text-gray-700 leading-relaxed cursor-pointer select-none">
                Autorizo el envío de información relacionada con esta investigación a mi correo
                electrónico. Entiendo que mis datos serán tratados de forma confidencial.
              </label>
            </div>

            {!authorization && (
              <Alert
                type="warning"
                message="Debes autorizar el envío de información para poder guardar tu correo."
              />
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEmailSaved(true)}
                className="btn-secondary"
              >
                Omitir
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !authorization}
                className="btn-primary flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    Guardando...
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  </>
                ) : (
                  <>
                    Enviar
                    <Send className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmación de email guardado */}
      {emailSaved && (
        <div className="card animate-slide-up">
          <Alert
            type="success"
            message="¡Perfecto! Te enviaremos los resultados del estudio cuando esté completado."
          />
        </div>
      )}

      {/* Acciones finales */}
      <div className="card text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">¿Qué sigue?</h3>
        <p className="text-gray-600 mb-6">
          Puedes cerrar esta ventana o ayudarnos realizando otra encuesta.
        </p>
        
        <button
          onClick={handleNewSurvey}
          className="btn-secondary inline-flex items-center gap-2 mx-auto"
        >
          <RefreshCw className="w-5 h-5" />
          Realizar  Nueva Encuesta
        </button>
      </div>

      {/* Agradecimiento final */}
      <div className="text-center text-gray-600 text-sm">
        <p>
          Tu participación es muy valiosa para nuestra investigación.
        </p>
        <p className="mt-1 font-semibold">
          ¡Muchas gracias! 🎓
        </p>
      </div>
    </div>
  );
}
