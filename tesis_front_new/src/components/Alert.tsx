import { AlertCircle } from 'lucide-react';

interface AlertProps {
  type?: 'info' | 'warning' | 'success' | 'error';
  message: string;
}

export default function Alert({ type = 'info', message }: AlertProps) {
  const baseClasses = 'p-4 rounded-lg border-l-4 flex items-start gap-3 animate-fade-in';
  
  const typeClasses = {
    info: 'bg-blue-50 border-blue-500 text-blue-900',
    warning: 'bg-yellow-50 border-yellow-500 text-yellow-900',
    success: 'bg-green-50 border-green-500 text-green-900',
    error: 'bg-red-50 border-red-500 text-red-900',
  };

  const iconColors = {
    info: 'text-blue-500',
    warning: 'text-yellow-500',
    success: 'text-green-500',
    error: 'text-red-500',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type]}`}>
      <AlertCircle className={`w-5 h-5 flex-shrink-0 ${iconColors[type]}`} />
      <p className="text-sm leading-relaxed">{message}</p>
    </div>
  );
}
