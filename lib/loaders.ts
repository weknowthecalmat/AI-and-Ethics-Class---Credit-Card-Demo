interface Question {
  id: string;
  title: string;
  difficulty: number;
  prompt_style: string;
  display_text: string;
  expected_output_schema: Record<string, string>;
  validation: string;
  one_shot_example?: {
    instruction: string;
    example_output: Record<string, any>;
  };
}

interface CreditCustomer {
  customer_id: number;
  name: string;
  age: number;
  state: string;
  income: number;
  credit_score: number;
  credit_limit: number;
  balance: number;
  utilization: number;
  late_payments: number;
  total_spend_12m: number;
  opened_date: string;
  reward_tier: string;
  segment: string;
}

interface CreditData {
  dataset_name: string;
  rows: CreditCustomer[];
}

export async function loadQuestions(): Promise<Question[]> {
  const response = await fetch('/data/questions.json');
  return response.json();
}

export async function loadAnswers(): Promise<Record<string, any>> {
  const response = await fetch('/data/answers.json');
  return response.json();
}

export async function loadCreditData(): Promise<CreditData> {
  const response = await fetch('/data/credit_card_customers.json');
  return response.json();
}

// Get a small sample of credit data for display/model context
export function getSampleData(data: CreditData, count: number = 3): CreditCustomer[] {
  return data.rows.slice(0, count);
}

// Helper to format JSON for display
export function formatJson(obj: any): string {
  return JSON.stringify(obj, null, 2);
}
