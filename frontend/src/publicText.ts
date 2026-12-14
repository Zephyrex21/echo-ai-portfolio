// Previously saved answers and offline snapshots can predate ECHO Voice.
// Only apply this to portfolio-authored content, never to visitor input.
export function publicText(text: string) {
  return text
    .replace(/\b(?:ishita|sarvam(?: ai)?)\b/gi, "ECHO Voice")
    .replace(
      /\b(?:groq|openai|mistral|gemini(?: live)?|gpt-oss-[\w-]+)\b/gi,
      "the model",
    );
}
