interface JsonViewerProps {
  data: any;
  title?: string;
  isError?: boolean;
  onCopy?: () => void;
}

export default function JsonViewer({
  data,
  title,
  isError = false,
  onCopy
}: JsonViewerProps) {
  const formattedJson = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  
  return (
    <div className="w-full">
      {title && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-gray-700">{title}</span>
          {onCopy && (
            <button
              onClick={onCopy}
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              Copy
            </button>
          )}
        </div>
      )}
      <pre
        className={`
          p-4 rounded-md font-mono text-sm overflow-x-auto
          ${isError ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-800'}
        `}
      >
        {formattedJson}
      </pre>
    </div>
  );
}
