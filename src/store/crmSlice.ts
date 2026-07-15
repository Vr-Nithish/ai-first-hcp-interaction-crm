import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { HCP, Interaction, ChatMessage } from '../types';

export interface CRMState {
  hcps: HCP[];
  interactions: Interaction[];
  currentForm: Partial<Interaction>;
  chatHistory: ChatMessage[];
  selectedHcpId: string | null;
  loading: boolean;
  error: string | null;
  isAiProcessing: boolean;
}

const mockHcps: HCP[] = [
  {
    id: 'hcp-1',
    name: 'Dr. Evelyn Martinez',
    title: 'Chief of Cardiology',
    specialty: 'Cardiovascular Disease',
    hospital: 'St. Jude Heart Institute',
    email: 'evelyn.martinez@stjude.org',
    phone: '(555) 019-2831',
    lastInteractionDate: '2026-06-25',
    sentimentTrend: 'positive',
  },
  {
    id: 'hcp-2',
    name: 'Dr. Aris Vance',
    title: 'Senior Oncologist',
    specialty: 'Oncology & Hematology',
    hospital: 'MD Anderson Oncology Center',
    email: 'a.vance@mdanderson.org',
    phone: '(555) 014-9988',
    lastInteractionDate: '2026-07-01',
    sentimentTrend: 'neutral',
  },
  {
    id: 'hcp-3',
    name: 'Dr. Sarah Jenkins',
    title: 'Associate Professor',
    specialty: 'Pediatrics',
    hospital: 'Apollo Children Hospital',
    email: 'sarah.jenkins@apollo.edu',
    phone: '(555) 012-7474',
    lastInteractionDate: '2026-06-12',
    sentimentTrend: 'positive',
  },
];

const mockInteractions: Interaction[] = [
  {
    id: 'int-1',
    hcpId: 'hcp-1',
    hcpName: 'Dr. Evelyn Martinez',
    hospital: 'St. Jude Heart Institute',
    type: 'Face-to-Face',
    date: '2026-06-25',
    time: '14:30',
    duration: 30,
    attendees: ['Dr. Evelyn Martinez', 'Nithish (Medical Rep)'],
    topics: ['Repatha Efficacy', 'Clinical trial data block B'],
    summary: 'Met with Dr. Martinez to discuss Repatha lipid levels lowering clinical results. She was highly receptive to the 2-year outcome results and requested a hard copy of the study.',
    materialsShared: ['Repatha Brochure', 'FOURIER Trial Paper'],
    samplesDistributed: [
      { product: 'Repatha 140mg/mL Syringe', quantity: 3 },
    ],
    sentiment: 'very-positive',
    outcomes: 'Dr. Martinez agreed to prescribe Repatha for her high-risk cardiovascular patients.',
    followupActions: 'Deliver study paper and coordinate next Monday check-in.',
    aiSuggestedFollowups: [
      'Email the digital link to the FOURIER Trial results.',
      'Check back in 2 weeks about sample patient experiences.',
    ],
  },
  {
    id: 'int-2',
    hcpId: 'hcp-2',
    hcpName: 'Dr. Aris Vance',
    hospital: 'MD Anderson Oncology Center',
    type: 'Video Call',
    date: '2026-07-01',
    time: '10:00',
    duration: 15,
    attendees: ['Dr. Aris Vance', 'Nithish (Medical Rep)'],
    topics: ['Keytruda Indications', 'Patient Copay Program'],
    summary: 'Discussed Keytruda indications for newly diagnosed non-small cell lung cancer patients. He was concerned about patient access and affordability.',
    materialsShared: ['Patient Access Pamphlet'],
    samplesDistributed: [],
    sentiment: 'neutral',
    outcomes: 'Patient copay card shared; Dr. Vance will evaluate the financial coverage.',
    followupActions: 'Send follow-up details of the Copay assistance program via email.',
    aiSuggestedFollowups: [
      'Send Keytruda Copay assistance program PDF link.',
      'Schedule a follow-up call with his clinical coordinator next week.',
    ],
  },
];

const initialFormState: Partial<Interaction> = {
  hcpName: '',
  hospital: '',
  type: 'Face-to-Face',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
  duration: 20,
  attendees: [],
  topics: [],
  summary: '',
  materialsShared: [],
  samplesDistributed: [],
  sentiment: 'neutral',
  outcomes: '',
  followupActions: '',
  aiSuggestedFollowups: [],
};

const initialState: CRMState = {
  hcps: mockHcps,
  interactions: mockInteractions,
  currentForm: initialFormState,
  chatHistory: [
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: "Hello! I am your AI Copilot. You can talk to me naturally about your meetings, and I will automatically extract and fill the HCP interaction details on the left. Try typing: 'Today I met Dr. Sarah Jenkins at Apollo Children Hospital to talk about Repatha. She liked it and asked for clinical trials. I gave her 2 samples. Follow up next Monday.'",
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    },
  ],
  selectedHcpId: null,
  loading: false,
  error: null,
  isAiProcessing: false,
};

const crmSlice = createSlice({
  name: 'crm',
  initialState,
  reducers: {
    updateForm: (state, action: PayloadAction<Partial<Interaction>>) => {
      state.currentForm = { ...state.currentForm, ...action.payload };
    },
    resetForm: (state) => {
      state.currentForm = {
        ...initialFormState,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
      };
    },
    addInteraction: (state, action: PayloadAction<Interaction>) => {
      state.interactions.unshift(action.payload);
      // Update last interaction date on HCP
      const hcp = state.hcps.find(h => h.id === action.payload.hcpId || h.name === action.payload.hcpName);
      if (hcp) {
        hcp.lastInteractionDate = action.payload.date;
        if (action.payload.sentiment === 'very-positive' || action.payload.sentiment === 'positive') {
          hcp.sentimentTrend = 'positive';
        } else if (action.payload.sentiment === 'negative') {
          hcp.sentimentTrend = 'negative';
        } else {
          hcp.sentimentTrend = 'neutral';
        }
      }
    },
    updateInteraction: (state, action: PayloadAction<Interaction>) => {
      const idx = state.interactions.findIndex(i => i.id === action.payload.id);
      if (idx !== -1) {
        state.interactions[idx] = action.payload;
      }
    },
    addChatMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.chatHistory.push(action.payload);
    },
    setSelectedHcpId: (state, action: PayloadAction<string | null>) => {
      state.selectedHcpId = action.payload;
    },
    setAiProcessing: (state, action: PayloadAction<boolean>) => {
      state.isAiProcessing = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  updateForm,
  resetForm,
  addInteraction,
  updateInteraction,
  addChatMessage,
  setSelectedHcpId,
  setAiProcessing,
  setLoading,
  setError,
} = crmSlice.actions;

export default crmSlice.reducer;
