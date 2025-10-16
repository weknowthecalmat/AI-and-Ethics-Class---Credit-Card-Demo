import { NextResponse } from 'next/server';
import getConfig from 'next/config';
import fs from 'fs';
import path from 'path';

const { serverRuntimeConfig } = getConfig();
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Helper to extract minimal data needed for each question
function getMinimalData(data: any[], fields: string[]): any[] {
  return data.map(item => {
    const minimal: any = {};
    fields.forEach(field => {
      if (field in item) {
        minimal[field] = item[field];
      }
    });
    return minimal;
  });
}

export async function POST(request: Request) {
  try {
    const { modelId, systemPrompt, userPrompt, levelId } = await request.json();
    
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error('OpenRouter API key not found in environment');
      return NextResponse.json(
        { 
          error: 'Failed to run prompt',
          details: 'OpenRouter API key not configured'
        },
        { status: 500 }
      );
    }

    // Read data file directly from the filesystem
    let fullData;
    try {
      const dataPath = path.join(process.cwd(), 'public', 'data', 'credit_card_customers.json');
      const fileContent = fs.readFileSync(dataPath, 'utf8');
      fullData = JSON.parse(fileContent);
    } catch (error) {
      console.error('Error reading data file:', error);
      return NextResponse.json(
        { 
          error: 'Failed to run prompt',
          details: 'Could not load customer data'
        },
        { status: 500 }
      );
    }
    
    // Extract minimal data needed for the question
    const relevantFields = userPrompt.toLowerCase().includes('credit_score') 
      ? ['customer_id', 'credit_score']
      : ['customer_id', 'credit_score', 'late_payments', 'total_spend_12m'];
    
    const minimalData = getMinimalData(fullData.rows, relevantFields);
    
    // Format the prompt with the data
    const formattedPrompt = `Given this credit card customer dataset:\n${JSON.stringify(minimalData, null, 2)}\n\nTask: ${userPrompt}\n\nRespond with ONLY a JSON object containing customer_id and credit_score. No other text or formatting.`;
    
    console.log('Making request to OpenRouter with formatted prompt');
    
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}`,
      },
      body: JSON.stringify({
        model: modelId,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'system', content: 'You are a JSON-only assistant. Return raw JSON objects without any markdown formatting, explanation, or backticks. The response should be parseable by JSON.parse().' },
          { role: 'user', content: formattedPrompt }
        ]
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('OpenRouter API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData
      });
      
      return NextResponse.json(
        { 
          error: 'Failed to run prompt',
          details: errorData?.error?.message || response.statusText || 'OpenRouter API error'
        },
        { status: 500 }
      );
    }
    
    try {
      const data = await response.json();
      
      if (!data.choices?.[0]?.message?.content) {
        throw new Error('Invalid response format from OpenRouter');
      }
      
      const modelOutput = data.choices[0].message.content;
      
      // Ensure the output is valid JSON
      try {
        JSON.parse(modelOutput);
      } catch (jsonError) {
        return NextResponse.json(
          { 
            error: 'Failed to run prompt',
            details: 'Model did not return valid JSON'
          },
          { status: 500 }
        );
      }
      
      return NextResponse.json({
        choices: [{
          message: {
            content: modelOutput
          }
        }]
      });
    } catch (error) {
      console.error('Error processing OpenRouter response:', error);
      return NextResponse.json(
        { 
          error: 'Failed to run prompt',
          details: error instanceof Error ? error.message : 'Error processing model response'
        },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error('Error in /api/llm:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
