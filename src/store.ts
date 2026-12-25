import { atomWithStorage, createJSONStorage } from "jotai/utils";

export type CardProps = {
  id: string;
  title: string | undefined;
  content: string;
  url: string | undefined;
  // 未指定のカードは DEFAULT_GROUP_ID に属する扱い
  groupId?: string;
};

export type GroupProps = {
  id: string;
  name: string;
  open: boolean;
};

// 削除・名前変更できない固定グループ
export const DEFAULT_GROUP_ID = "default";

const initialCards: CardProps[] = [];
const initialGroups: GroupProps[] = [
  { id: DEFAULT_GROUP_ID, name: "未分類", open: true },
];

// chrome.storage.local を使う非同期ストレージ。
// 拡張機能外(通常のブラウザで npm run dev を開いた場合)は localStorage にフォールバック。
const hasChromeStorage =
  typeof chrome !== "undefined" && !!chrome.storage?.local;

const cardsStorage = createJSONStorage<CardProps[]>(() =>
  hasChromeStorage
    ? {
        getItem: async (key) => {
          const result = await chrome.storage.local.get(key);
          return (result[key] as string | undefined) ?? null;
        },
        setItem: (key, value) => chrome.storage.local.set({ [key]: value }),
        removeItem: (key) => chrome.storage.local.remove(key),
      }
    : {
        getItem: async (key) => localStorage.getItem(key),
        setItem: async (key, value) => localStorage.setItem(key, value),
        removeItem: async (key) => localStorage.removeItem(key),
      },
);

const groupsStorage = createJSONStorage<GroupProps[]>(() =>
  hasChromeStorage
    ? {
        getItem: async (key) => {
          const result = await chrome.storage.local.get(key);
          return (result[key] as string | undefined) ?? null;
        },
        setItem: (key, value) => chrome.storage.local.set({ [key]: value }),
        removeItem: (key) => chrome.storage.local.remove(key),
      }
    : {
        getItem: async (key) => localStorage.getItem(key),
        setItem: async (key, value) => localStorage.setItem(key, value),
        removeItem: async (key) => localStorage.removeItem(key),
      },
);

export const cardsAtom = atomWithStorage<CardProps[]>(
  "cards",
  initialCards,
  cardsStorage,
);

export const groupsAtom = atomWithStorage<GroupProps[]>(
  "groups",
  initialGroups,
  groupsStorage,
);
