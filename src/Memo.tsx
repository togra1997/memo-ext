import { useAtomValue, useSetAtom } from 'jotai'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { SortableCard } from './SortableCard'
import { cardsAtom } from './store'

export default function Memo() {
  const cards = useAtomValue(cardsAtom)
  const setCards = useSetAtom(cardsAtom)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const oldIndex = cards.findIndex((c) => c.id === active.id)
    const newIndex = cards.findIndex((c) => c.id === over.id)
    setCards(arrayMove(cards, oldIndex, newIndex))
  }

  function handleDelete(id: string) {
    setCards(cards.filter((c) => c.id !== id))
  }

  function handleContentChange(id: string, content: string) {
    setCards(cards.map((c) => (c.id === id ? { ...c, content } : c)))
  }

  function handleTitleChange(id: string, title: string) {
    setCards(cards.map((c) => (c.id === id ? { ...c, title } : c)))
  }



  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={cards.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div style={{ display: 'grid', gap: 12, width: 240, margin: 40 }}>
          {cards.map((c) => (
            <SortableCard
              key={c.id}
              id={c.id}
              title={c.title}
              content={c.content}
              url={c.url}
              onDelete={handleDelete}
              onContentChange={handleContentChange}
              onTitleChange={handleTitleChange}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

