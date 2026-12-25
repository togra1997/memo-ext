import { arrayMove } from "@dnd-kit/sortable";
import { DEFAULT_GROUP_ID, type CardProps, type GroupProps } from "./store";

// グループの受け口の id。カードの id と衝突しないよう接頭辞を付ける
export const GROUP_DROP_PREFIX = "group:";
export const groupDropId = (groupId: string) => `${GROUP_DROP_PREFIX}${groupId}`;

// ドラッグ&ドロップの結果としてカード配列を組み直す
export function moveCard(
  cards: CardProps[],
  activeId: string,
  overId: string,
): CardProps[] {
  const active = cards.find((c) => c.id === activeId);
  if (!active || activeId === overId) return cards;
  const fromGroup = active.groupId ?? DEFAULT_GROUP_ID;

  // グループの見出し・余白へ: そのグループの末尾に置く
  if (overId.startsWith(GROUP_DROP_PREFIX)) {
    const toGroup = overId.slice(GROUP_DROP_PREFIX.length);
    if (toGroup === fromGroup) return cards;
    return [
      ...cards.filter((c) => c.id !== activeId),
      { ...active, groupId: toGroup },
    ];
  }

  const over = cards.find((c) => c.id === overId);
  if (!over) return cards;
  const toGroup = over.groupId ?? DEFAULT_GROUP_ID;

  // 同じグループ内: 並べ替え
  if (toGroup === fromGroup) {
    return arrayMove(
      cards,
      cards.findIndex((c) => c.id === activeId),
      cards.findIndex((c) => c.id === overId),
    );
  }

  // 別グループのカード上: そのカードの直前に挿入
  const rest = cards.filter((c) => c.id !== activeId);
  const index = rest.findIndex((c) => c.id === overId);
  rest.splice(index, 0, { ...active, groupId: toGroup });
  return rest;
}

// グループの並び順だけを変える(ドラッグ元とドロップ先は groupDropId の形式)
export function moveGroup(
  groups: GroupProps[],
  activeDropId: string,
  overDropId: string,
): GroupProps[] {
  const from = groups.findIndex((g) => groupDropId(g.id) === activeDropId);
  const to = groups.findIndex((g) => groupDropId(g.id) === overDropId);
  if (from < 0 || to < 0 || from === to) return groups;
  return arrayMove(groups, from, to);
}
