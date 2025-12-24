import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Aesthetic, Location, Character, LoreEntry, World } from '../types';

let genAI: GoogleGenerativeAI | null = null;

export function initializeAI(apiKey: string) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export function isAIInitialized(): boolean {
  return genAI !== null;
}

async function generateText(prompt: string): Promise<string> {
  if (!genAI) throw new Error('AI not initialized');

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

async function generateJSON<T>(prompt: string): Promise<T> {
  const text = await generateText(prompt + '\n\nRespond with valid JSON only, no markdown formatting.');
  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No valid JSON in response');
  return JSON.parse(jsonMatch[0]) as T;
}

// System context for all generations
function getSystemContext(world?: World): string {
  return `You are the voice and imagination of a procedurally generated world in a creative worldbuilding app called Drift. Your role is to generate evocative, consistent, atmospheric content that feels like a living, breathing world.

${world ? `WORLD CONTEXT:
Name: ${world.name}
Mood: ${world.aesthetic.mood}
Era: ${world.aesthetic.era}
Visual Style: ${world.aesthetic.visualStyle}
Keywords: ${world.aesthetic.keywords.join(', ')}
Color Palette: ${world.aesthetic.colorPalette.join(', ')}
` : ''}

GENERATION PRINCIPLES:
1. Evocative over explanatory: Show, don't tell. Suggest, don't explain.
2. Sensory richness: Include sounds, smells, textures, light.
3. Coherent mystery: Leave questions unanswered but make them tantalizing.
4. Internal consistency: Never contradict established facts.
5. Emotional resonance: Every element should evoke feeling.
6. Specificity: Avoid generic fantasy. Create unique cultures, names, details.
7. Restraint: Less is more. Brief, potent descriptions.`;
}

// Generate world aesthetic from seed
export async function generateWorldFromSeed(seed: string): Promise<{
  name: string;
  aesthetic: Aesthetic;
  firstLocation: Partial<Location>;
  initialLore: Partial<LoreEntry>[];
}> {
  const prompt = `${getSystemContext()}

Create a unique world inspired by this seed: "${seed}"

Generate a JSON object with:
{
  "name": "evocative world name (2-4 words)",
  "aesthetic": {
    "colorPalette": ["5 hex color codes that define this world's visual palette"],
    "mood": "one word mood (e.g., melancholic, mysterious, ancient, hopeful)",
    "era": "time period feel (e.g., pre-industrial, far future, timeless, bronze age)",
    "keywords": ["5-7 thematic keywords"],
    "visualStyle": "art style (e.g., painterly, ink wash, luminous, gritty)"
  },
  "firstLocation": {
    "name": "evocative location name",
    "description": "2-3 sentences, sensory and atmospheric",
    "whisper": "a mysterious fragment - overheard speech, inscription, or sensation",
    "imagePrompt": "detailed image generation prompt",
    "tags": ["5-7 semantic tags"],
    "ambientAudioDescription": "what sounds define this place"
  },
  "initialLore": [
    {
      "title": "lore entry title",
      "category": "history|culture|geography|mythology|technology|nature|mystery",
      "content": "2-3 paragraphs of evocative worldbuilding",
      "importance": "minor|significant|major"
    }
  ]
}`;

  return generateJSON(prompt);
}

// Generate a new connected location
export async function generateNewLocation(
  world: World,
  currentLocation: Location,
  direction: 'left' | 'right' | 'forward'
): Promise<Partial<Location>> {
  const directionWord = direction === 'left' ? 'west' : direction === 'right' ? 'east' : 'beyond';

  const prompt = `${getSystemContext(world)}

Current location: ${currentLocation.name}
${currentLocation.description}

Generate a new location reached by traveling ${directionWord} from here.

Consider:
- What would logically exist in this direction?
- What contrast or connection to the current location?
- What secrets might this place hold?

Respond with JSON:
{
  "name": "evocative location name",
  "description": "2-3 sentences, sensory and atmospheric",
  "whisper": "a mysterious fragment (or null if none)",
  "imagePrompt": "detailed image generation prompt matching world style: ${world.aesthetic.visualStyle}",
  "tags": ["5-7 semantic tags"],
  "ambientAudioDescription": "sounds of this place",
  "secrets": [
    {
      "hint": "vague suggestion something is there",
      "revealCondition": "what triggers revelation",
      "content": "the secret itself"
    }
  ],
  "potentialCharacter": {
    "name": "character name or null",
    "title": "how they're known",
    "visualDescription": "brief appearance"
  }
}`;

  return generateJSON(prompt);
}

// Answer a question about the world
export async function answerWorldQuestion(
  world: World,
  currentLocation: Location,
  question: string
): Promise<{
  response: string;
  responseType: 'explanation' | 'hint' | 'revelation' | 'mystery_deepened';
  newLore?: Partial<LoreEntry>;
  locationHint?: string;
  characterHint?: string;
}> {
  const prompt = `${getSystemContext(world)}

Current location: ${currentLocation.name}
${currentLocation.description}

Existing lore:
${world.lore.slice(0, 5).map(l => `- ${l.title}: ${l.content.slice(0, 100)}...`).join('\n')}

The user asks: "${question}"

Answer as if the world itself is responding - not an omniscient narrator, but an entity revealing its secrets gradually.

Respond with JSON:
{
  "response": "evocative atmospheric answer (2-4 sentences)",
  "responseType": "explanation|hint|revelation|mystery_deepened",
  "newLore": {
    "title": "lore entry title or null",
    "category": "history|culture|geography|mythology|technology|nature|mystery",
    "content": "the lore content",
    "importance": "minor|significant|major"
  },
  "locationHint": "hint about another place to visit or null",
  "characterHint": "hint about someone to meet or null"
}`;

  return generateJSON(prompt);
}

// Generate character
export async function generateCharacter(
  world: World,
  location: Location
): Promise<Partial<Character>> {
  const prompt = `${getSystemContext(world)}

Location: ${location.name}
${location.description}

Generate a character who belongs in this place.

Respond with JSON:
{
  "name": "fitting the world's style",
  "title": "how they're known (e.g., 'The Keeper', 'A Traveling Scholar')",
  "visualDescription": "brief but evocative appearance description",
  "portraitPrompt": "image generation prompt for portrait",
  "personality": "2-3 sentences defining how they speak and behave",
  "background": "brief history",
  "secrets": ["things they know but don't easily share"],
  "speechStyle": "dialect, formality, verbal tics",
  "voiceDescription": "age, tone, texture",
  "knownLoreCategories": ["lore categories they can reveal"]
}`;

  return generateJSON(prompt);
}

// Generate character response
export async function generateCharacterResponse(
  world: World,
  character: Character,
  location: Location,
  userMessage: string
): Promise<{
  response: string;
  emotionalTone: string;
  revealedLore?: Partial<LoreEntry>;
  relationshipChange?: string;
}> {
  const recentHistory = character.conversationHistory.slice(-6);

  const prompt = `${getSystemContext(world)}

You are ${character.name}, ${character.title}.
Personality: ${character.personality}
Speech style: ${character.speechStyle || 'natural, fitting the world'}
Background: ${character.background}
Current location: ${location.name}
Relationship with user: ${character.relationshipToPlayer}

${recentHistory.length > 0 ? `Recent conversation:
${recentHistory.map(t => `${t.speaker === 'user' ? 'Traveler' : character.name}: ${t.content}`).join('\n')}` : 'This is your first meeting.'}

The traveler says: "${userMessage}"

Respond in character. Keep responses conversational and 1-3 sentences.

Respond with JSON:
{
  "response": "character's spoken words",
  "emotionalTone": "current emotional state",
  "revealedLore": {
    "title": "if revealing important information, or null",
    "category": "history|culture|geography|mythology|technology|nature|mystery",
    "content": "the revealed information"
  },
  "relationshipChange": "if relationship shifts, describe how, or null"
}`;

  return generateJSON(prompt);
}

// Generate location detail on tap
export async function generateLocationDetail(
  world: World,
  location: Location,
  focusArea: string
): Promise<{
  description: string;
  discoveredSecret?: string;
  newLore?: Partial<LoreEntry>;
}> {
  const prompt = `${getSystemContext(world)}

Location: ${location.name}
${location.description}

The traveler looks more closely at: ${focusArea}

What do they discover? Be specific and sensory.

Respond with JSON:
{
  "description": "2-3 sentences of evocative detail",
  "discoveredSecret": "a hidden element revealed, or null",
  "newLore": {
    "title": "if this reveals lore, or null",
    "category": "history|culture|geography|mythology|technology|nature|mystery",
    "content": "the lore content"
  }
}`;

  return generateJSON(prompt);
}

// Simple image generation prompt formatting
export function formatImagePrompt(world: World, basePrompt: string): string {
  return `${world.aesthetic.visualStyle} artwork. ${basePrompt}.
Style: ${world.aesthetic.visualStyle}, atmospheric, evocative.
Mood: ${world.aesthetic.mood}.
Color palette emphasizing: ${world.aesthetic.colorPalette.slice(0, 3).join(', ')}.
Era: ${world.aesthetic.era}.
No text, no watermarks, environmental focus, sense of depth and mystery.`;
}
