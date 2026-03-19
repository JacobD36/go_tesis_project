interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
}

export default function ProgressBar({ current, total, label }: ProgressBarProps) {
  const percentage = Math.round((current / total) * 100);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-gray-700">
          {label || 'Progreso'}
        </span>
        <span className="text-sm font-bold text-blue-600">
          {current} / {total}
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500 ease-out shadow-md"
          style={{ width: `${percentage}%` }}
        >
          <div className="h-full w-full bg-white/20 animate-pulse-slow" />
        </div>
      </div>

      <div className="mt-1 text-right">
        <span className="text-xs font-medium text-gray-600">
          {percentage}% completado
        </span>
      </div>
    </div>
  );
}
