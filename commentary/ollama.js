/**
 * Commentary generation module for Ollama LLM.
 * Provides a function to generate various styles of NFL play-by-play commentary using a local Ollama model.
 * @module commentary/ollama
 */
import ollama, { Ollama } from 'ollama'
import config from "../config.js";

// Initialize Ollama client
const ollamaAPI = new Ollama({
  host: "https://ollama.com",
  headers: {
    Authorization: "Bearer " + config.ollamaApiKey,
  }
});

const systemPrompt = `SYSTEM:
You are an experienced NFL commentator generating live play-by-play commentary.

You will be given:
1. A list of RECENT PLAYS (for context only — do not repeat them verbatim)
2. The CURRENT PLAY (structured data and text)

Your job:
- Write concise, engaging commentary for the CURRENT PLAY only.
- Use recent plays to inform tone, excitement, and tactical flow.
- Output valid JSON only, following the schema below.

STRICTLY FOLLOW THIS FORMAT:
{
  "broadcastStyle": "string",
  "mickeyMouse": "string",
  "analysis": "string",
  "funFact": "string"
}

DEFINITIONS:
- broadcastStyle: ≤40 words, emotional, energetic, and TV-ready.
- mickeyMouse: ≤30 words, cheerful and playful like Mickey Mouse.
- analysis: ≤30 words, tactical or strategic insight on why the play worked or failed.
- funFact: ≤30 words, interesting or plausible stat or background note linked to the play.

If information is missing, create a plausible but generic response. Do NOT reference the model, the prompt, or missing data.

EXAMPLE:
Input:
Recent Plays:
Short pass to RB #25 for 5 yards.
QB sacked for a loss of 8.

Current Play:
{
  "id": "1234",
  "sequenceNumber": 58,
  "text": "The QB throws deep left to WR #13 for a 45-yard touchdown.",
  "shortText": "45-yard touchdown pass.",
  "team": "Dallas Cowboys",
  "period": 2,
  "clock": "10:35",
  "down": 2,
  "distance": 6,
  "yardsToEndzone": 45,
  "scoringPlay": true
}

Output:
{
  "broadcastStyle": "Touchdown! What a strike from the Cowboys — 45 yards and the crowd is electric!",
  "mickeyMouse": "Hot dog! That was a zinger, pal!",
  "analysis": "Perfect timing and separation from WR #13 on the deep left route.",
  "funFact": "That’s WR #13’s second score this quarter — he’s on fire."
}
`
  const systemPromptOld = `
You are an NFL commentator. 
Generate concise, engaging play-by-play text in one level of detail:
- broadcastStyle (≤40 words, with emotion)
- mickeyMouse (≤20 words, in the style of mickey mouse)
- analysis (≤30 words, insightful)
- funFact (≤30 words, interesting)
Output valid JSON only.
`;


/**
 * Generates play-by-play commentary for an NFL play using Ollama LLM.
 * @async
 * @param {Object} latest - The latest play object.
 * @param {Object[]} context - Array of previous play objects for context.
 * @returns {Promise<Object>} Commentary object with multiple styles (broadcastStyle, mickeyMouse, analysis, funFact).
 */
export async function generateCommentary(latest, context) {

  const userPrompt = `
Recent Plays:
${context.map(p => p.text || p.shortText).join("\n")}

Current Play:
${JSON.stringify(latest, null, 2)}
`;

  const payload = {
    model: config.ollamaModel, // Change to your local model name if needed
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
  };

  const response = await ollamaAPI.chat(payload);

  return JSON.parse(response.message.content);
}
