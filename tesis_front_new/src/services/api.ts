import axios from 'axios';
import type { UserAnswers, SaveResponse } from '@/types';

// Configuración base de Axios
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor para logging (desarrollo)
apiClient.interceptors.request.use(
  (config) => {
    console.log(`📡 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ Response:`, response.status);
    return response;
  },
  (error) => {
    console.error(`❌ Error:`, error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// Servicio de API
export const apiService = {
  /**
   * Guarda una nueva encuesta y genera interpretación vía OpenAI
   * Timeout extendido a 150s para dar tiempo al modelo de IA
   */
  async saveSurvey(data: UserAnswers): Promise<SaveResponse> {
    const response = await apiClient.post<SaveResponse>('/api/tesis/save', data, {
      timeout: 150000,
    });
    return response.data;
  },

  /**
   * Actualiza el email y autorización de una encuesta
   */
  async updateEmailAuth(id: string, email: string, auth: boolean): Promise<SaveResponse> {
    const response = await apiClient.put<SaveResponse>('/api/tesis/update', {
      id,
      email,
      auth,
    });
    return response.data;
  },

  /**
   * Health check de la API
   */
  async healthCheck(): Promise<{ message: string; database: string }> {
    const response = await apiClient.get('/health');
    return response.data;
  },
};

export default apiClient;
