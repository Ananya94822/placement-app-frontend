import React from "react";

function renderInline(text, keyPrefix) {
  const pattern = /(\*\*(.+?)\*\*)|(https?:\/\/[^\s)]+)/g;
  const nodes = [];
  let lastIndex = 0;
  let match;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[1]) {
      nodes.push(<strong key={`${keyPrefix}-b-${i++}`}>{match[2]}</strong>);
    } else if (match[3]) {
      nodes.push(
        
          key={`${keyPrefix}-l-${i++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-link"
        >
          {match[3].replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </a>
      );
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export default function MarkdownLite({ text }) {
  if (!text) return null;

  const lines = text.split("\n").map((l) => l.trim());
  const blocks = [];
  let currentList = null;

  lines.forEach((line) => {
    if (!line) {
      currentList = null;
      return;
    }
    const bulletMatch = line.match(/^[-*]\s+(.*)/);
    const headingMatch = line.match(/^#{1,4}\s+(.*)/);

    if (bulletMatch) {
      if (!currentList) {
        currentList = { type: "ul", items: [] };
        blocks.push(currentList);
      }
      currentList.items.push(bulletMatch[1]);
    } else if (headingMatch) {
      currentList = null;
      blocks.push({ type: "h", text: headingMatch[1] });
    } else {
      currentList = null;
      blocks.push({ type: "p", text: line });
    }
  });

  return (
    <div className="ml-root">
      {blocks.map((block, i) => {
        if (block.type === "ul") {
          return (
            <ul className="ml-ul" key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item, `${i}-${j}`)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "h") {
          return (
            <h4 className="ml-h" key={i}>
              {renderInline(block.text, `${i}`)}
            </h4>
          );
        }
        return (
          <p className="ml-p" key={i}>
            {renderInline(block.text, `${i}`)}
          </p>
        );
      })}
    </div>
  );
}
