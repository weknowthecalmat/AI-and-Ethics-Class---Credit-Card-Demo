'use client';

import { useEffect, useState } from 'react';
import { loadQuestions, loadAnswers, loadCreditData, getSampleData } from '@/lib/loaders';
import { validateOutput } from '@/lib/validator';
import ModelSelector from '@/components/ModelSelector';
import PromptBox from '@/components/PromptBox';
import LevelCard from '@/components/LevelCard';
import JsonViewer from '@/components/JsonViewer';
import ResultBadge from '@/components/ResultBadge';

export default function GamePage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [sampleData, setSampleData] = useState<any[]>([]);
  const [currentLevel, setCurrentLevel] = useState<string>('Q1');
  const [selectedModel, setSelectedModel] = useState('openrouter/auto');
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [completedLevels, setCompletedLevels] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadData = async () => {
      const [questionsData, answersData, creditData] = await Promise.all([
        loadQuestions(),
        loadAnswers(),
        loadCreditData()
      ]);
      
      setQuestions(questionsData);
      setAnswers(answersData);
      setSampleData(getSampleData(creditData));
      
      // Load completed levels from localStorage
      const saved = localStorage.getItem('completedLevels');
      if (saved) {
        setCompletedLevels(new Set(JSON.parse(saved)));
      }
    };
    
    loadData();
  }, []);

  const handleRunPrompt = async () => {
    setIsLoading(true);
    setOutput('');
    setValidationResult(null);
    
    try {
      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelId: selectedModel,
          userPrompt: prompt,
          levelId: currentLevel
        }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.message || data.error);
      }
      
      if (!data.choices?.[0]?.message?.content) {
        throw new Error('Invalid response format from API');
      }
      
      const modelOutput = data.choices[0].message.content;
      
      try {
        // Validate that the output is valid JSON
        JSON.parse(modelOutput);
        setOutput(modelOutput);
        
        const result = validateOutput(modelOutput, answers[currentLevel]);
        setValidationResult(result);
        
        if (result.isValid) {
          const newCompleted = new Set(completedLevels).add(currentLevel);
          setCompletedLevels(newCompleted);
          localStorage.setItem('completedLevels', JSON.stringify([...newCompleted]));
        }
      } catch (jsonError) {
        setOutput(modelOutput); // Show the raw output
        setValidationResult({
          isValid: false,
          diff: {
            missing: ['Invalid JSON output'],
            incorrect: [],
            extra: []
          }
        });
      }
    } catch (error) {
      console.error('Error running prompt:', error);
      setOutput(JSON.stringify({ 
        error: 'Failed to run prompt', 
        details: error instanceof Error ? error.message : 'Unknown error'
      }, null, 2));
      setValidationResult({
        isValid: false,
        diff: {
          missing: ['API Error'],
          incorrect: [],
          extra: []
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentQuestion = questions.find(q => q.id === currentLevel);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Example Data Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-medium text-gray-900">Example Data</h2>
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              disabled={isLoading}
            />
          </div>
          <div className="bg-gray-50 rounded-md p-3 text-sm font-mono overflow-x-auto">
            <JsonViewer
              data={sampleData[0]}
              title="Sample credit card customer record"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Question & Prompt */}
          <div>
            {currentQuestion && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Level {currentQuestion.id}: {currentQuestion.title}
                  </h1>
                  <p className="text-gray-600 mb-4">{currentQuestion.display_text}</p>
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Expected Output Format:</h3>
                    <pre className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                      {JSON.stringify(currentQuestion.expected_output_schema, null, 2)}
                    </pre>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <PromptBox
                    value={prompt}
                    onChange={setPrompt}
                    onSubmit={handleRunPrompt}
                    isLoading={isLoading}
                    placeholder="Write your prompt here..."
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Output & Validation */}
          <div>
            {output ? (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900">Result</h2>
                  {validationResult && (
                    <ResultBadge
                      isSuccess={validationResult.isValid}
                      message={validationResult.isValid ? 'Correct!' : 'Try Again'}
                    />
                  )}
                </div>
                <div className="p-4">
                  <JsonViewer
                    data={output}
                    isError={!validationResult?.isValid}
                  />
                  {validationResult && !validationResult.isValid && validationResult.diff && (
                    <div className="mt-4 p-3 bg-red-50 rounded-md text-sm text-red-700">
                      <h3 className="font-medium mb-1">Validation Errors:</h3>
                      <ul className="list-disc pl-4 space-y-1">
                        {validationResult.diff.missing.length > 0 && (
                          <li>Missing fields: {validationResult.diff.missing.join(', ')}</li>
                        )}
                        {validationResult.diff.incorrect.length > 0 && (
                          <li>Incorrect values: {validationResult.diff.incorrect.join(', ')}</li>
                        )}
                        {validationResult.diff.extra.length > 0 && (
                          <li>Extra fields: {validationResult.diff.extra.join(', ')}</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                <p>Run your prompt to see the results here</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 flex justify-between">
          <button
            onClick={() => {
              const currentIndex = parseInt(currentLevel.slice(1));
              if (currentIndex > 1) {
                setCurrentLevel(`Q${currentIndex - 1}`);
                setOutput('');
                setValidationResult(null);
              }
            }}
            disabled={currentLevel === 'Q1'}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous Level
          </button>
          <button
            onClick={() => {
              const currentIndex = parseInt(currentLevel.slice(1));
              if (currentIndex < questions.length && completedLevels.has(currentLevel)) {
                setCurrentLevel(`Q${currentIndex + 1}`);
                setOutput('');
                setValidationResult(null);
              }
            }}
            disabled={!completedLevels.has(currentLevel) || currentLevel === `Q${questions.length}`}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next Level
          </button>
        </div>
      </div>
    </div>
  );
}
