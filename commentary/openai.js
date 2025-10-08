import OpenAI from "openai";
import config from "../config.js";

const openai = new OpenAI({ apiKey: config.openaiKey });

export async function generateCommentary(latest, context) {
  const systemPrompt = `
You are an NFL commentator. 
Generate concise, engaging play-by-play text in one level of detail:
- broadcastStyle (≤40 words, with emotion)
Output valid JSON only.
`;

  const userPrompt = `
Recent Plays:
${context.map(p => p.text || p.shortText).join("\n")}

Current Play:
${JSON.stringify(latest, null, 2)}
`;

  const completion = await openai.chat.completions.create({
    model: config.model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    response_format: { type: "json_object" },
    temperature: 0.9
  });

  return JSON.parse(completion.choices[0].message.content);
}
