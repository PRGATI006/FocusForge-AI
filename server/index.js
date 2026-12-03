import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenerativeAI } from '@google/generative-ai';

const app = express();
const port = Number(process.env.PORT) || 8080;
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

const demoAnswer = (mode, prompt) => {
  const text = prompt.trim();
  if (mode === 'tasks') return `Here's a practical way to get started:\n\n1. Define the outcome: ${text}\n2. Gather what you need and identify the first small action.\n3. Set a focused 25-minute work session.\n4. Review your progress and choose the next step.\n\nTip: Keep each task small enough to finish in one sitting.`;
  if (mode === 'study') return `A study plan for: ${text}\n\n1. 10 min — Write down what you already know.\n2. 25 min — Learn one focused concept; take brief notes.\n3. 5 min — Take a screen break.\n4. 20 min — Practice from memory without looking at your notes.\n5. 10 min — Review mistakes and schedule a quick recap tomorrow.`;
  if (mode === 'summary') return `Quick summary\n\nYour notes cover ${text.slice(0, 130)}${text.length > 130 ? '…' : ''}\n\nKey takeaways\n• Identify the central idea and supporting details.\n• Turn important concepts into questions to review.\n• Revisit the source for context before relying on this summary.\n\nAdd a Gemini API key to generate a context-aware summary.`;
  return `Let's work through it:\n\n${text.slice(0, 220)}${text.length > 220 ? '…' : ''}\n\nStart by identifying the expected behavior, then trace the input through each step. Check edge cases and test one small change at a time.\n\nAdd a Gemini API key for a detailed code-aware explanation.`;
};

app.post('/api/assist', async (req, res) => {
  const { mode, prompt } = req.body ?? {};
  if (!['tasks', 'study', 'summary', 'developer'].includes(mode)) {
    return res.status(400).json({ error: 'Choose a supported assistant.' });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Please enter some text first.' });
  }
  if (prompt.length > 12000) return res.status(413).json({ error: 'Please keep input under 12,000 characters.' });
  if (!process.env.GEMINI_API_KEY) return res.json({ result: demoAnswer(mode, prompt), provider: 'demo' });

  try {
    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = client.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });
    const instructions = {
      tasks: 'You are a thoughtful productivity coach. Turn the goal into 4-7 specific, realistic, ordered action items. Keep the answer concise.',
      study: 'You are a supportive study coach. Make a practical study plan with focused sessions, breaks, active recall, and a review. Note assumptions if duration is not specified.',
      summary: 'Summarize the supplied notes accurately. Give a brief overview, key points, and useful follow-up questions. Do not invent facts.',
      developer: 'You are a patient programming tutor. Explain the code or question clearly, point out likely errors only when justified, and suggest safe improvements. Do not claim to execute code.'
    };
    const response = await model.generateContent(`${instructions[mode]}\n\nUser input:\n${prompt.trim()}`);
    res.json({ result: response.response.text(), provider: 'gemini' });
  } catch (error) {
    console.error('Gemini request failed:', error.message);
    res.status(502).json({ error: 'The AI service could not respond. Check your Gemini key and try again.' });
  }
});

app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
app.listen(port, '0.0.0.0', () => console.log(`FocusForge listening on ${port}`));
