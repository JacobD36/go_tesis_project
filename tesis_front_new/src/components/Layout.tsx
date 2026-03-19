import { ReactNode } from 'react';
import { BookOpen, Users, Brain } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen py-8 px-4">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 border-t-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Cuestionario de Tesis
                </h1>
                <p className="text-gray-600 text-sm md:text-base">
                  Test caracterológico y sentido de vida
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>Anónimo</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-indigo-600" />
                <span>50 preguntas</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto">
        {children}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto mt-12 text-center text-gray-600 text-sm">
        <div className="card py-4">
          <p>
            <span className="font-semibold">Confidencial</span> - Los datos recopilados son para fines académicos únicamente
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Universidad • Investigación de Tesis • {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
