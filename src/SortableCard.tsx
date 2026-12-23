import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EditableText } from "./EditableText";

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

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    padding: 16,
    background: "#fff",
    color: "#222",
    border: "1px solid #ddd",
    borderRadius: 8,
    boxShadow: "0 2px 6px rgba(0,0,0,.15)",
    cursor: "grab",
    touchAction: "none",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <EditableText
        initialValue={title ?? ""}
        url={url ?? ""}
        onSave={(value) => onTitleChange(id, value)}
      ></EditableText>
      <div>
        <input
          value={content}
          onChange={(e) => onContentChange(id, e.target.value)}
          // カード全体のドラッグ用リスナーが入力操作を横取りしないようにする
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        />
      </div>

      <button onClick={() => onDelete(id)}>del</button>
    </div>
  );
}
