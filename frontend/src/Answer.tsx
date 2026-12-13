import Markdown from "react-markdown";
import highlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
export default function Answer({ text }: { text: string }) {
  return (
    <Markdown
      skipHtml
      disallowedElements={["a", "img"]}
      unwrapDisallowed
      rehypePlugins={[highlight]}
    >
      {text}
    </Markdown>
  );
}
