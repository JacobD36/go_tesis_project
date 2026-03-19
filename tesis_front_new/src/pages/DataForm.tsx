import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import type { UserInfo } from '@/types';
import {
  generoList,
  distritosLima,
  carreraList,
  cicloList,
  puestosList,
  gradosList,
  dependenciaList,
  yesNoOptions,
} from '@/data/lists';
import Alert from '@/components/Alert';
import { User, ChevronRight } from 'lucide-react';

export default function DataForm() {
  const navigate = useNavigate();
  const { setUserInfo, userInfo } = useStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<UserInfo>({
    defaultValues: userInfo || {
      edad: 0,
      genero: '',
      genero_otro: '',
      distrito: '',
      es_estudiante: '',
      carrera: '',
      ciclo: '',
      tiene_hijos: '',
      hijos: 0,
      esta_laborando: '',
      puesto: '',
      dependencia: '',
      grado_padre: '',
      grado_madre: '',
    },
  });

  const genero = watch('genero');
  const esEstudiante = watch('es_estudiante');
  const tieneHijos = watch('tiene_hijos');
  const estaLaborando = watch('esta_laborando');

  const onSubmit = (data: UserInfo) => {
    // Convertir campos numéricos explícitamente (react-hook-form los devuelve como strings)
    const formattedData: UserInfo = {
      ...data,
      edad: Number(data.edad),
      hijos: Number(data.hijos) || 0, // Si no tiene hijos, asegurar que sea 0
    };
    setUserInfo(formattedData);
    navigate('/survey');
  };

  return (
    <div className="animate-fade-in">
      <Alert
        type="info"
        message="Este test está desarrollado para evaluar los tipos caracterológicos y el nivel de sentido de vida con fines académicos."
      />

      <div className="card mt-6">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b-2 border-gray-100">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Datos Demográficos</h2>
            <p className="text-gray-600 text-sm">Por favor, completa tu información personal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Edad */}
          <div>
            <label className="label">
              Edad <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              className={`input-field ${errors.edad ? 'border-red-500' : ''}`}
              {...register('edad', {
                required: 'La edad es requerida',
                min: { value: 18, message: 'Debes ser mayor de 18 años' },
                max: { value: 100, message: 'Edad inválida' },
              })}
              placeholder="Ingresa tu edad"
            />
            {errors.edad && <p className="error-text">{errors.edad.message}</p>}
          </div>

          {/* Género */}
          <div>
            <label className="label">
              Género <span className="text-red-500">*</span>
            </label>
            <select
              className={`select-field ${errors.genero ? 'border-red-500' : ''}`}
              {...register('genero', { required: 'El género es requerido' })}
            >
              <option value="">Selecciona una opción</option>
              {generoList.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.viewValue}
                </option>
              ))}
            </select>
            {errors.genero && <p className="error-text">{errors.genero.message}</p>}
          </div>

          {/* Género Otro (condicional) */}
          {genero === 'Otro' && (
            <div className="animate-slide-up">
              <label className="label">
                Especifica tu género <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={`input-field ${errors.genero_otro ? 'border-red-500' : ''}`}
                {...register('genero_otro', { required: 'Este campo es requerido' })}
                placeholder="Especifica"
              />
              {errors.genero_otro && <p className="error-text">{errors.genero_otro.message}</p>}
            </div>
          )}

          {/* Distrito */}
          <div>
            <label className="label">
              Distrito <span className="text-red-500">*</span>
            </label>
            <select
              className={`select-field ${errors.distrito ? 'border-red-500' : ''}`}
              {...register('distrito', { required: 'El distrito es requerido' })}
            >
              <option value="">Selecciona tu distrito</option>
              {distritosLima.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.viewValue}
                </option>
              ))}
            </select>
            {errors.distrito && <p className="error-text">{errors.distrito.message}</p>}
          </div>

          {/* Es Estudiante */}
          <div>
            <label className="label">
              ¿Eres estudiante actualmente? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {yesNoOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={opt.value}
                    {...register('es_estudiante', { required: 'Este campo es requerido' })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{opt.viewValue}</span>
                </label>
              ))}
            </div>
            {errors.es_estudiante && <p className="error-text">{errors.es_estudiante.message}</p>}
          </div>

          {/* Carrera y Ciclo (condicional si es estudiante) */}
          {esEstudiante === 'SI' && (
            <div className="space-y-6 animate-slide-up">
              <div>
                <label className="label">
                  Carrera <span className="text-red-500">*</span>
                </label>
                <select
                  className={`select-field ${errors.carrera ? 'border-red-500' : ''}`}
                  {...register('carrera', { required: 'La carrera es requerida' })}
                >
                  <option value="">Selecciona tu carrera</option>
                  {carreraList.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.viewValue}
                    </option>
                  ))}
                </select>
                {errors.carrera && <p className="error-text">{errors.carrera.message}</p>}
              </div>

              <div>
                <label className="label">
                  Ciclo <span className="text-red-500">*</span>
                </label>
                <select
                  className={`select-field ${errors.ciclo ? 'border-red-500' : ''}`}
                  {...register('ciclo', { required: 'El ciclo es requerido' })}
                >
                  <option value="">Selecciona tu ciclo</option>
                  {cicloList.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.viewValue}
                    </option>
                  ))}
                </select>
                {errors.ciclo && <p className="error-text">{errors.ciclo.message}</p>}
              </div>
            </div>
          )}

          {/* Tiene Hijos */}
          <div>
            <label className="label">
              ¿Tienes hijos? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {yesNoOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={opt.value}
                    {...register('tiene_hijos', { required: 'Este campo es requerido' })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{opt.viewValue}</span>
                </label>
              ))}
            </div>
            {errors.tiene_hijos && <p className="error-text">{errors.tiene_hijos.message}</p>}
          </div>

          {/* Número de Hijos (condicional) */}
          {tieneHijos === 'SI' && (
            <div className="animate-slide-up">
              <label className="label">
                Número de hijos <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                className={`input-field ${errors.hijos ? 'border-red-500' : ''}`}
                {...register('hijos', {
                  required: 'El número de hijos es requerido',
                  min: { value: 1, message: 'Debe ser al menos 1' },
                })}
                placeholder="Cantidad"
              />
              {errors.hijos && <p className="error-text">{errors.hijos.message}</p>}
            </div>
          )}

          {/* Está Laborando */}
          <div>
            <label className="label">
              ¿Estás trabajando actualmente? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {yesNoOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={opt.value}
                    {...register('esta_laborando', { required: 'Este campo es requerido' })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{opt.viewValue}</span>
                </label>
              ))}
            </div>
            {errors.esta_laborando && <p className="error-text">{errors.esta_laborando.message}</p>}
          </div>

          {/* Puesto (condicional si está laborando) */}
          {estaLaborando === 'SI' && (
            <div className="animate-slide-up">
              <label className="label">
                Puesto de trabajo <span className="text-red-500">*</span>
              </label>
              <select
                className={`select-field ${errors.puesto ? 'border-red-500' : ''}`}
                {...register('puesto', { required: 'El puesto es requerido' })}
              >
                <option value="">Selecciona tu puesto</option>
                {puestosList.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.viewValue}
                  </option>
                ))}
              </select>
              {errors.puesto && <p className="error-text">{errors.puesto.message}</p>}
            </div>
          )}

          {/* Dependencia */}
          <div>
            <label className="label">
              Situación de vivienda <span className="text-red-500">*</span>
            </label>
            <select
              className={`select-field ${errors.dependencia ? 'border-red-500' : ''}`}
              {...register('dependencia', { required: 'Este campo es requerido' })}
            >
              <option value="">Selecciona una opción</option>
              {dependenciaList.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.viewValue}
                </option>
              ))}
            </select>
            {errors.dependencia && <p className="error-text">{errors.dependencia.message}</p>}
          </div>

          {/* Grado Académico del Padre */}
          <div>
            <label className="label">
              Grado académico del padre <span className="text-red-500">*</span>
            </label>
            <select
              className={`select-field ${errors.grado_padre ? 'border-red-500' : ''}`}
              {...register('grado_padre', { required: 'Este campo es requerido' })}
            >
              <option value="">Selecciona una opción</option>
              {gradosList.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.viewValue}
                </option>
              ))}
            </select>
            {errors.grado_padre && <p className="error-text">{errors.grado_padre.message}</p>}
          </div>

          {/* Grado Académico de la Madre */}
          <div>
            <label className="label">
              Grado académico de la madre <span className="text-red-500">*</span>
            </label>
            <select
              className={`select-field ${errors.grado_madre ? 'border-red-500' : ''}`}
              {...register('grado_madre', { required: 'Este campo es requerido' })}
            >
              <option value="">Selecciona una opción</option>
              {gradosList.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.viewValue}
                </option>
              ))}
            </select>
            {errors.grado_madre && <p className="error-text">{errors.grado_madre.message}</p>}
          </div>

          {/* Botón de Envío */}
          <div className="flex justify-end pt-6 border-t-2 border-gray-100">
            <button type="submit" className="btn-primary flex items-center gap-2">
              Continuar al Cuestionario
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
