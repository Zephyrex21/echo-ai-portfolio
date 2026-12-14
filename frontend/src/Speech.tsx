import { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";

const names: Record<string,string[]> = {
  "en-IN": ["neerja","heera","veena","raveena","kajal","aditi","isha","priya","aashi","ananya","kavya","female"],
  "hi-IN": ["swara","kalpana","lekha","aditi","female"],
  "es-ES": ["elvira","helena","monica","mónica","lucia","lucía","female"],
};

function read(key:string) {
  try { return localStorage.getItem("echo.speech."+key) } catch { return null }
}
function save(key:string,value:string) {
  try { localStorage.setItem("echo.speech."+key,value) } catch { /* session only */ }
}
let rate = Number(read("rate"));
if (!rate || rate < .75 || rate > 1.15) rate = .94;
let preferred = read("voice") || "";
const engine = window.speechSynthesis;
function available(locale:string) {
  return (engine?.getVoices() || []).filter(v =>
    v.lang.replace("_","-").toLowerCase() === locale.toLowerCase()
  );
}
export function selected(locale:string) {
  const list = available(locale);
  if (locale === "en-IN" && preferred) {
    const chosen = list.find(v=>v.voiceURI === preferred);
    if (chosen) return chosen;
  }
  for (const name of names[locale] || []) {
    const found = list.find(v=>v.name.toLowerCase().includes(name));
    if (found) return found;
  }
}
export const missing = (locale:string) =>
  locale === "en-IN" ? "No recognised female Indian English voice. Open Voice settings in Studio to preview available Indian voices or install an English (India) voice on your device." :
  "No matching female voice for this language. Choose English or install a matching device voice.";

let stopActive: (()=>void) | undefined;
export function silence() { stopActive?.() }

export function narrate(text:string, language:string, done:()=>void, failed:(why:string)=>void, voice=selected(language)) {
  silence();
  if (!engine || !voice) { failed(missing(language)); return ()=>{} }
  const plain = text.replace(/https?:\/\/\S+/g,"").replace(/[*#_`]/g,"")
    .replace(/\bCGPA\b/g,"C G P A").replace(/\bNSUT\b/g,"N S U T")
    .replace(/\b(DSA|SQL|CSV|API|AI|ML|LLM)\b/g,word=>word.split("").join(" "))
    .replace(/→/g,", ").trim();
  const parts = plain.match(/.{1,190}(?:[.!?](?=\s|$)|\s|$)|\S+/g) || [];
  let active = true;
  function stop() {
    if (!active) return;
    active=false;
    stopActive=undefined;
    engine.cancel();
  }
  stopActive=stop;
  function next() {
    if (!active) return;
    const part=parts.shift();
    if (!part) { active=false; stopActive=undefined; done(); return }
    const u=new SpeechSynthesisUtterance(part);
    u.lang=language;
    u.voice=voice!;
    u.rate=rate;
    u.pitch=1;
    u.onend=next;
    u.onerror=()=>{ if(active){ stop(); failed("Voice playback failed. Your text is still available.") } };
    try { engine.speak(u) } catch { stop(); failed("Playback unavailable on this device.") }
  }
  next();
  return stop;
}

export function Listen({text,label,language="en-IN",disabled=false,changed}:{text:string;label:string;language?:string;disabled?:boolean;changed?:(v:boolean)=>void}) {
  const [playing,set]=useState(false), [error,warn]=useState("");
  useEffect(()=>{
    if (!playing) return;
    const finish=()=>{set(false);changed?.(false)};
    changed?.(true);
    const stop=narrate(text,language,finish,reason=>{warn(reason);finish()});
    return ()=>{stop();changed?.(false)};
  },[playing,text,language,changed]);
  useEffect(()=>{if(disabled)set(false)},[disabled]);
  if (!engine) return null;
  return <><button disabled={disabled} onClick={()=>{warn("");set(!playing)}}>
    {playing?<Square size={14}/>:<Volume2 size={15}/>}{playing?"Stop voice":label}
  </button>{error&&<small role="status">{error}</small>}</>;
}

export function VoiceSettings() {
  const [list,update]=useState(()=>available("en-IN"));
  const [choice,pick]=useState(""),[speed,adjust]=useState(rate),[status,say]=useState("");
  useEffect(()=>{
    const refresh=()=>update(available("en-IN"));
    engine?.addEventListener("voiceschanged",refresh);
    refresh();
    return ()=>{engine?.removeEventListener("voiceschanged",refresh);silence()};
  },[]);
  const current=selected("en-IN");
  const sample=list.find(v=>v.voiceURI===choice)||current||list[0];
  return <details className="voicePrefs"><summary>Voice settings</summary>
    <p>{current?current.name+" · English (India)":missing("en-IN")}</p>
    {sample&&<>
      <label>Indian English voices<select value={sample.voiceURI} onChange={e=>{silence();pick(e.target.value);say("")}}>
        {list.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
      </select></label>
      <label>Speed · {speed.toFixed(2)}×<input type="range" min=".75" max="1.15" step=".01" value={speed}
        onChange={e=>{rate=Number(e.target.value);save("rate",String(rate));adjust(rate)}}/></label>
      <small>Preview before choosing. Some devices omit gender labels. Browser speech services may process text remotely.</small>
      <div className="chips">
        <button onClick={()=>{say("Playing sample…");narrate("Hello, I’m Echo. Let’s explore Saurabh’s work in applied AI and data science.","en-IN",()=>say("Sample complete"),say,sample)}}>Preview voice</button>
        <button onClick={()=>{silence();preferred=sample.voiceURI;save("voice",preferred);update(available("en-IN"));say("Voice selected")}}>Use this voice</button>
        <button onClick={()=>{silence();preferred="";save("voice","");pick("");update(available("en-IN"));say("Automatic selection restored")}}>Auto</button>
      </div></>}
    <small role="status">{status}</small>
  </details>
}
