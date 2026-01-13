export interface SlideContent {
  id: string;
  title: string;
  subtitle?: string;
  content: string[];
  extra?: string;
  icon?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}