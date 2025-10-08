import ollama from 'ollama'

const OLLAMA_URL = "http://localhost:11434/api/chat";

export async function generateCommentary(latest, context) {
  const systemPrompt = `
You are an NFL commentator. 
Generate concise, engaging play-by-play text in one level of detail:
- broadcastStyle (≤40 words, with emotion)
- mickeyMouse (≤20 words, in the style of mickey mouse)
- analysis (≤30 words, insightful)
- funFact (≤30 words, interesting)
Output valid JSON only.
`;

  const userPrompt = `
Recent Plays:
${context.map(p => p.text || p.shortText).join("\n")}

Current Play:
${JSON.stringify(latest, null, 2)}
`;

  const payload = {
    model: "gpt-oss:120b-cloud", // Change to your local model name if needed
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
  };

  const response = await ollama.chat(payload);

  return JSON.parse(response.message.content);
}
