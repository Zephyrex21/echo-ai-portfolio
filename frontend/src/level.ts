export const audioLevel = { current: 0 };

// Sample a copy of the narration so decoding can never interrupt playback.
// The media clock also accounts for local rate changes and buffering.
let envelope: { audio: HTMLAudioElement; levels: Float32Array } | undefined;
export async function measureVoice(
  audio: HTMLAudioElement,
  blob: Blob,
  url: string,
) {
  if (
    typeof OfflineAudioContext === "undefined" ||
    blob.size > 12_000_000 ||
    !(audio instanceof HTMLMediaElement) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  try {
    const ctx = new OfflineAudioContext(1, 1, 16000);
    const sound = await ctx.decodeAudioData(await blob.arrayBuffer());
    if (audio.src !== url || audio.ended) return;
    const data = sound.getChannelData(0);
    const levels = new Float32Array(Math.ceil(data.length / 640));
    for (let i = 0; i < data.length; i++)
      levels[Math.floor(i / 640)] += data[i] * data[i];
    for (let i = 0; i < levels.length; i++)
      levels[i] = Math.min(1, Math.sqrt(levels[i] / 640) * 7);
    envelope = { audio, levels };
  } catch {
    /* Unsupported codec retains the normal orb animation. */
  }
}
export function releaseVoice(audio: HTMLAudioElement) {
  if (envelope?.audio === audio) envelope = undefined;
}
export function voiceEnergy() {
  if (!envelope || envelope.audio.paused || envelope.audio.ended) return 0;
  return envelope.levels[Math.floor(envelope.audio.currentTime * 25)] || 0;
}
