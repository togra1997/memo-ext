import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { useDndContext } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { SortableCard } from "./SortableCard";
import { GROUP_DROP_PREFIX, groupDropId } from "./moveCard";
import type { CardProps, GroupProps } from "./store";

type Props = {
  group: GroupProps;
  cards: CardProps[];
  canEdit: boolean;
  onToggle: () => void;
  onAddCard: () => void;
  onRename: (name: string) => void;
  onRequestDelete: () => void;
  onDelete: (id: string) => void;
  onContentChange: (id: string, content: string) => void;
  onTitleChange: (id: string, title: string) => void;
};

// ドラッグ用ハンドル。ここだけはキー入力を親へ止めずに dnd-kit へ届ける
const DRAG_HANDLE_ATTR = "data-drag-handle";

// サマリー内の操作要素のクリックが開閉に伝わらないようにする
const stopClick = (e: SyntheticEvent) => e.stopPropagation();
const stopKeyDown = (e: KeyboardEvent<HTMLElement>) => {
  if (!(e.target as HTMLElement).closest(`[${DRAG_HANDLE_ATTR}]`)) {
    e.stopPropagation();
  }
};

export function GroupAccordion({
  group,
  cards,
  canEdit,
  onToggle,
  onAddCard,
  onRename,
  onRequestDelete,
  onDelete,
  onContentChange,
  onTitleChange,
}: Props) {
  // グループ自体を並べ替えの対象にし、同時にカードの受け口にもする
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({ id: groupDropId(group.id) });
  const { active } = useDndContext();
  // カードを重ねたときだけ強調する(グループの並べ替え中は強調しない)
  const cardOver =
    isOver && !!active && !String(active.id).startsWith(GROUP_DROP_PREFIX);

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(group.name);
  // Enter・Escape・blur が重なっても一度だけ確定/取消する
  const finished = useRef(false);

  const startEdit = () => {
    finished.current = false;
    setDraft(group.name);
    setEditing(true);
  };

  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const name = draft.trim();
    if (save && name && name !== group.name) onRename(name);
    setEditing(false);
  };

  const handleNameKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      finish(true);
    } else if (e.key === "Escape") {
      finish(false);
    }
  };

  return (
    <Accordion
      ref={setNodeRef}
      style={style}
      expanded={group.open}
      onChange={() => onToggle()}
      disableGutters
      square
      elevation={0}
      slotProps={{ transition: { unmountOnExit: true } }}
      sx={{
        // 枠や影をなくし、ツリーのノードとして見せる
        bgcolor: "transparent",
        backgroundImage: "none",
        "&::before": { display: "none" },
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <AccordionSummary
        component="div"
        expandIcon={<ExpandMoreIcon fontSize="small" />}
        sx={{
          minHeight: 32,
          px: 0.5,
          borderRadius: 1,
          bgcolor: cardOver ? "action.hover" : "transparent",
          "&.Mui-expanded": { minHeight: 32 },
          "& .MuiAccordionSummary-content, & .MuiAccordionSummary-content.Mui-expanded":
            { margin: "4px 0" },
        }}
      >
        <div
          className="flex w-full min-w-0 items-center gap-1"
          onClick={stopClick}
          onKeyDown={stopKeyDown}
        >
          <IconButton
            size="small"
            aria-label="グループを移動"
            {...{ [DRAG_HANDLE_ATTR]: "" }}
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            sx={{ cursor: "grab", touchAction: "none" }}
          >
            <DragIndicatorIcon fontSize="small" />
          </IconButton>
          {editing ? (
            <TextField
              size="small"
              autoFocus
              fullWidth
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleNameKeyDown}
              onBlur={() => finish(true)}
              slotProps={{ htmlInput: { "aria-label": "グループ名" } }}
            />
          ) : (
            <Typography
              className="min-w-0 flex-1 truncate"
              sx={{ fontWeight: "bold" }}
            >
              {group.name}
            </Typography>
          )}
          <Typography variant="caption" color="text.secondary">
            {cards.length}
          </Typography>
          <IconButton
            size="small"
            aria-label="カードを追加"
            onClick={onAddCard}
          >
            <AddIcon fontSize="small" />
          </IconButton>
          {canEdit && (
            <>
              <IconButton
                size="small"
                aria-label="グループ名を編集"
                onClick={startEdit}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                aria-label="グループを削除"
                onClick={onRequestDelete}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </>
          )}
        </div>
      </AccordionSummary>

      {/* 左の線で親グループとの階層を示す */}
      <AccordionDetails
        sx={{
          ml: 1,
          pl: 1.5,
          pr: 0,
          pt: 0.5,
          pb: 1,
          borderLeft: "1px solid #bbb",
        }}
      >
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="grid gap-3">
            {cards.map((c) => (
              <SortableCard
                key={c.id}
                id={c.id}
                title={c.title}
                content={c.content}
                url={c.url}
                onDelete={onDelete}
                onContentChange={onContentChange}
                onTitleChange={onTitleChange}
              />
            ))}
          </div>
        </SortableContext>
      </AccordionDetails>
    </Accordion>
  );
}
