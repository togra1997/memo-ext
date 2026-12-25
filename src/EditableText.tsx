import { useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { TextField, IconButton, Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";

type EditableTextProps = {
  initialValue: string;
  url: string;
  onSave: (value: string) => void;
};

export function EditableText({ initialValue, url, onSave }: EditableTextProps) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [text, setText] = useState<string>(initialValue);
  const [draft, setDraft] = useState<string>(initialValue);

  const startEdit = (): void => {
    setDraft(text);
    setIsEditing(true);
  };

  const save = (): void => {
    setText(draft);
    setIsEditing(false);
    onSave(draft);
  };

  const cancel = (): void => setIsEditing(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    setDraft(e.target.value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    // 親カードのドラッグ用キーボード操作（Enter/Space）が始まらないように伝播を止める
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      save();
    }
    if (e.key === "Escape") cancel();
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <TextField
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          autoFocus
        />
        <IconButton onClick={cancel} aria-label="キャンセル">
          <CloseIcon />
        </IconButton>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-between">
      <Button
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        disabled={!url}
        draggable={false}
        onKeyDown={(e) => e.stopPropagation()}
        sx={{ textTransform: "none" }}
      >
        <span className="block max-w-[20ch] truncate text-xl">{text}</span>
      </Button>
      <IconButton onClick={startEdit} aria-label="編集" size="small">
        <EditIcon fontSize="small" />
      </IconButton>
    </div>
  );
}
