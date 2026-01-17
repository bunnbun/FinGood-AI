
export interface Expense {
  id: string;
  name: string;
  amount: number;
  date: string;
}

export interface InvestmentStep {
  step: number;
  title: string;
  description: string;
  action: string;
}

export interface AIRoadmap {
  summary: string;
  budgetScore: number;
  steps: InvestmentStep[];
}
