interface LevelCardProps {
  id: string;
  title: string;
  difficulty: number;
  description: string;
  schema: Record<string, string>;
  isActive: boolean;
  isCompleted: boolean;
  onSelect: () => void;
}

export default function LevelCard({
  id,
  title,
  difficulty,
  description,
  schema,
  isActive,
  isCompleted,
  onSelect
}: LevelCardProps) {
  return (
    <div 
      className={`
        p-4 rounded-lg border-2 cursor-pointer transition-all
        ${isActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}
        ${!isActive && !isCompleted ? 'opacity-50' : ''}
        ${isCompleted ? 'bg-green-50 border-green-500' : ''}
      `}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-medium">Level {id}: {title}</h3>
        <div className="flex items-center space-x-2">
          {Array.from({ length: difficulty }).map((_, i) => (
            <span key={i} className="text-yellow-500">★</span>
          ))}
        </div>
      </div>
      
      <p className="text-gray-600 mb-3">{description}</p>
      
      <div className="bg-gray-50 p-2 rounded text-sm">
        <div className="font-medium text-gray-700 mb-1">Expected Output Schema:</div>
        <pre className="text-xs text-gray-600">
          {JSON.stringify(schema, null, 2)}
        </pre>
      </div>
      
      {isCompleted && (
        <div className="mt-2 text-green-600 flex items-center">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Completed
        </div>
      )}
    </div>
  );
}
