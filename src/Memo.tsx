import { useState } from "react";
import { useAtom } from "jotai";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { GroupAccordion } from "./GroupAccordion";
import {
  GROUP_DROP_PREFIX,
  groupDropId,
  moveCard,
  moveGroup,
} from "./moveCard";
import {
  cardsAtom,
  groupsAtom,
  DEFAULT_GROUP_ID,
  type GroupProps,
} from "./store";

type Props = {
  onAddCard: (groupId: string) => void;
};

export default function Memo({ onAddCard }: Props) {
  const [cards, setCards] = useAtom(cardsAtom);
  const [groups, setGroups] = useAtom(groupsAtom);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<GroupProps | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // カードの上を優先し、なければグループの受け口を選ぶ
  const collisionDetection: CollisionDetection = (args) => {
    // グループを動かしているときは、グループ同士だけで判定する
    if (String(args.active.id).startsWith(GROUP_DROP_PREFIX)) {
      return closestCenter({
        ...args,
        droppableContainers: args.droppableContainers.filter((c) =>
          String(c.id).startsWith(GROUP_DROP_PREFIX),
        ),
      });
    }
    const hits = pointerWithin(args);
    const cardHits = hits.filter(
      (h) => !String(h.id).startsWith(GROUP_DROP_PREFIX),
    );
    if (cardHits.length) return cardHits;
    if (hits.length) return hits;
    return closestCenter(args);
  };

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id));
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;
    const activeKey = String(active.id);
    if (activeKey.startsWith(GROUP_DROP_PREFIX)) {
      setGroups(moveGroup(groups, activeKey, String(over.id)));
    } else {
      setCards(moveCard(cards, activeKey, String(over.id)));
    }
  }

  function handleDelete(id: string) {
    setCards(cards.filter((c) => c.id !== id));
  }

  function handleContentChange(id: string, content: string) {
    setCards(cards.map((c) => (c.id === id ? { ...c, content } : c)));
  }

  function handleTitleChange(id: string, title: string) {
    setCards(cards.map((c) => (c.id === id ? { ...c, title } : c)));
  }

  function updateGroup(id: string, patch: Partial<GroupProps>) {
    setGroups(groups.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }

  function toggleGroup(id: string) {
    setGroups(
      groups.map((g) => (g.id === id ? { ...g, open: !g.open } : g)),
    );
  }

  // グループを消すときは中のカードも消す
  function confirmDelete() {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setCards(cards.filter((c) => (c.groupId ?? DEFAULT_GROUP_ID) !== id));
    setGroups(groups.filter((g) => g.id !== id));
    setPendingDelete(null);
  }

  const activeCard = cards.find((c) => c.id === activeId);
  const activeGroup = groups.find((g) => groupDropId(g.id) === activeId);

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <SortableContext
          items={groups.map((g) => groupDropId(g.id))}
          strategy={verticalListSortingStrategy}
        >
          <div className="m-10 grid w-60 gap-3">
            {groups.map((g) => (
              <GroupAccordion
                key={g.id}
                group={g}
                cards={cards.filter(
                  (c) => (c.groupId ?? DEFAULT_GROUP_ID) === g.id,
                )}
                canEdit={g.id !== DEFAULT_GROUP_ID}
                onToggle={() => toggleGroup(g.id)}
                onAddCard={() => onAddCard(g.id)}
                onRename={(name) => updateGroup(g.id, { name })}
                onRequestDelete={() => setPendingDelete(g)}
                onDelete={handleDelete}
                onContentChange={handleContentChange}
                onTitleChange={handleTitleChange}
              />
            ))}
          </div>
        </SortableContext>

        {/* アコーディオンの中で切れないよう、ドラッグ中の見た目は重ねて表示する */}
        <DragOverlay>
          {activeGroup ? (
            <div className="w-60 rounded-lg border border-[#bbb] bg-white px-3 py-1 font-bold text-[#222] shadow-[0_2px_6px_rgba(0,0,0,0.15)]">
              {activeGroup.name}
            </div>
          ) : activeCard ? (
            <div className="w-60 rounded-lg border border-[#ddd] bg-white p-4 text-[#222] shadow-[0_2px_6px_rgba(0,0,0,0.15)]">
              {activeCard.title ?? ""}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Dialog open={pendingDelete !== null} onClose={() => setPendingDelete(null)}>
        <DialogTitle>グループを削除しますか？</DialogTitle>
        <DialogContent>
          <DialogContentText>
            「{pendingDelete?.name}」の中のカードも全て削除されます。
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPendingDelete(null)}>キャンセル</Button>
          <Button color="error" onClick={confirmDelete}>
            削除
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
