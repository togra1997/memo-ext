import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'

type Props = {
  id: string
  title: string
}

export function DraggableCard({ id, title }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id })

  // ドラッグ中の移動量だけインラインにする
  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`w-[200px] cursor-grab touch-none rounded-lg border border-[#ddd] bg-white p-4 shadow-[0_2px_6px_rgba(0,0,0,0.15)] ${
        isDragging ? "opacity-60" : "opacity-100"
      }`}
    >
      {title}
    </div>
  )
}
