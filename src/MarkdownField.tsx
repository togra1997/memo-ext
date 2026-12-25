import { useState } from "react";
import { IconButton, Input } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import Markdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  // 元の Markdown 内での位置を持たせる
  li: ({ node, ...props }) => (
    <li {...props} data-offset={node?.position?.start.offset} />
  ),
  // disabled を外して押せるようにする（変更は親の div で受け取る）
  input: ({ checked }) => (
    <input type="checkbox" checked={checked ?? false} readOnly />
  ),
};

// offset の位置にあるリスト項目の [ ] と [x] を切り替える
function toggleTask(markdown: string, offset: number) {
  const item = markdown
    .slice(offset)
    .replace(
      /^(\s*(?:[-*+]|\d+[.)])\s+\[)([ xX])\]/,
      (_, prefix: string, mark: string) =>
        `${prefix}${mark.toLowerCase() === "x" ? " " : "x"}]`,
    );
  return markdown.slice(0, offset) + item;
}

export function MarkdownField({ value, onChange }: Props) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    // カードのドラッグ操作に入力やクリックを取られないようにする
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {isEditing ? (
        <Input
          multiline
          fullWidth
          autoFocus
          minRows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setIsEditing(false)}
        />
      ) : (
        <div className="flex items-start justify-between">
          <div
            className="prose prose-sm min-w-0 flex-1 warp-break-words"
            onChange={(e) => {
              const li = (e.target as HTMLElement).closest("li");
              if (li?.dataset.offset === undefined) return;
              onChange(toggleTask(value, Number(li.dataset.offset)));
            }}
          >
            <Markdown
              remarkPlugins={[remarkGfm, remarkBreaks]}
              components={components}
            >
              {value || "メモを入力\nマークダウン記法に対応しています"}
            </Markdown>
          </div>
          <IconButton
            size="small"
            aria-label="メモを編集"
            onClick={() => setIsEditing(true)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </div>
      )}
    </div>
  );
}