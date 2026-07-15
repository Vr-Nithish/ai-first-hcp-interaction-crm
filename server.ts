import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy initialize Gemini API client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Mock DB in-memory for our interactive live demo
let databaseInteractions = [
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
    samplesDistributed: [{ product: 'Repatha 140mg/mL Syringe', quantity: 3 }],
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

const mockHcpHistory = {
  'hcp-1': {
    name: 'Dr. Evelyn Martinez',
    insights: 'Mainly interested in clinical outcomes and outcome-based pricing. Strong adopter of lipid-lowering therapies.',
    recommendedNextVisit: 'Within 14 days, with clinical paper printed.',
    segment: 'A (High Volume)',
  },
  'hcp-2': {
    name: 'Dr. Aris Vance',
    insights: 'Highly research-driven, focuses heavily on progression-free survival (PFS) charts. Sensitive to out-of-pocket costs.',
    recommendedNextVisit: 'Within 30 days, to present new efficacy data sheet.',
    segment: 'A (Premium Clinical Trial Partner)',
  },
  'hcp-3': {
    name: 'Dr. Sarah Jenkins',
    insights: 'Familiar with pediatric vaccines and child immunologies. Prefers quick face-to-face updates or virtual emails.',
    recommendedNextVisit: 'Within 7 days, to follow up on vaccine supply questions.',
    segment: 'B (High Potential)',
  },
};

// API: Get all interactions
app.get('/api/interactions', (req, res) => {
  res.json({ success: true, data: databaseInteractions });
});

// API: Save interaction (Create)
app.post('/api/interactions', (req, res) => {
  const newInt = {
    id: `int-${Date.now()}`,
    ...req.body,
    savedAt: new Date().toISOString(),
  };
  databaseInteractions.unshift(newInt);
  res.json({ success: true, data: newInt });
});

// API: Update interaction
app.put('/api/interactions/:id', (req, res) => {
  const { id } = req.params;
  const idx = databaseInteractions.findIndex(i => i.id === id);
  if (idx !== -1) {
    databaseInteractions[idx] = { ...databaseInteractions[idx], ...req.body };
    res.json({ success: true, data: databaseInteractions[idx] });
  } else {
    res.status(404).json({ success: false, error: 'Interaction not found' });
  }
});

// API: Search interactions
app.get('/api/search', (req, res) => {
  const query = (req.query.q || '').toString().toLowerCase();
  const filtered = databaseInteractions.filter(i => 
    i.hcpName.toLowerCase().includes(query) ||
    i.hospital.toLowerCase().includes(query) ||
    i.summary.toLowerCase().includes(query) ||
    i.topics.some(t => t.toLowerCase().includes(query))
  );
  res.json({ success: true, data: filtered });
});

// API: Get HCP insights
app.get('/api/insights/:hcpId', (req, res) => {
  const hcpId = req.params.hcpId as keyof typeof mockHcpHistory;
  const hcpInsight = mockHcpHistory[hcpId] || {
    name: 'HCP',
    insights: 'Standard profile. Focus on safety data and sample requests.',
    recommendedNextVisit: 'Next standard cycle (30 days).',
    segment: 'C',
  };
  res.json({ success: true, data: hcpInsight });
});

// API: AI Copilot Agent Chat Endpoint
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, error: 'Message is required' });
  }

  try {
    const ai = getGeminiClient();

    if (!ai) {
      // In development / absence of API Key, return smart simulated agentic response
      console.log('Gemini API key is not set or running offline. Simulating agentic extraction...');
      const response = simulateAgentResponse(message);
      return res.json({ success: true, ...response });
    }

    const systemPrompt = `You are an AI-first CRM Assistant for a pharmaceutical Medical Representative.
You must process natural language input about a meeting with a Healthcare Professional (HCP).

Your objective is to:
1. Generate an enterprise-grade medical rep meeting summary.
2. Determine which tool needs to be executed based on user intent:
   - "log_interaction": If the rep describes a meeting they had and wants to log it.
   - "edit_interaction": If the rep wants to update or change details of a previous meeting.
   - "search_interaction": If the rep is searching for a past meeting or asking what they discussed.
   - "generate_followup": If the rep asks for follow-up materials, next actions, or draft follow-up emails.
   - "hcp_insights": If the rep asks for background on a doctor, their preferences, or recommendation for next visit.
3. Automatically extract the following structured entities from the text (or match against known values):
   - Doctor/HCP Name (e.g. Dr. Sarah Jenkins)
   - Hospital name (e.g. Apollo Hospital, St. Jude)
   - Interaction Type (e.g. Face-to-Face, Video Call, Email, Phone Call)
   - Meeting date (default to today if not mentioned: use 2026-07-08)
   - Meeting duration (default to 20 minutes)
   - Attendees list
   - Topics discussed (e.g. Repatha, efficacy, safety, clinical trials)
   - Sentiment (very-positive, positive, neutral, negative)
   - Outcomes (e.g. what doctor agreed or requested)
   - Follow-up Actions (e.g. next steps or materials to send)
   - AI Suggested Follow-ups (provide 2-3 specific pharmaceutical followup bullets)
   - Materials shared (e.g. Brochures, Clinical study results)
   - Samples distributed: name of product and quantity (e.g. 2 vials of product X)

You must return a JSON response adhering EXACTLY to the following schema structure. Ensure responseMimeType is set to 'application/json'.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        message: {
          type: Type.STRING,
          description: "A professional and warm conversational response from the AI Copilot to the medical rep, summarizing what actions it took.",
        },
        toolUsed: {
          type: Type.STRING,
          description: "The name of the tool invoked: 'log_interaction' | 'edit_interaction' | 'search_interaction' | 'generate_followup' | 'hcp_insights'",
        },
        toolOutput: {
          type: Type.STRING,
          description: "Detailed descriptive text output of the tool, e.g. recommended next visit date, study details, follow-up email drafts, or past meeting summaries.",
        },
        extractedFields: {
          type: Type.OBJECT,
          description: "Structured extraction of CRM fields to automatically populate the left side log form.",
          properties: {
            hcpName: { type: Type.STRING },
            hospital: { type: Type.STRING },
            type: { type: Type.STRING },
            date: { type: Type.STRING },
            duration: { type: Type.INTEGER },
            attendees: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            topics: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            summary: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            outcomes: { type: Type.STRING },
            followupActions: { type: Type.STRING },
            materialsShared: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            samplesDistributed: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  product: { type: Type.STRING },
                  quantity: { type: Type.INTEGER }
                },
                required: ["product", "quantity"]
              }
            },
            aiSuggestedFollowups: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      },
      required: ["message", "toolUsed", "extractedFields"]
    };

    const promptContext = `
Chat history context:
${JSON.stringify(history || [])}

Current user prompt:
"${message}"
`;

    const geminiRes = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptContext,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      }
    });

    const parsedResponse = JSON.parse(geminiRes.text || '{}');
    return res.json({ success: true, ...parsedResponse });

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error processing AI chat request. Using smart simulated fallback.',
      ...simulateAgentResponse(message)
    });
  }
});

// Smart simulation of the LangGraph agent for seamless execution offline/fallback
function simulateAgentResponse(input: string) {
  const lower = input.toLowerCase();
  
  // Default values
  let hcpName = '';
  let hospital = '';
  let type = 'Face-to-Face';
  let date = '2026-07-08';
  let topics: string[] = [];
  let sentiment = 'neutral';
  let outcomes = '';
  let followupActions = '';
  let materialsShared: string[] = [];
  let samples: any[] = [];
  let summary = '';
  let toolUsed = 'log_interaction';
  let toolOutput = '';
  let message = '';

  // Determine Doctor & Hospital
  if (lower.includes('jenkins') || lower.includes('sarah')) {
    hcpName = 'Dr. Sarah Jenkins';
    hospital = 'Apollo Children Hospital';
  } else if (lower.includes('martinez') || lower.includes('evelyn')) {
    hcpName = 'Dr. Evelyn Martinez';
    hospital = 'St. Jude Heart Institute';
  } else if (lower.includes('vance') || lower.includes('aris')) {
    hcpName = 'Dr. Aris Vance';
    hospital = 'MD Anderson Oncology Center';
  } else if (lower.includes('smith')) {
    hcpName = 'Dr. Smith';
    hospital = 'Apollo Hospital';
  } else {
    hcpName = 'Dr. Sarah Jenkins'; // fallback
    hospital = 'Apollo Children Hospital';
  }

  // Determine Product / Topics
  if (lower.includes('repatha')) {
    topics.push('Repatha Efficacy');
    materialsShared.push('Repatha Brochure');
  }
  if (lower.includes('keytruda')) {
    topics.push('Keytruda Indications');
    materialsShared.push('Keytruda Clinical Trials sheet');
  }
  if (topics.length === 0) {
    topics.push('Product X Efficacy');
    materialsShared.push('Product X Clinical Brochure');
  }

  // Sentiment Analysis
  if (lower.includes('liked') || lower.includes('great') || lower.includes('receptive') || lower.includes('impressed')) {
    sentiment = 'very-positive';
  } else if (lower.includes('dislike') || lower.includes('concerned') || lower.includes('skeptical')) {
    sentiment = 'negative';
  } else {
    sentiment = 'positive';
  }

  // Extract Samples
  if (lower.includes('sample') || lower.includes('give') || lower.includes('gave') || lower.includes('distribute')) {
    const qtyMatch = lower.match(/(\d+)\s+sample/);
    const qty = qtyMatch ? parseInt(qtyMatch[1]) : 2;
    samples.push({
      product: topics[0] || 'Repatha 140mg/mL Syringe',
      quantity: qty
    });
  }

  // Determine Tools
  if (lower.includes('search') || lower.includes('find') || lower.includes('previous') || lower.includes('history')) {
    toolUsed = 'search_interaction';
    toolOutput = `Executed search_interaction tool successfully.\nFound 2 meetings for ${hcpName}. Previous topics: lipid-lowering outcomes, cardiological trial results. Recommended next discussion on safety.`;
    message = `I invoked the **Search Interaction Tool** to scan previous meeting histories for ${hcpName}. I see that you last met on June 25th regarding cardiology studies. I've updated the log context for your quick reference.`;
  } else if (lower.includes('insight') || lower.includes('recommend') || lower.includes('background') || lower.includes('visit')) {
    toolUsed = 'hcp_insights';
    toolOutput = `Executed hcp_insights tool successfully.\nHCP: ${hcpName}\nSegment: A (High Value Prescriber)\nPreference: Prefers quick clinical summaries with physical trial copies.\nRecommended next visit: July 15th, 2026.`;
    message = `I ran the **HCP Insights Tool** for ${hcpName}. This doctor is classified as a high-potential segment prescriber who strongly appreciates clinical studies over promotional slides. I recommend scheduled follow-up in 7-10 days with printed outcome sheets.`;
  } else if (lower.includes('follow') || lower.includes('email') || lower.includes('draft') || lower.includes('action')) {
    toolUsed = 'generate_followup';
    toolOutput = `Executed generate_followup tool successfully.\nSubject: Clinical Follow-up: ${topics[0]} Study Data\nDear ${hcpName},\n\nIt was wonderful meeting you today at ${hospital}. As requested, I've attached the clinical outcomes paper for ${topics[0]}.\n\nPlease let me know if you would like to schedule a quick video review next week.\n\nBest regards,\nNithish (Medical Representative)`;
    message = `I invoked the **Generate Follow-up Tool** to prepare next actions. I've drafted an automated clinical follow-up email ready for your review and generated 3 priority check-in reminder bullets!`;
  } else if (lower.includes('edit') || lower.includes('update') || lower.includes('change')) {
    toolUsed = 'edit_interaction';
    toolOutput = `Executed edit_interaction tool successfully.\nUpdated meeting details for ${hcpName}.`;
    message = `I triggered the **Edit Interaction Tool** to adjust the details. The meeting with ${hcpName} has been modified on your dashboard.`;
  } else {
    // Default: Log Interaction
    toolUsed = 'log_interaction';
    toolOutput = `Executed log_interaction tool successfully.\nStored interaction for ${hcpName} at ${hospital} into database.\nSummary: ${input}`;
    message = `I processed your meeting details using the **Log Interaction Tool**! I have extracted all relevant clinical fields and populated the form on the left. You can review the details and click "Save Interaction" to commit to the secure ledger.`;
  }

  outcomes = lower.includes('trial') || lower.includes('paper') 
    ? 'HCP requested clinical trials and outcome studies.' 
    : 'HCP was briefed on product indications and dosing profiles.';

  followupActions = lower.includes('monday') 
    ? 'Deliver clinical paper next Monday.' 
    : 'Follow up via email with product copay options.';

  summary = `Product update session. ${hcpName} was briefed on recent data. ${outcomes}`;

  return {
    message,
    toolUsed,
    toolOutput,
    extractedFields: {
      hcpName,
      hospital,
      type,
      date,
      duration: 25,
      attendees: [hcpName, 'Nithish (Medical Rep)'],
      topics,
      summary,
      sentiment,
      outcomes,
      followupActions,
      materialsShared,
      samplesDistributed: samples,
      aiSuggestedFollowups: [
        `Deliver hardcopy trial printouts to ${hospital}.`,
        `Schedule a 10-minute touchpoint on clinical dosing safety.`
      ]
    }
  };
}

// Vite middleware / Static server setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI-First HCP Interaction CRM backend server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
