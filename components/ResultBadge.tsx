interface ResultBadgeProps {
  isSuccess: boolean;
  message: string;
}

export default function ResultBadge({ isSuccess, message }: ResultBadgeProps) {
  return (
    <div
      className={`
        inline-flex items-center px-3 py-1 rounded-full text-sm font-medium
        ${isSuccess 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
        }
      `}
    >
      <span className="mr-1.5">
        {isSuccess ? '✓' : '✕'}
      </span>
      {message}
    </div>
  );
}
