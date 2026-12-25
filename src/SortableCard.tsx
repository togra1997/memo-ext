import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EditableText } from "./EditableText";
import {
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { MarkdownField } from "./MarkdownField";
type Props = {
  id: string;
  title: string | undefined;
  content: string;
  url: string | undefined;
  onDelete: (id: string) => void;
  onContentChange: (id: string, content: string) => void;
  onTitleChange: (id: string, title: string) => void;
};

export function SortableCard({
  id,
  title,
  content,
  url,
  onDelete,
  onContentChange,
  onTitleChange,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  // dnd-kit がドラッグ位置ごとに計算する値だけインラインにする
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`cursor-grab touch-none rounded-lg border border-[#ddd] bg-white p-4 text-[#222] shadow-[0_2px_6px_rgba(0,0,0,0.15)] ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="flex justify-between">
        <div>
          <EditableText
            initialValue={title ?? "aaaa"}
            url={url ?? ""}
            onSave={(value) => onTitleChange(id, value)}
          ></EditableText>
        </div>
        <div className="flex justify-end">
          <IconButton onClick={() => onDelete(id)} aria-label="delete">
            <DeleteIcon />
          </IconButton>
        </div>
      </div>

      <MarkdownField
        value={content}
        onChange={(value) => onContentChange(id, value)}
      />
    </div>
  );
}
