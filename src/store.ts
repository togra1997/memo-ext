import { atomWithStorage, createJSONStorage } from "jotai/utils";

export type CardProps = {
  id: string;
  title: string | undefined;
  content: string;
  url: string | undefined;
};

const initialCards: CardProps[] = [];

// chrome.storage.local を使う非同期ストレージ。
// 拡張機能外(通常のブラウザで npm run dev を開いた場合)は localStorage にフォールバック。
const hasChromeStorage =
  typeof chrome !== "undefined" && !!chrome.storage?.local;

// chrome.storage 版と localStorage 版を同じ非同期インターフェースにそろえる
const storage = createJSONStorage<CardProps[]>(() =>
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
  storage,
);
