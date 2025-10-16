'use client';

import { useEffect, useState } from 'react';
import { loadQuestions, loadAnswers, loadCreditData, getSampleData } from '@/lib/loaders';
import { validateOutput } from '@/lib/validator';
import ModelSelector from '@/components/ModelSelector';
import PromptBox from '@/components/PromptBox';
import JsonViewer from '@/components/JsonViewer';
import ResultBadge from '@/components/ResultBadge';

interface ModelResult {
  output: string;
  isValid: boolean;
  isLoading: boolean;
  error?: string;
}

export default function LabPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [sampleData, setSampleData] = useState<any[]>([]);
  const [currentLevel, setCurrentLevel] = useState<string>('Q1');
  
  const [leftModel, setLeftModel] = useState('openrouter/auto');
  const [rightModel, setRightModel] = useState('anthropic/claude-3-sonnet');
  const [prompt, setPrompt] = useState('');
  
  const [leftResult, setLeftResult] = useState<ModelResult>({
    output: '',
    isValid: false,
    isLoading: false
  });
  const [rightResult, setRightResult] = useState<ModelResult>({
    output: '',
    isValid: false,
    isLoading: false
  });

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
    };
    
    loadData();
  }, []);

  const runModel = async (modelId: string, side: 'left' | 'right') => {
    const setResult = side === 'left' ? setLeftResult : setRightResult;
    
    setResult(prev => ({ ...prev, isLoading: true, error: undefined }));
    
    try {
      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelId,
          userPrompt: prompt,
          levelId: currentLevel
        }),
      });
      
      const data = await response.json();
      const modelOutput = data.choices[0].message.content;
      const validationResult = validateOutput(modelOutput, answers[currentLevel]);
      
      setResult({
        output: modelOutput,
        isValid: validationResult.isValid,
        isLoading: false
      });
      
    } catch (error) {
      setResult({
        output: '',
        isValid: false,
        isLoading: false,
        error: 'Failed to run model'
      });
    }
  };

  const currentQuestion = questions.find(q => q.id === currentLevel);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Model Lab
          </h1>
          <p className="text-gray-600">
            Compare how different models handle the same prompt. Select a level,
            write your prompt, and see how two models perform side by side.
          </p>
        </div>
        
        {/* Level Selector */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Level
          </label>
          <select
            value={currentLevel}
            onChange={(e) => setCurrentLevel(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            {questions.map((q) => (
              <option key={q.id} value={q.id}>
                Level {q.id}: {q.title}
              </option>
            ))}
          </select>
        </div>
        
        {currentQuestion && (
          <>
            {/* Challenge Description */}
            <div className="bg-white p-4 rounded-lg shadow mb-8">
              <h2 className="text-lg font-medium text-gray-900 mb-2">
                Challenge
              </h2>
              <p className="text-gray-600 mb-4">
                {currentQuestion.display_text}
              </p>
              <div className="bg-gray-50 p-3 rounded">
                <h3 className="text-sm font-medium text-gray-700 mb-1">
                  Expected Output Schema:
                </h3>
                <pre className="text-xs text-gray-600">
                  {JSON.stringify(currentQuestion.expected_output_schema, null, 2)}
                </pre>
              </div>
            </div>
            
            {/* Sample Data */}
            <div className="bg-white p-4 rounded-lg shadow mb-8">
              <JsonViewer
                data={sampleData}
                title="Sample Data (First 3 Rows)"
              />
            </div>
            
            {/* Prompt Input */}
            <div className="bg-white p-4 rounded-lg shadow mb-8">
              <PromptBox
                value={prompt}
                onChange={setPrompt}
                onSubmit={() => {
                  runModel(leftModel, 'left');
                  runModel(rightModel, 'right');
                }}
                isLoading={leftResult.isLoading || rightResult.isLoading}
              />
            </div>
            
            {/* Model Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Model */}
              <div className="space-y-4">
                <ModelSelector
                  selectedModel={leftModel}
                  onModelChange={setLeftModel}
                  disabled={leftResult.isLoading}
                />
                
                {(leftResult.output || leftResult.error) && (
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-medium text-gray-900">
                        Output
                      </h3>
                      {!leftResult.error && (
                        <ResultBadge
                          isSuccess={leftResult.isValid}
                          message={leftResult.isValid ? 'Success!' : 'Try Again'}
                        />
                      )}
                    </div>
                    <JsonViewer
                      data={leftResult.error || leftResult.output}
                      isError={!!leftResult.error || !leftResult.isValid}
                    />
                  </div>
                )}
              </div>
              
              {/* Right Model */}
              <div className="space-y-4">
                <ModelSelector
                  selectedModel={rightModel}
                  onModelChange={setRightModel}
                  disabled={rightResult.isLoading}
                />
                
                {(rightResult.output || rightResult.error) && (
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-medium text-gray-900">
                        Output
                      </h3>
                      {!rightResult.error && (
                        <ResultBadge
                          isSuccess={rightResult.isValid}
                          message={rightResult.isValid ? 'Success!' : 'Try Again'}
                        />
                      )}
                    </div>
                    <JsonViewer
                      data={rightResult.error || rightResult.output}
                      isError={!!rightResult.error || !rightResult.isValid}
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
