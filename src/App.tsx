import { useAtom } from "jotai";
import Memo from "./Memo";
import SaveButton from "./SaveButton";
import { cardsAtom, type CardProps } from "./store";

type tabInfo = {
  url: string | undefined;
  title: string | undefined;
};
export default function App() {
  const [cards, setCards] = useAtom(cardsAtom);
  async function getActiveTabInfo(retries = 3, delayMs = 300) {
    for (let i = 0; i <= retries; i++) {
      try {
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (tab?.url) {
          return { url: tab.url, title: tab.title ?? "" } as tabInfo;
        }
      } catch (e) {
        console.warn(`タブ情報の取得に失敗 (${i + 1}回目)`, e);
      }
      if (i < retries) {
        await new Promise((r) => setTimeout(r, delayMs * 2 ** i)); // 待ち時間を2倍ずつ増やす
      }
    }
    return null; // 最後まで取れなかった場合
  }

  async function handleContentAdd() {
    const maxId =
      cards.length === 0
        ? 0
        : Math.max(...cards.map((card) => Number(card.id)));
    const aa = await getActiveTabInfo();

    const card: CardProps = {
      id: (maxId + 1).toString(),
      title: aa?.url,
      content: "",
      url: aa?.url,
    };
    setCards([...cards, card]);
  }
  return (
    <>
      <SaveButton handleContentAdd={() => handleContentAdd()} />
      <Memo />
    </>
  );
}
