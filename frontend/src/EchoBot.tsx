import { Listen, introduction } from "./Speech";
import "./bot.css";
export function EchoBot() {
  return (
    <div role="group" className="echoBot" aria-label="Meet ECHO">
      <Listen label="Hear ECHO introduce itself" text={introduction} bot />
      <div id="botHint" role="tooltip">
        <strong>Meet ECHO</strong>
        <p>Explore Saurabh’s projects, design choices and skills with ECHO.</p>
        <small>Play a short introduction using your selected voice.</small>
      </div>
    </div>
  );
}
