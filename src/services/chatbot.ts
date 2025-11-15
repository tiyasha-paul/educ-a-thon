import { generateGeminiText } from './gemini';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: number;
}

export interface ProfileSignals {
  recentSubjects: string[];
  mastery: Record<string, number>;
  weakConcepts: string[];
  quizAccuracy: number;
  dailyPlan: string;
  nextSession: string;
  timetableEntry: string;
  bookmarks: string[];
  recommendedVideos: string[];
  courseProgress: Record<string, string>;
}

export const EDUCATION_ONLY_RESPONSE = 'Out of context — I can only assist with educational questions.';

const EDUCATIONAL_KEYWORDS = [
  'study',
  'learn',
  'quiz',
  'exam',
  'assignment',
  'concept',
  'topic',
  'subject',
  'notes',
  'video',
  'lecture',
  'career',
  'internship',
  'research',
  'syllabus',
  'homework',
  'mcq',
  'question',
  'explain',
  'clarify',
  'doubt',
  'university',
  'college',
  'course',
];

const BLOCKED_TOPICS = ['relationship', 'dating', 'politics', 'violence', 'religion', 'finance', 'medical', 'therapy'];

export function isEducationalPrompt(prompt: string) {
  const lower = prompt.toLowerCase();

  if (BLOCKED_TOPICS.some((topic) => lower.includes(topic))) {
    return false;
  }

  return EDUCATIONAL_KEYWORDS.some((keyword) => lower.includes(keyword));
}

export async function sendChatToAssistant(
  prompt: string,
  history: ChatMessage[],
  profile: ProfileSignals
): Promise<string> {
  if (!isEducationalPrompt(prompt)) {
    return EDUCATION_ONLY_RESPONSE;
  }

  const systemInstruction = buildSystemInstruction(profile);
  const conversation = history
    .map((msg) => `${msg.role === 'user' ? 'Learner' : 'Spark AI'}: ${msg.content}`)
    .join('\n');

  const fullPrompt = `${systemInstruction}

Conversation so far:
${conversation}

Learner: ${prompt}
Spark AI:`;

  try {
    return await generateGeminiText(fullPrompt);
  } catch (error) {
    console.error('Chatbot error', error);
    return generateFallbackResponse(prompt, profile);
  }
}

function buildSystemInstruction(profile: ProfileSignals) {
  return `
You are "Spark AI Mentor", an education-only study assistant for Adapti-Learn.
RULES:
1. Only answer academic questions (subjects, coding, quizzes, projects, study plans, career readiness).
2. If the query is unrelated to education, respond with "${EDUCATION_ONLY_RESPONSE}".
3. Personalize guidance with the student's signals and always suggest next actions (videos, quizzes, plans).
4. Never invent platform data—if unknown, acknowledge it.
5. Keep tone encouraging, concise, and structured with bullet points when useful.

Student snapshot:
- Recent subjects: ${profile.recentSubjects.join(', ')}
- Mastery: ${Object.entries(profile.mastery)
    .map(([k, v]) => `${k} ${v}%`)
    .join(' | ')}
- Weak concepts: ${profile.weakConcepts.join(', ')}
- Quiz accuracy: ${profile.quizAccuracy}%
- Daily study plan: ${profile.dailyPlan}
- Next session: ${profile.nextSession}
- Timetable entry: ${profile.timetableEntry}
- Bookmarks: ${profile.bookmarks.join(', ')}
- Recommended videos: ${profile.recommendedVideos.join(', ')}
- Course progress: ${Object.entries(profile.courseProgress)
    .map(([k, v]) => `${k} ${v}`)
    .join(', ')}
`.trim();
}

function generateFallbackResponse(prompt: string, profile: ProfileSignals) {
  const promptLower = prompt.toLowerCase();
  const masteryEntries = Object.entries(profile.mastery).sort((a, b) => a[1] - b[1]);
  const weakestArea = masteryEntries[0]?.[0];
  const focusConcept =
    profile.weakConcepts.find((concept) => promptLower.includes(concept.toLowerCase())) ?? profile.weakConcepts[0];
  const inferredSubject =
    masteryEntries.find(([subject]) => promptLower.includes(subject.toLowerCase()))?.[0] ?? weakestArea ?? 'this topic';

  const studyTip = [
    `Focus on the core definition, then work through a small worked example.`,
    `Test yourself with 2-3 rapid-fire questions after studying each mini concept.`,
    `Compare your answer with official solutions to identify the gap.`,
    `Teach the concept back to an imaginary peer to lock it in.`,
  ];
  const tip = studyTip[Math.floor(Math.random() * studyTip.length)];

  return [
    `I couldn't reach the AI service, but here's a focused plan for ${inferredSubject}:`,
    ``,
    `• Start with the key concept **${focusConcept}** and map it to one real example.`,
    `• Revisit your daily focus (${profile.dailyPlan}) and integrate this concept there.`,
    `• Schedule a 10-minute recap before your next session (${profile.nextSession}) so it sticks.`,
    ``,
    `Pro tip: ${tip}`,
    ``,
    `Ask again once your connection stabilizes and I’ll fetch deeper insights.`,
  ].join('\n');
}


