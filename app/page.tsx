import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Prompt Engineering Game
          </h1>
          <p className="mt-3 text-lg text-gray-600">
            Master prompt engineering through real-world data challenges
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-600 mb-6">
            Progress through 7 levels by crafting prompts that generate
            exact JSON matches for credit card customer data analysis.
          </p>
          
          <Link
            href="/game"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200"
          >
            Start Game
          </Link>
        </div>
      </div>
    </div>
  );
}
