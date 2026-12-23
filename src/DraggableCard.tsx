import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'

type Props = {
  id: string
  title: string
}

export function DraggableCard({ id, title }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id })

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform), // ドラッグ中の移動量
    opacity: isDragging ? 0.6 : 1,
    cursor: 'grab',
    padding: 16,
    width: 200,
    background: '#fff',
    border: '1px solid #ddd',
    borderRadius: 8,
    boxShadow: '0 2px 6px rgba(0,0,0,.15)',
    touchAction: 'none', // タッチ操作でスクロールと競合しないように
  }

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {title}
    </div>
  )
}