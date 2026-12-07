/* Which language Disha's videos come in (the launcher in the corner, and her video asking the name): English the first
   time, then the language the visitor last talked or wrote in on this browser ("hi" for Hindi or Hinglish, else
   English). The backend decides it from their own words (a whole English sentence, or any Hindi). It belongs to their
   chat: once that chat is gone (deleted or closed in the admin), she starts in English again. */
import { API_URL } from "@/lib/api";

export type DishaLang = "en" | "hi";

const KEY = "dh_chat_video_lang";
// (the chat this browser has: Chatbot.tsx's SESSION_KEY)
const SESSION_KEY = "dh_chat_session";
// The launcher doesn't wait longer than this for the check: past it, the language remembered here is used
const CHECK_MS = 1500;

export const dishaLang = (): DishaLang => {
  try {
    return localStorage.getItem(KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
};

/** The language the visitor's own words were in (only from their messages, never from the chat opening) */
export const rememberDishaLang = (lang: DishaLang) => {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // (storage blocked: English next time)
  }
};

/** Their chat is gone: English again */
export const forgetDishaLang = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // (nothing remembered)
  }
};

/** Hindi only if their chat still exists on the server (its history deleted in the admin: English, and forgotten) */
export const checkedDishaLang = async (): Promise<DishaLang> => {
  if (dishaLang() === "en") return "en";
  let sessionId = "";
  try {
    sessionId = localStorage.getItem(SESSION_KEY) || "";
  } catch {
    // (no chat known)
  }
  if (!sessionId) {
    forgetDishaLang();
    return "en";
  }
  try {
    const res = await fetch(`${API_URL}/api/chatbot/updates?session=${encodeURIComponent(sessionId)}&since=${Date.now()}`, {
      signal: AbortSignal.timeout(CHECK_MS),
    });
    const data = (await res.json())?.data as { exists?: boolean; knowsName?: boolean } | undefined;
    // (a backend without `exists` yet: a chat that is gone doesn't know the name either)
    const gone = data && (data.exists === undefined ? data.knowsName === false : data.exists === false);
    if (gone) {
      forgetDishaLang();
      return "en";
    }
  } catch {
    // (server slow or down: what this browser remembers)
  }
  return dishaLang();
};
