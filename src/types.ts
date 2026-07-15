export interface HCP {
  id: string;
  name: string;
  title: string;
  specialty: string;
  hospital: string;
  email: string;
  phone: string;
  lastInteractionDate?: string;
  sentimentTrend?: 'positive' | 'neutral' | 'negative';
}

export type InteractionType = 'Face-to-Face' | 'Video Call' | 'Email' | 'Phone Call' | 'Lunch & Learn';

export type HCPSentiment = 'very-positive' | 'positive' | 'neutral' | 'negative';

export interface Interaction {
  id: string;
  hcpId: string;
  hcpName: string;
  hospital: string;
  type: InteractionType;
  date: string;
  time: string;
  duration: number; // minutes
  attendees: string[];
  topics: string[];
  summary: string;
  materialsShared: string[];
  samplesDistributed: { product: string; quantity: number }[];
  sentiment: HCPSentiment;
  outcomes: string;
  followupActions: string;
  aiSuggestedFollowups: string[];
  savedAt?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  extractedData?: Partial<Interaction>;
  isSystemMessage?: boolean;
}

export interface ProductInsight {
  product: string;
  recommendedNextSteps: string;
  keyTopicsOfInterest: string[];
}

export interface HCPActivityHistory {
  id: string;
  date: string;
  type: string;
  summary: string;
  sentiment: string;
}
