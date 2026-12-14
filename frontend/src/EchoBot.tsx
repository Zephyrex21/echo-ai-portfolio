import { Listen, introduction } from "./Speech";
import "./bot.css";
export function EchoBot() {
  return (
    <div role="group" className="echoBot" aria-label="Meet ECHO">
      <Listen label="Hear ECHO introduce itself" text={introduction} bot />
      <div id="botHint" role="tooltip">
        <strong>Meet ECHO</strong>
        <p>Saurabh’s AI guide to projects, technical decisions and role fit.</p>
        <small>
          Play an introduction · Ishita via Sarvam by default. Voice preferences
          apply.
        </small>
      </div>
    </div>
  );
}
