import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { UserInfo, DataSend, UserAnswers } from '@/types';

interface AppStore {
  // Estado del usuario
  userInfo: UserInfo | null;
  loading: boolean;

  // Estado de la encuesta
  testId: number;
  currentQuestion: number;
  answers: DataSend[];

  // ID del registro guardado
  savedId: string | null;

  // Acciones para el usuario
  setUserInfo: (user: UserInfo) => void;
  clearUser: () => void;

  // Acciones para la encuesta
  setTest: (testId: number) => void;
  nextQuestion: () => void;
  addAnswer: (answer: DataSend) => void;
  setSavedId: (id: string) => void;

  // Utilidades
  setLoading: (loading: boolean) => void;
  reset: () => void;

  // LocalStorage helpers
  getUserAnswers: () => UserAnswers | null;
  hasLocalData: () => boolean;
}

const initialState = {
  userInfo: null,
  loading: false,
  testId: 1,
  currentQuestion: 0,
  answers: [],
  savedId: null,
};

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Usuario
      setUserInfo: (user) => {
        set({ userInfo: user, loading: false });
      },

      clearUser: () => {
        set({ userInfo: null });
      },

      // Encuesta
      setTest: (testId) => {
        set({ testId, currentQuestion: 0 });
      },

      nextQuestion: () => {
        set((state) => ({ currentQuestion: state.currentQuestion + 1 }));
      },

      addAnswer: (answer) => {
        set((state) => ({
          answers: [...state.answers, answer],
        }));
      },

      setSavedId: (id) => {
        set({ savedId: id });
      },

      // Utilidades
      setLoading: (loading) => {
        set({ loading });
      },

      reset: () => {
        set(initialState);
      },

      getUserAnswers: () => {
        const state = get();
        if (!state.userInfo) return null;
        return {
          user: state.userInfo,
          data: state.answers,
        };
      },

      hasLocalData: () => {
        const state = get();
        return state.userInfo !== null;
      },
    }),
    {
      name: 'tesis-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userInfo: state.userInfo,
        testId: state.testId,
        currentQuestion: state.currentQuestion,
        answers: state.answers,
        savedId: state.savedId,
      }),
    }
  )
);
