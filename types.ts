
export enum AppState {
  UPLOAD,
  SUMMARIZING,
  SUMMARY_REVIEW,
  GENERATING_QUIZ,
  QUIZ,
  STORE,
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  coins: number;
  price: number;
  description: string;
  bgColor: string;
}

export interface ChatMessage {
    sender: 'user' | 'ai' | 'system';
    text: string;
}
