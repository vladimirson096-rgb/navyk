import clsx from "clsx";
import { Fragment } from "react";

/** Минимальный безопасный markdown: абзацы, списки, **жирный**, `код`, блоки ```кода```. */
function inline(text: string, key: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={`${key}-${i}`}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={`${key}-${i}`}>{p.slice(1, -1)}</code>;
    return <Fragment key={`${key}-${i}`}>{p}</Fragment>;
  });
}

export function Md({ text, className }: { text: string; className?: string }) {
  const blocks: React.ReactNode[] = [];
  const chunks = text.replace(/\r/g, "").split(/```/);
  chunks.forEach((chunk, ci) => {
    if (ci % 2 === 1) {
      const code = chunk.replace(/^[a-zA-Z0-9+#-]*\n/, "");
      blocks.push(
        <pre key={`c${ci}`}>
          <code>{code.replace(/\n$/, "")}</code>
        </pre>,
      );
      return;
    }
    const lines = chunk.split("\n");
    let list: { ordered: boolean; items: string[] } | null = null;
    let para: string[] = [];
    const flushPara = () => {
      if (para.length) blocks.push(<p key={`p${ci}-${blocks.length}`}>{inline(para.join(" "), `p${ci}${blocks.length}`)}</p>);
      para = [];
    };
    const flushList = () => {
      if (!list) return;
      const items = list.items.map((it, i) => <li key={i}>{inline(it, `l${ci}${blocks.length}${i}`)}</li>);
      blocks.push(list.ordered ? <ol key={`o${ci}-${blocks.length}`}>{items}</ol> : <ul key={`u${ci}-${blocks.length}`}>{items}</ul>);
      list = null;
    };
    for (const raw of lines) {
      const line = raw.trimEnd();
      const ul = line.match(/^\s*[-*•]\s+(.*)$/);
      const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (ul || ol) {
        flushPara();
        const ordered = Boolean(ol);
        if (!list || list.ordered !== ordered) {
          flushList();
          list = { ordered, items: [] };
        }
        list.items.push((ul ?? ol)![1]);
      } else if (!line.trim()) {
        flushPara();
        flushList();
      } else {
        flushList();
        para.push(line.replace(/^#{1,6}\s+/, ""));
      }
    }
    flushPara();
    flushList();
  });
  return <div className={clsx("prose-plain", className)}>{blocks}</div>;
}
