import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/ai/suggest-issue', async (req: Request, res: Response) => {
  try {
    const { note, imageBase64, imageMimeType } = req.body as {
      note?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    if (!note || typeof note !== 'string' || !note.trim()) {
      res.status(400).json({ error: 'Please enter a site observation note before generating suggestions.' });
      return;
    }

    const ai = getGenAIClient();

    const prompt = `You are a Construction Quality Management System (CQMS) form assistant.
Analyze the field observation (which may be in Vietnamese or English) and extract structured issue fields in clear, concise English suitable for a construction QA/QC log.

Field observation:
"${note.trim()}"

Rules:
- title: Short, specific engineering issue title (4-8 words).
- issueType: Must be exactly one of "Construction Quality", "Safety / PPE", or "MEP / Installation".
- severity: Must be one of "Needs user input", "Minor", "Major", or "Critical". Use "Needs user input" unless the note explicitly states severity or describes an immediate life-safety/structural collapse hazard.
- location: Concise site/floor/zone location extracted from the note (or "Unspecified location" if absent).
- description: Clear 1-2 sentence English technical description summarizing the defect or hazard.
- Provide realistic integer confidence scores between 75 and 99 for titleConfidence, issueTypeConfidence, locationConfidence, and descriptionConfidence.`;

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            titleConfidence: { type: Type.INTEGER },
            issueType: { type: Type.STRING },
            issueTypeConfidence: { type: Type.INTEGER },
            severity: { type: Type.STRING },
            location: { type: Type.STRING },
            locationConfidence: { type: Type.INTEGER },
            description: { type: Type.STRING },
            descriptionConfidence: { type: Type.INTEGER },
          },
          required: [
            'title',
            'titleConfidence',
            'issueType',
            'issueTypeConfidence',
            'severity',
            'location',
            'locationConfidence',
            'description',
            'descriptionConfidence',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI form suggestions.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/assistant', async (req: Request, res: Response) => {
  try {
    const { question, activeScope, userName, userRole, records, procedures } = req.body as {
      question?: string;
      activeScope?: string;
      userName?: string;
      userRole?: string;
      records?: Array<{
        code: string;
        title: string;
        projectCode: string;
        siteName: string;
        severity: string;
        status: string;
        dueDate: string;
        assignedTo: string;
        isOverdue?: boolean;
      }>;
      procedures?: Array<{
        code: string;
        title: string;
        section: string;
        guidance: string;
      }>;
    };

    if (!question || typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }

    const ai = getGenAIClient();

    const prompt = `You are the optional CQMS (Construction Quality Management System) Assistant.
Active User: ${userName || 'Elena Vance'} (${userRole || 'QA/QC Engineer'})
Active Scope: ${activeScope || 'PRJ-VN-01 · Tower S10'}

Authorized System Records in Scope:
${JSON.stringify(records ?? [], null, 2)}

Approved Construction Quality Reference Procedures:
${JSON.stringify(procedures ?? [], null, 2)}

User Question: "${question.trim()}"

Strict Grounding & Access Policy:
1. You must ONLY answer using the Authorized System Records and Approved Reference Procedures provided above.
2. Never fabricate records, dates, codes, or procedures. Never promise to execute state changes or bypass role permissions.
3. If the user asks about a site, tower, or project NOT present in Authorized System Records or Procedures (for example Tower S12 or an unauthorized project), set sourceType to "unavailable" and explain clearly that no authorized records or procedures were found for that target in their access scope.
4. If the question asks about issues, NCRs, overdue items, or summaries from the records, set sourceType to "system_records", write a concise factual summary, include matching record codes in matchedRecordCodes, and set scopeCountLabel (e.g., "2 records in permitted scope").
5. If the question asks about quality standards, rebar cover, procedures, tolerances, or inspection methods covered by Approved Reference Procedures, set sourceType to "reference_document", give the factual guidance, and set citationCode to the exact procedure code.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sourceType: { type: Type.STRING },
            summary: { type: Type.STRING },
            matchedRecordCodes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            citationCode: { type: Type.STRING },
            scopeCountLabel: { type: Type.STRING },
          },
          required: ['sourceType', 'summary', 'matchedRecordCodes', 'citationCode', 'scopeCountLabel'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to query CQMS Assistant.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/compose-workspace', async (req: Request, res: Response) => {
  try {
    const { instruction, activeRole } = req.body as {
      instruction?: string;
      activeRole?: string;
    };

    if (!instruction || typeof instruction !== 'string' || !instruction.trim()) {
      res.status(400).json({ error: 'Please enter a task instruction.' });
      return;
    }

    const ai = getGenAIClient();

    const prompt = `You are composing an approved CQMS Contextual Task Workspace for a user with role "${activeRole || 'QA/QC Lead'}".
Task Instruction: "${instruction.trim()}"

Choose the most appropriate approved CQMS task panel:
- "verify": verifying a corrective action / closing or reopening an NCR / inspecting rebar or repair evidence.
- "report": reporting or logging a new construction defect, crack, plaster, MEP, or site issue.
- "ppe": reviewing an AI PPE / safety helmet / vest detection before creating a safety incident.

Return:
- taskKey: one of "verify", "report", or "ppe"
- suggestedNextAction: 1-2 sentence actionable recommendation tailored to the instruction, reminding that explicit confirmation is required.
- draftNote: if taskKey is "verify", a concise verification note; if "report", a short issue title; if "ppe", a short safety review note.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            taskKey: { type: Type.STRING },
            suggestedNextAction: { type: Type.STRING },
            draftNote: { type: Type.STRING },
          },
          required: ['taskKey', 'suggestedNextAction', 'draftNote'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to compose task workspace.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CQMS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
