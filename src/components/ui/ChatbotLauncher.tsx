"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

import DishaVideoBot from "@/components/ui/DishaVideoBot";
import { API_URL } from "@/lib/api";

// The chat window and everything behind it: only needed once the page is idle, or Disha is clicked
const Chatbot = dynamic(() => import("@/components/ui/Chatbot"), { ssr: false });

/* Disha (bottom right, DishaVideoBot) opens the chat. She is sent with the page, so she doesn't wait for the chat's
   code; that loads afterwards, without the visitor noticing. She stays on the page (hidden) while the chat is open, so
   her video isn't loaded again each time. */
const ChatbotLauncher = ({ loadChat }: { loadChat: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [clickedEarly, setClickedEarly] = useState(false);
  const openChat = useRef<(() => void) | null>(null);
  /* Admin → Chatbot Settings → Show on Website: asked before Disha is shown, so a hidden chatbot never appears for a
     moment. Shown if the server can't be asked. */
  const [shown, setShown] = useState<boolean | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/api/chatbot/config`, { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => setShown(body?.data?.shown !== false))
      .catch(() => {
        if (!controller.signal.aborted) setShown(true);
      });
    return () => controller.abort();
  }, []);

  const onOpen = () => {
    if (openChat.current) openChat.current();
    else setClickedEarly(true);
  };

  if (!shown) return null;

  return (
    <>
      <DishaVideoBot hidden={isOpen} onOpen={onOpen} />
      {(loadChat || clickedEarly) && <Chatbot isOpen={isOpen} setIsOpen={setIsOpen} openRef={openChat} openAtOnce={clickedEarly} />}
    </>
  );
};

export default ChatbotLauncher;
