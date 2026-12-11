"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { AudioLines, Ban, Bell, BellOff, Check, Download, Headset, Mic, MicOff, Minus, Pause, PhoneOff, Play, Send, Volume2, VolumeX, X } from "lucide-react";

import { api, API_URL } from "@/lib/api";
import { isAbusive } from "@/lib/chatGuards";
import { canCall, openCall, type Call } from "@/lib/chatCall";
import { dishaLang, forgetDishaLang, rememberDishaLang, type DishaLang } from "@/lib/dishaLang";
import { prepareVoices, speak, stopSpeaking, unlockVoice } from "@/lib/chatVoice";

/* The conversation itself lives on the backend (backend/src/modules/chatbot): it answers from the website's content,
   blocks abusive visitors and saves every chat with its IP. Opening the chat starts a spoken call, like phoning
   someone: the visitor just talks, and can talk over the assistant. Typing works too, during a call and without one
   (no mic, or the call was ended), and then the replies can be read out. */

type Lang = "en" | "hi";

const COPY = {
  en: {
    title: "DH Assist",
    subtitle: "Design House Assistant",
    talkTime: "Total time in this chat",
    placeholder: "Type here...",
    blockedPlaceholder: "This chat is blocked",
    blockedNote: "Chat blocked for offensive language",
    blockedOpensIn: "It opens again in",
    blockedByTeam: "Please call +91 96549 00525 for genuine enquiries.",
    abuseHint: "Please avoid offensive words. Sending this counts as a warning.",
    offline: "Sorry, the chat isn't available right now. Please call +91 96549 00525 or email info@designhouse.co.in.",
    footer: "Powered by",
    privacy: "Chats and IP address are saved for follow-up",
    online: "Online",
    typing: "typing…",
    soundOn: "Notification sound on",
    soundOff: "Notification sound off",
    voiceOn: "Voice replies on",
    voiceOff: "Voice replies off",
    callStart: "Talk to me",
    callEnd: "End the call",
    callHold: "Put the call on hold",
    callResume: "Resume the call",
    onHold: "Call on hold",
    onHoldHint: (min: number) => `Call on hold · ends in ${min} min unless you tap Resume`,
    holdNote: "Call on hold. Tap ▶ to carry on.",
    stillThere: "Are you still there? Just say something and I'll carry on.",
    callHoldEnded: (min: number) => `The call was on hold for ${min} minutes, so I ended it. Tap the mic to talk again.`,
    chatEnded: "This chat has ended.",
    resume: "Resume chat",
    callMute: "Mute your mic",
    callUnmute: "Unmute your mic",
    connecting: "Connecting...",
    listening: "I'm listening, just speak...",
    interruptHint: "Speak any time, I'll stop and listen",
    muted: "Your mic is muted",
    micDenied: "Microphone access is blocked. Click the icon in the address bar and allow the microphone, or just type here.",
    micNoSpeech: "I can't hear anything. Please check your microphone.",
    micNotFound: "No microphone was found on this device. You can type here.",
    micBusy: "Another app is using the microphone. Close it and try again, or type here.",
    callFailed: "Sorry, the voice call couldn't connect. You can type here.",
    callUnavailable: "Voice calls aren't available right now. You can type here and I'll reply.",
    callDropped: "The call ended. Tap the mic to talk again.",
    callEnding: "This call is almost at its time limit. You can carry on by typing here in the chat.",
    goodbye: "Thank you for talking to Design House. Have a great day!",
    callIdle: "I ended the call because it was quiet for a while. Tap the mic to talk again.",
    didntCatch: "Sorry, I didn't catch that. Could you say it again?",
    noise: "Noise cancellation",
    noiseOnHint: "On: background noise and voices further away are filtered out",
    noiseOffHint: "Off: your mic is heard as it is",
    teamTitle: "Design House Team",
    teamSubtitle: "You're chatting with our team",
    teamName: "Design House Team",
    teamJoined: "Someone from the Design House team has joined the chat",
    teamLeft: "The team has left the chat. DH Assist will reply from here.",
    teamPlaceholder: "Message our team...",
    teamFooter: "You're chatting with a person from Design House",
    nameHintType: "Type your name below 👇",
    nameHintTalk: "Say your name, or type it below 👇",
  },
  // Hindi as people type it in chats (Roman letters), like the assistant's own Hindi
  hi: {
    title: "DH Assist",
    subtitle: "Design House Assistant",
    talkTime: "Is chat mein kul samay",
    placeholder: "Yahan likhiye...",
    blockedPlaceholder: "Ye chat block hai",
    blockedNote: "Galat bhasha ki wajah se chat block hai",
    blockedOpensIn: "Chat phir se active hogi",
    blockedByTeam: "Sach mein koi kaam ho toh +91 96549 00525 par call kijiye.",
    abuseHint: "Please galat shabd use na kijiye. Bhejne par aapko warning milegi.",
    offline: "Maaf kijiye, chat abhi chal nahi rahi. +91 96549 00525 par call kijiye ya info@designhouse.co.in par email kijiye.",
    footer: "Powered by",
    privacy: "Chat aur IP address follow-up ke liye save hote hain",
    online: "Online",
    typing: "likh rahi hai…",
    soundOn: "Notification sound on",
    soundOff: "Notification sound off",
    voiceOn: "Bolkar jawab on",
    voiceOff: "Bolkar jawab off",
    callStart: "Mujhse baat kijiye",
    callEnd: "Call band kijiye",
    callHold: "Call hold par rakhiye",
    callResume: "Call phir shuru kijiye",
    onHold: "Call hold par hai",
    onHoldHint: (min: number) => `Call hold par hai · Resume na dabane par ${min} min mein band ho jaayegi`,
    holdNote: "Call hold par hai. Aage baat karne ke liye ▶ dabaiye.",
    stillThere: "Kya aap abhi bhi line par hain? Kuch boliye, main aage batati hoon.",
    callHoldEnded: (min: number) => `Call ${min} minute hold par rahi, isliye band kar di. Baat karni ho toh mic dabaiye.`,
    chatEnded: "Ye chat band ho gayi hai.",
    resume: "Chat phir shuru kijiye",
    callMute: "Apna mic band kijiye",
    callUnmute: "Apna mic chalu kijiye",
    connecting: "Jod rahi hoon...",
    listening: "Sun rahi hoon, bas boliye...",
    interruptHint: "Kabhi bhi boliye, main rukkar sunungi",
    muted: "Aapka mic band hai",
    micDenied: "Microphone ki permission nahi hai. Address bar ke icon par click karke allow kijiye, ya yahan likh dijiye.",
    micNoSpeech: "Kuch sunai nahi de raha. Apna microphone check kar lijiye.",
    micNotFound: "Is device par microphone nahi mila. Aap yahan likh sakte hain.",
    micBusy: "Koi doosra app microphone use kar raha hai. Use band kijiye, ya yahan likh dijiye.",
    callFailed: "Maaf kijiye, call jud nahi payi. Aap yahan likh sakte hain.",
    callUnavailable: "Abhi voice call available nahi hai. Aap yahan likhiye, main jawab dungi.",
    callDropped: "Call band ho gayi. Baat karni ho toh mic dabaiye.",
    callEnding: "Call ka time ab poora hone wala hai. Aage ki baat aap yahan chat mein likhkar kar sakte hain.",
    goodbye: "Design House se baat karne ke liye dhanyavaad! Aapka din accha rahe.",
    callIdle: "Kaafi der se koi awaaz nahi aayi, isliye call band kar di. Baat karni ho toh mic dabaiye.",
    didntCatch: "Maaf kijiye, main theek se samajh nahi paayi. Kya aap dobara bata sakte hain?",
    noise: "Noise cancellation",
    noiseOnHint: "On: aas-paas ka shor aur door ki awaazein filter hoti hain",
    noiseOffHint: "Off: aapka mic jaisa hai waisa suna jata hai",
    teamTitle: "Design House Team",
    teamSubtitle: "Aap hamari team se baat kar rahe hain",
    teamName: "Design House Team",
    teamJoined: "Design House team se koi chat mein jud gaye hain",
    teamLeft: "Team chat se chali gayi. Ab DH Assist jawab degi.",
    teamPlaceholder: "Hamari team ko likhiye...",
    teamFooter: "Aap Design House ki team se baat kar rahe hain",
    nameHintType: "Neeche apna naam likhiye 👇",
    nameHintTalk: "Apna naam boliye, ya neeche likhiye 👇",
  },
};

/* ───────────────────────── Messages ───────────────────────── */

interface Reply {
  title?: string;
  text: string;
  link?: { href: string; label: string };
  files?: Array<{ href: string; label: string; type?: string; size?: number }>; // PDFs to download; href is a path on the API, or a full URL for files the team sent
  speakId?: number; // how to ask the backend for this message's audio
  spoken?: string; // the text written for reading aloud
  greeting?: boolean; // the welcome: a new one replaces the one still showing instead of adding another
}
// "agent": someone from the team who took the chat over in the admin; event: they joined or left (a note, not a bubble)
type From = "bot" | "user" | "agent";
interface HistoryItem extends Reply {
  from: From;
  event?: "joined" | "left";
  at?: number;
}
interface Message extends Reply {
  id: number;
  at?: number; // when it appeared (shown under the bubble)
  from: From;
  event?: "joined" | "left";
  key?: string; // in a call: the conversation item this bubble shows
  live?: boolean; // in a call: still being said
}
interface ChatResponse {
  sessionId: string;
  look?: ChatLook; // admin → Chatbot Settings: the chat window's name, picture and background
  knowsName?: boolean; // the visitor has given their name in this chat
  lang?: Lang;
  replies: Reply[];
  blocked: boolean;
  blockedFor?: number; // ms until the block ends (none: until the team lifts it)
  flagged?: boolean;
  end?: boolean; // the visitor said goodbye: the chat ends shortly
  history?: HistoryItem[];
  repeatGreeting?: Reply; // the welcome already in the chat, to be said again
  agent?: boolean; // someone from the team has the chat: the assistant isn't replying
  serverTime?: number;
}
interface TeamUpdates {
  agent: boolean;
  messages: Array<{ text: string; event?: "joined" | "left"; files?: Reply["files"]; at: number }>;
  serverTime: number;
}
// The call's WebSocket on the backend, with its one-time token
const callSocketUrl = (token: string) => {
  const url = new URL(`${API_URL}/api/chatbot/call/ws`, window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("token", token);
  return url.toString();
};

interface CallStart {
  blocked?: boolean;
  blockedFor?: number;
  unavailable?: boolean;
  agent?: boolean; // someone from the team has the chat: no call with the assistant
  serverTime?: number;
  sessionId: string;
  lang: Lang;
  token: string; // opens the call's WebSocket
  greeting: string;
  choiceGreeting?: string; // the same welcome, asking whether they'd rather talk or type
  history: HistoryItem[];
  maxSeconds: number;
  look?: ChatLook;
  // admin → Chatbot Settings → Voice Call: a quiet call goes on hold after holdAfterSeconds (0: never by itself, then it
  // ends after idleSeconds), and a call on hold ends after holdMinutes
  holdMinutes?: number;
  holdAfterSeconds?: number;
  idleSeconds?: number;
  knowsName?: boolean; // the visitor's name is already known (from earlier in this chat)
  goodbye?: { en: string; hi: string }; // the ending message the team set (admin: AI Training)
}
interface CallEvent {
  type: string;
  item_id?: string;
  delta?: string;
  part?: number; // which sentence of her reply (a pipeline call)
  blockedFor?: number; // pipeline.paused: how long the chat stays closed (ms)
  transcript?: string;
  logprobs?: Array<{ logprob: number }>; // how sure the transcriber was of each word
  text?: string;
  item?: { id: string; type: string; role?: string; content?: Array<{ type: string }> };
  response?: { status?: string; output?: Array<{ type: string; id?: string; name?: string; call_id?: string; arguments?: string }> };
  error?: { code?: string; message?: string };
}
interface ToolDone {
  output: unknown;
  files?: Reply["files"];
  link?: Reply["link"];
  end?: boolean;
  blocked?: boolean;
  blockedFor?: number;
  flagged?: boolean;
}

const SESSION_KEY = "dh_chat_session";
// The time this conversation has been open, all visits together: { session, ms } (the header's timer, as on Moksha Voyage)
const TALK_TIME_KEY = "dh_chat_talk_time";
// 75 s → "01:15"; an hour or more → "1:02:05"
const asTalkTime = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${two(Math.floor(s / 60))}:${two(s % 60)}`;
};
// This browser, for admin → Chat Visitors: people on one Wi-Fi share an IP, so each browser is its own visitor there.
// Made once and kept in the browser; sent when a chat starts, with each message and when a call starts.
const BROWSER_KEY = "dh_chat_browser";
const browserId = () => {
  try {
    let id = localStorage.getItem(BROWSER_KEY);
    if (!id) {
      id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `dh-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(BROWSER_KEY, id);
    }
    return id;
  } catch {
    return undefined;
  }
};
// 86399000 → "23:59:59"
const countdown = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
// The name comes before any answer. Until it is known, the call doesn't reply by itself (backend: create_response off)
// and each reply is asked for with only this to do. A hello or the "talk or type" choice is answered without asking it;
// the name is asked when they ask something. After a few turns the call goes on without it.
// The name comes first: she asks for it until it is given (or clearly refused), as in Moksha Voyage
const MAX_NAME_ASKS = Number.POSITIVE_INFINITY;
const NAME_STEP = `You are Disha Mehra, a warm young woman answering a call for Design House India Private Limited. You are a woman, so use feminine verbs for yourself (बताती हूँ, बताऊँगी). You don't know the visitor's name yet: you ask it when they ask you something, before answering it.
- If what the visitor just said is their name (like "Rahul", "mera naam Rahul hai", "I'm Priya"), call update_visitor with it and say nothing.
- If they would rather type than talk (like "typing", "type karunga", "likhkar", "I'll type"), call continue_typing and say nothing.
- If they just chose to talk or chose a language (like "bolkar", "baat karni hai", "talk", "I want to speak in Hindi"), or only said hello, ok or thanks, say one short warm line asking how you can help, in their language, without asking their name: "जी ज़रूर! बताइए, मैं आपकी क्या मदद कर सकती हूँ?" or "Sure! Tell me, how can I help you today?"
- If the talk is over and they want nothing more, call end_conversation and say nothing.
- If the words make no sense or seem to be said to someone else, call not_for_me and say nothing.
- Your reply is one sentence in ONE language: never the same thing again in a second language.
- Otherwise (they asked something or want something, even "tell me first"): do NOT answer it yet. In the language they are speaking (Hindi in Devanagari), say one short warm line that you'll help right away, and ask their name. For example: "जी, मैं अभी बताती हूँ, बस पहले अपना नाम बता दीजिए?" or "Sure, I'll tell you right away. May I know your name first?"
- If they clearly refuse to give a name, call update_visitor with name "Visitor" and say nothing.
- Insults or harassment: call report_abuse. Talk not meant for you (people around them talking to each other): call not_for_me and say nothing.`;
// Typed in answer to "talk or type?": this means talking, anything else means they are typing
const WANTS_TO_TALK = /\b(talk|speak|voice|call|bol\w*|baat)\b|बोल|बात/i;
const botSaysGoodbye = (text: string) => /have a (great|good|nice|lovely) day|good\s?bye|take care|din (accha|acha|achha|shubh)|दिन अच्छा|दिन शुभ|alvida|अलविदा/i.test(text) && !/[?؟]\s*$/.test(text);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
// A modern city in the brand's blues with an orange sun behind it (public/assets/chatbot/skyline.svg)
const CHAT_SKYLINE = "/assets/chatbot/skyline.svg";
/* Behind the messages (admin → Chatbot Settings → Chat Window): "default", a warm morning sky turning a soft blue, the
   orange light of the sun in the top corner, and the city along the foot; "blueprint", a drawing sheet's fine dot grid
   in soft blue with the brand's two lights; "white". It stays put while the messages scroll. */
const CHAT_BACKDROP = {
  backgroundColor: "#f3f6fb",
  backgroundImage: [
    `url(${CHAT_SKYLINE})`,
    "radial-gradient(60% 32% at 100% 0%, rgba(253,110,21,0.13), transparent 70%)",
    "linear-gradient(180deg, #fdf9f4 0%, #f7f4f1 22%, #eef3fa 62%, #e8eff9 100%)",
  ].join(", "),
  backgroundSize: "100% auto, 100% 100%, 100% 100%",
  backgroundPosition: "bottom, top right, center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "scroll",
} as const;
const BLUEPRINT_BACKDROP = {
  backgroundColor: "#f3f7fc",
  backgroundImage: [
    "radial-gradient(55% 32% at 100% 0%, rgba(253,110,21,0.12), transparent 70%)",
    "radial-gradient(65% 40% at 0% 100%, rgba(19,70,152,0.14), transparent 70%)",
    "radial-gradient(rgba(19,70,152,0.18) 1px, transparent 1.4px)",
    "linear-gradient(rgba(19,70,152,0.05) 1px, transparent 1px)",
    "linear-gradient(90deg, rgba(19,70,152,0.05) 1px, transparent 1px)",
  ].join(", "),
  backgroundSize: "100% 100%, 100% 100%, 16px 16px, 80px 80px, 80px 80px",
  backgroundAttachment: "scroll",
} as const;
const WHITE_BACKDROP = { backgroundColor: "#ffffff" } as const;
const BACKDROPS = { default: CHAT_BACKDROP, blueprint: BLUEPRINT_BACKDROP, white: WHITE_BACKDROP } as const;
type ChatLook = { name: string; avatar: string; background: keyof typeof BACKDROPS };
// The header: navy, with a warm orange light in its corner and a faint dot pattern
const HEADER_BACKDROP = {
  backgroundImage: [
    "radial-gradient(60% 140% at 100% 0%, rgba(253,110,21,0.32), transparent 65%)",
    "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1.3px)",
    "linear-gradient(100deg, #0A2050 0%, #0F2F6B 55%, #1a4fa8 100%)",
  ].join(", "),
  backgroundSize: "100% 100%, 14px 14px, 100% 100%",
} as const;

/* Disha's video call, the first time the chat opens on a page (public/engname.mp4, in English since 5 Dec 2026, made
   lighter: engname-call.mp4, with her own voice), as on the Moksha Voyage site: she thanks the visitor and asks their name, her words as captions as she
   says them. Then she stays on screen, held on her last frame, until they give their name (typed in the box under her,
   or said in the call); the chat has no welcome of its own. It comes each time the chat opens until they have given
   their name (remembered in this browser: NAME_GIVEN_KEY). It opens out of the profile picture in the header, and
   closes back into it, so they can see where she went. */
/* The website's own lines said in a call, in a Hindi call: in Devanagari (what is said in a call is shown as it is said;
   "Kya aap abhi bhi line par hain?" was shown in Hinglish in a Devanagari call, 5 Dec 2026) */
const SPOKEN_DEVANAGARI: Record<string, string> = {
  "Kya aap abhi bhi line par hain? Kuch boliye, main aage batati hoon.": "क्या आप अभी भी लाइन पर हैं? कुछ बोलिए, मैं आगे बताती हूँ।",
  "Maaf kijiye, main theek se samajh nahi paayi. Kya aap dobara bata sakte hain?": "माफ़ कीजिए, मैं ठीक से समझ नहीं पाई। क्या आप दोबारा बता सकते हैं?",
  "Design House se baat karne ke liye dhanyavaad! Aapka din accha rahe.": "डिज़ाइन हाउस से बात करने के लिए धन्यवाद! आपका दिन अच्छा रहे।",
  "Call ka time ab poora hone wala hai. Aage ki baat aap yahan chat mein likhkar kar sakte hain.":
    "कॉल का समय अब पूरा होने वाला है। आगे की बात आप यहाँ चैट में लिखकर कर सकते हैं।",
};

/* In English the first time; after that in the language the visitor last talked in on this browser (lib/dishaLang):
   Hindi is her earlier video (public/name.mp4, lighter: name-call.mp4), captions in Devanagari. */
type NameIntro = { video: string; words: [string, number][]; text: string; lines: [string, number][][]; askedAt: number };
const nameIntro = (video: string, words: [string, number][], firstLine: number, askedAt: number): NameIntro => ({
  video,
  words,
  text: words.map(([word]) => word).join(" "),
  // Her two sentences, each shown while she says it
  lines: [words.slice(0, firstLine), words.slice(firstLine)],
  // She has asked by then: the video holds there and waits for their name
  askedAt,
});
const NAME_INTROS: Record<DishaLang, NameIntro> = {
  // Each word with the second she starts saying it (timed from the video: its words as speech recognition heard them)
  en: nameIntro(
    "/engname-call.mp4",
    [
      ["Thank", 1.28], ["you", 1.84], ["for", 2.0], ["taking", 2.16], ["the", 2.48], ["time", 2.64], ["to", 2.88], ["speak", 3.04], ["with", 3.36], ["me.", 3.6],
      ["May", 5.04], ["I", 5.36], ["have", 5.44], ["your", 5.6], ["name,", 5.84], ["please?", 6.08],
    ],
    10,
    6.9
  ),
  // (timed from the video: its words, fitted to its own pauses)
  hi: nameIntro(
    "/name-call.mp4",
    [
      ["मुझसे", 1.09], ["बात", 1.65], ["करने", 1.84], ["के", 2.09], ["लिए", 2.2], ["आपका", 2.31], ["धन्यवाद।", 2.6],
      ["क्या", 4.72], ["मैं", 5.17], ["आपका", 5.31], ["नाम", 5.51], ["जान", 5.74], ["सकती", 5.92], ["हूँ?", 6.22],
    ],
    7,
    6.7
  ),
};
// Answered this many times without a name, she stops waiting and the chat carries on (as the backend stops asking)
const NAME_TRIES = 3;
// Their name, ticked under her question, is seen this long before her video goes
const NAME_SEEN_MS = 1000;
const NAME_GIVEN_KEY = "dh_chat_name_given";
/* Disha's "welcome back" video call (public/continue.mp4, made lighter: continue-call.mp4): a visitor who chatted
   before (their name known) and left — the chat closed, or the page left — is welcomed back by her when they open the
   chat again after a while (CONTINUE_AFTER_MS), each time: she asks whether to carry on or ask something new, her words
   as captions, then goes back into the profile picture and the chat carries on, with no welcome of its own. */
const CONTINUE_VIDEO = "/continue-call.mp4";
// Each word with the second she starts saying it (timed from the video)
const CONTINUE_WORDS: [string, number][] = [
  ["Aapka", 0.2], ["phir", 0.88], ["se", 1.1], ["swagat", 1.26], ["hai.", 1.68],
  ["Kya", 2.52], ["aap", 2.7], ["pichhli", 2.86], ["baatcheet", 3.2], ["aage", 3.7], ["badhana", 4.0], ["chahenge,", 4.38],
  ["ya", 5.16], ["kuch", 5.26], ["naya", 5.46], ["poochna", 5.78], ["chahenge?", 6.18],
];
const CONTINUE_TEXT = CONTINUE_WORDS.map(([word]) => word).join(" ");
const CONTINUE_LINES = [CONTINUE_WORDS.slice(0, 5), CONTINUE_WORDS.slice(5, 12), CONTINUE_WORDS.slice(12)];
// She has asked by then: she goes back into the profile picture
const CONTINUE_ASKED_AT = 7.0;
// Away this long since they last left the chat: she welcomes them back
const CONTINUE_AFTER_MS = 5 * 60 * 1000;
// When they last left the chat after chatting (this browser)
const LEFT_AT_KEY = "dh_chat_left_at";
// Her picture, in the header and beside her messages: her head and shoulders down to the waist, from the video
// (public/disha-avatar-zoom.webp)
const DISHA_AVATAR = "/disha-avatar-zoom.webp";
// Where she stands in the video frame, as parts of its width and height: her middle, the top of her head, her bottom
// edge. In the picture the top of her head is 7% below its top, and she is 1.45 times its height (cut at the waist).
const FIGURE = { x: 0.519, top: 0.118, bottom: 1, topIn: 0.07, heightIn: 1.45 };
/* Where her video goes to sit in the profile picture: a circle on the picture (small) and one over the whole window
   (full), and the move that puts all of her from the video into the picture (inAvatar: she lands in its circle as the
   picture shows her). The video is drawn to cover the window (object-cover), so she is found through that fit. */
const flightTo = (box: HTMLElement, avatar: HTMLElement, video: HTMLVideoElement) => {
  const b = box.getBoundingClientRect();
  const a = avatar.getBoundingClientRect();
  const x = a.left + a.width / 2 - b.left;
  const y = a.top + a.height / 2 - b.top;
  const far = Math.max(Math.hypot(x, y), Math.hypot(b.width - x, y), Math.hypot(x, b.height - y), Math.hypot(b.width - x, b.height - y));
  const vw = video.videoWidth || 540;
  const vh = video.videoHeight || 960;
  const fit = Math.max(b.width / vw, b.height / vh);
  const shownW = vw * fit;
  const shownH = vh * fit;
  // The top middle of her head in the window, and how much smaller she gets so she sits in the picture as it shows her
  const headX = (b.width - shownW) / 2 + FIGURE.x * shownW;
  const headY = (b.height - shownH) / 2 + FIGURE.top * shownH;
  const k = (FIGURE.heightIn * a.height) / ((FIGURE.bottom - FIGURE.top) * shownH);
  const headInAvatar = a.top - b.top + FIGURE.topIn * a.height;
  return {
    small: `circle(${a.width / 2}px at ${x}px ${y}px)`,
    full: `circle(${far}px at ${x}px ${y}px)`,
    inAvatar: `translate(${x - headX * k}px, ${headInAvatar - headY * k}px) scale(${k})`,
  };
};
const stillMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** "0:05" */
const callClock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
// The assistant's files are paths on the API; the team's are full URLs
const fileUrl = (href: string) => (/^https?:\/\//.test(href) ? href : `${API_URL}${href}`);
const isPhoto = (file: { href: string; type?: string; label?: string }) => (file.type || "").startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(file.label || file.href);

const FAINT_LEVEL = 0.004; // below this the mic is hearing nothing at all
const MIC_SILENT_NOTE_MS = 10000;
// Nobody talking in a call: halfway she asks whether they are still there, then it goes on hold (as in Moksha Voyage)
// (until the call brings admin → Chatbot Settings → Voice Call)
const HOLD_AFTER_MS = 30000;
const HOLD_MINUTES = 3; // a call on hold ends after this long, unless they tap Resume
const CALL_IDLE_MS = 120000; // with no hold by itself: a call nobody speaks in ends after this
const CALL_ENDING_WARNING_S = 30; // the assistant says so this long before the call's time limit
const CHAT_END_AFTER_GOODBYE_MS = 10000; // the chat ends this long after the goodbye, unless the visitor carries on
const END_AFTER_GOODBYE_MS = 15000; // if the "finished speaking" event never comes
const TEAM_CHECK_MS = 4000; // while the chat is open, how often it checks for messages from the team


// A cough, a click or chopped sound comes back from the transcriber as words of any language (Japanese, Korean, Welsh…).
// Those are never shown or answered. Letters of languages spoken by this site's visitors are allowed; the rest aren't.
const FOREIGN_LETTERS = new RegExp("(?![\\p{Script=Latin}\\p{Script=Devanagari}\\p{Script=Arabic}\\p{Script=Gurmukhi}\\p{Script=Gujarati}\\p{Script=Bengali}\\p{Script=Tamil}\\p{Script=Telugu}\\p{Script=Kannada}\\p{Script=Malayalam}\\p{Script=Oriya}])\\p{L}", "u");
const LEAST_CONFIDENCE = -0.7; // the transcriber's average log-probability: in tests real speech stayed above this, and noise below
const misheard = (text: string, logprobs?: Array<{ logprob: number }>) =>
  FOREIGN_LETTERS.test(text) || Boolean(logprobs?.length && logprobs.reduce((sum, word) => sum + word.logprob, 0) / logprobs.length < LEAST_CONFIDENCE);
const SHORTEST_SPEECH_MS = 1200; // misheard and shorter than this is a noise: ignored. Longer is someone talking: asked again.
const NOISE_KEY = "dh_chat_noise";

interface ChatbotProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  openRef: RefObject<(() => void) | null>; // the robot (ChatbotLauncher) opens the chat through this, inside its click
  openAtOnce: boolean; // the robot was clicked before this code had arrived
}

const EnhancedChatbot = ({ isOpen, setIsOpen, openRef, openAtOnce }: ChatbotProps) => {
  const [isMinimized, setIsMinimized] = useState(false);
  // Disha's video call is on screen (NAME_INTROS); how far she is, and whether the browser held her voice back
  const [nameVideo, setNameVideo] = useState(false);
  const [nameVideoTime, setNameVideoTime] = useState(0);
  const [nameVideoMuted, setNameVideoMuted] = useState(false);
  const nameVideoRef = useRef(false);
  const nameVideoElRef = useRef<HTMLVideoElement>(null);
  // She asks their name: the next start of the chat (or call) knows it, and has no welcome of its own
  const nameAskPendingRef = useRef(false);
  // Her "welcome back" video asks a returning visitor whether to carry on: the next start of the chat (or call) has no
  // welcome of its own either
  const continuePendingRef = useRef(false);
  // Which of her videos is on: asking their name, or welcoming them back
  const [introKind, setIntroKind] = useState<"name" | "continue">("name");
  const introKindRef = useRef<"name" | "continue">("name");
  // Her name video in English, or in Hindi if they last talked in Hindi on this browser (chosen each time it comes)
  const [nameIntroLang, setNameIntroLang] = useState<DishaLang>(dishaLang);
  const nameIntroLangRef = useRef<DishaLang>(nameIntroLang);
  const NAME = NAME_INTROS[nameIntroLang];
  // They have given their name (in this browser): her video doesn't come again
  const nameGivenRef = useRef(localStorage.getItem(NAME_GIVEN_KEY) === "1");
  // She has asked and waits for their name (her question's id in the chat: their answers and the replies come after it),
  // how long her call has been on, and the height of the box under her where they type it
  const [nameAskedId, setNameAskedId] = useState<number | null>(null);
  const nameAskedRef = useRef(false);
  const [nameCallSeconds, setNameCallSeconds] = useState(0);
  // Their name was taken: it shows ticked under her question for a moment (NAME_SEEN_MS) before her video goes
  const [nameTaken, setNameTaken] = useState(false);
  const [composerHeight, setComposerHeight] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  // Her own voice is playing: the chat stays quiet (once she has asked, replies to their answers are heard as usual)
  const dishaAsking = () => nameVideoRef.current && !nameAskedRef.current;
  const nameVideoBoxRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLSpanElement>(null);
  // She has just gone back into the profile picture: it glows for a moment
  const [avatarLanding, setAvatarLanding] = useState(false);
  // Browser-only component (loaded with ssr: false), so localStorage is available here
  // Every chat starts in English; what the visitor writes or says switches it (the backend decides)
  const [lang, setLang] = useState<Lang>("en");
  // Noise cancellation in calls: on unless the visitor turned it off (remembered in this browser)
  const [noiseOn, setNoiseOn] = useState(() => localStorage.getItem(NOISE_KEY) !== "0");
  const noiseOnRef = useRef(noiseOn);
  noiseOnRef.current = noiseOn;
  const [muted, setMuted] = useState(() => localStorage.getItem("dh_chat_muted") === "1");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState("");
  const [blocked, setBlocked] = useState(false);
  // When the block ends (this browser's clock), for the countdown; null: until the team lifts it
  const [blockedTill, setBlockedTill] = useState<number | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const blockChat = (forMs?: number) => {
    setBlocked(true);
    setBlockedTill(forMs && forMs > 0 ? Date.now() + forMs : null);
    setClock(Date.now());
  };
  // Replies read out when there's no call (separate from the notification chime)
  const [voiceOn, setVoiceOn] = useState(() => localStorage.getItem("dh_chat_voice_on") === "1");
  const [speaking, setSpeaking] = useState(false);
  const [callState, setCallState] = useState<"off" | "connecting" | "on">("off");
  const [micMuted, setMicMuted] = useState(false);
  // The chat window's name, picture and background, as set in admin → Chatbot Settings (Disha's until it comes)
  const [look, setLook] = useState<ChatLook | null>(null);
  const botAvatar = look?.avatar || DISHA_AVATAR;
  const micMutedRef = useRef(false);
  micMutedRef.current = micMuted;
  // Hold: she stops and the mic goes off; Resume carries on where they left off
  const [onHold, setOnHold] = useState(false);
  const onHoldRef = useRef(false);
  const holdSinceRef = useRef(0);
  // She has asked "are you still there?" since they last said anything
  const askedStillThereRef = useRef(false);
  const toggleHoldRef = useRef<() => void>(() => {});
  // This call's rules for quiet and hold (admin → Chatbot Settings → Voice Call)
  const holdMinutesRef = useRef(HOLD_MINUTES);
  const holdAfterMsRef = useRef(HOLD_AFTER_MS);
  const idleMsRef = useRef(CALL_IDLE_MS);
  const [canTalk] = useState(canCall);
  const [voiceNote, setVoiceNote] = useState("");
  // Someone from the team has taken the chat over in the admin: the assistant is quiet and their messages appear here
  const [teamLive, setTeamLive] = useState(false);
  const teamLiveRef = useRef(false);
  const teamSinceRef = useRef(0); // the team's messages written after this (server time) are fetched
  const teamSeenRef = useRef(new Set<number>());
  const voiceOnRef = useRef(voiceOn);
  const callRef = useRef<Call | null>(null);
  const micRingRef = useRef<HTMLSpanElement>(null); // grows with the sound level during a call
  const openingCallRef = useRef(false);
  const callCleanupRef = useRef<(() => void) | null>(null);
  const endedByHandRef = useRef(false); // the visitor ended the call: opening the chat again doesn't call them back
  const greetingNextRef = useRef(false); // the next thing the assistant says in the call is the welcome
  const endAfterSpeechRef = useRef(false);
  const lastActivityRef = useRef(0);
  const speakingRef = useRef(false);
  const callPostsRef = useRef<Promise<unknown>>(Promise.resolve());
  // Always the latest function, for when a timer or an event calls it
  const endCallRef = useRef<(note?: string) => void>(() => {});

  const t = COPY[lang];
  const inputIsAbusive = input.trim().length > 0 && isAbusive(input);
  const inCall = callState === "on";
  const langRef = useRef<Lang>(lang);
  const mutedRef = useRef(muted);
  const idRef = useRef(0);
  const aliveRef = useRef(true);
  const openingChatRef = useRef(false);
  const chatLoadedRef = useRef(false);
  const greetAgainRef = useRef(false);
  const sessionIdRef = useRef(localStorage.getItem(SESSION_KEY) || "");
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const audioRef = useRef<AudioContext | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  langRef.current = lang;
  mutedRef.current = muted;
  voiceOnRef.current = voiceOn;
  // On screen: open and not minimised. Sound and the mic only ever start while this is true.
  const activeRef = useRef(false);
  activeRef.current = isOpen && !isMinimized;

  useEffect(() => {
    aliveRef.current = true;
    const forgetVoices = prepareVoices();
    return () => {
      aliveRef.current = false;
      forgetVoices();
      stopSpeaking();
      endCallRef.current();
      void audioRef.current?.close();
    };
  }, []);

  // Closing or minimising stops whatever is already going on; replies that arrive later stay silent (see botSay)
  useEffect(() => {
    if (!isOpen || isMinimized) {
      stopSpeaking();
      endCallRef.current();
    }
  }, [isOpen, isMinimized]);

  // Going to another tab doesn't end the call (as in Moksha Voyage): she goes on talking and listening; Hold or End
  // stops it, and a quiet call goes on hold by itself

  // Mic messages ("didn't hear anything") fade after a few seconds
  useEffect(() => {
    if (!voiceNote) return;
    const timer = setTimeout(() => setVoiceNote(""), 6000);
    return () => clearTimeout(timer);
  }, [voiceNote]);

  // Keep the newest message in view
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  // On phones the chat covers the page: stop the page scrolling underneath
  useEffect(() => {
    if (!isOpen || isMinimized || !window.matchMedia("(max-width: 639px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen, isMinimized]);

  /* The header's timer: how long they have been in this conversation (the chat open and not minimised, the tab in view;
     typed or on a call, not while the call is on hold), every visit added up and kept across reloads. A new conversation
     starts from zero. */
  const [talkMs, setTalkMs] = useState(0);
  useEffect(() => {
    const savedFor = (session: string) => {
      try {
        const saved = JSON.parse(localStorage.getItem(TALK_TIME_KEY) || "{}");
        return saved.session && saved.session === session ? Number(saved.ms) || 0 : 0;
      } catch {
        return 0;
      }
    };
    let session = sessionIdRef.current;
    let total = savedFor(session);
    setTalkMs(total);
    if (!isOpen || isMinimized) return;
    let last = Date.now();
    const tick = setInterval(() => {
      const at = Date.now();
      if (sessionIdRef.current !== session) {
        session = sessionIdRef.current;
        total = savedFor(session);
      } else if (document.visibilityState === "visible" && !(callRef.current && onHoldRef.current)) {
        // (a call on hold: the timer waits until it carries on; a tick held back by a sleeping laptop isn't counted whole)
        total += Math.min(at - last, 5000);
      }
      last = at;
      setTalkMs(total);
      try {
        if (session) localStorage.setItem(TALK_TIME_KEY, JSON.stringify({ session, ms: total }));
      } catch {
        // storage unavailable: the timer still runs
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [isOpen, isMinimized]);

  /* ── Sound effects, generated in the browser (no audio files) ──
     Browsers only allow sound that starts from a click, so the audio is unlocked inside click
     handlers (opening the chat, send) and the bot's later replies can then play. */
  const audio = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      const ctx = (audioRef.current ??= new Ctx());
      if (ctx.state === "suspended") void ctx.resume();
      return ctx;
    } catch {
      return null; // Audio unsupported: the chat works silently
    }
  };

  // Bell-like notes: a sine with a softer octave overtone, quick attack and a ringing fade
  const chime = (notes: Array<[freq: number, at: number]>, volume: number, ring: number) => {
    if (mutedRef.current) return;
    const ctx = audio();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;
    const out = ctx.createDynamicsCompressor(); // keeps overlapping notes from clipping
    out.connect(ctx.destination);
    notes.forEach(([freq, at]) => {
      [
        { type: "sine" as OscillatorType, mult: 1, level: volume },
        { type: "triangle" as OscillatorType, mult: 2, level: volume * 0.25 },
      ].forEach(({ type, mult, level }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq * mult;
        gain.gain.setValueAtTime(0.0001, now + at);
        gain.gain.exponentialRampToValueAtTime(level, now + at + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + at + ring);
        osc.connect(gain).connect(out);
        osc.start(now + at);
        osc.stop(now + at + ring + 0.05);
      });
    });
  };

  // New bot message: "ding-dong"
  const playIncoming = () => chime([[880, 0], [1318.5, 0.13]], 0.32, 0.55);
  // Your message sent: a quick, bright "pop", as in Messenger
  const playSent = () => {
    if (mutedRef.current) return;
    const ctx = audio();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1150, now + 0.07);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.3, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  };

  /* ── Typed replies: queued so they appear one after another, each after a short "typing..." ── */
  // Reads a line aloud, unless voice replies are off or the chat is closed. In a call the assistant speaks for itself.
  const readOut = async (line: Reply) => {
    // While Disha's video call is on, she is the one speaking: the chat behind her stays quiet
    if (!voiceOnRef.current || !activeRef.current || callRef.current || dishaAsking()) return;
    await sleep(150);
    if (!activeRef.current || callRef.current) return;
    const spoken = line.spoken || [line.title, line.text].filter(Boolean).join(". ");
    const audioUrl = line.speakId === undefined ? undefined : `${API_URL}/api/chatbot/speak?session=${sessionIdRef.current}&message=${line.speakId}`;
    speakingRef.current = true;
    setSpeaking(true);
    await speak(spoken, audioUrl);
    speakingRef.current = false;
    setSpeaking(false);
  };

  const botSay = (lines: Reply[]) => {
    queueRef.current = queueRef.current.then(async () => {
      for (const line of lines) {
        if (!aliveRef.current) return;
        setIsTyping(true);
        await sleep(350 + Math.min(line.text.length * 4, 500));
        if (!aliveRef.current) return;
        setIsTyping(false);
        const bubble: Message = { id: ++idRef.current, from: "bot", at: Date.now(), ...line };
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          return line.greeting && last?.from === "bot" && last.greeting ? [...prev.slice(0, -1), bubble] : [...prev, bubble];
        });
        // A reply that arrives while the chat is closed (or during Disha's video call) just waits in the chat, silently
        if (activeRef.current && !dishaAsking()) playIncoming();
        // Let the next message wait until this one has been spoken
        await readOut(line);
        await sleep(280);
      }
    });
    return queueRef.current;
  };

  const userSay = (text: string) => {
    const id = ++idRef.current;
    stopSpeaking(); // the visitor moved on: don't keep reading the old reply
    setMessages((prev) => [...prev, { id, from: "user", text, at: Date.now() }]);
    playSent();
    return id;
  };

  const showHistory = (history?: HistoryItem[]) => {
    history?.forEach((m) => m.from === "agent" && m.at && teamSeenRef.current.add(m.at));
    // The same line said twice in a row (her name question, asked on each opening) shows once
    const once = history?.filter((m, i) => !(i > 0 && m.from === "bot" && history[i - 1].from === "bot" && m.text === history[i - 1].text));
    if (!chatLoadedRef.current && once?.length) {
      setMessages(once.map((m) => ({ ...m, id: ++idRef.current })));
      // Came after Disha had asked (a slow start): her question stays the last thing, and what is older isn't an answer
      if (nameAskedRef.current) setNameAskedId(keepNameQuestion());
    }
    chatLoadedRef.current = true;
  };

  // The team took the chat over (or handed it back): during a call the assistant would keep talking, so the call ends
  const setTeam = (on: boolean) => {
    if (teamLiveRef.current === on) return;
    teamLiveRef.current = on;
    setTeamLive(on);
    if (on) {
      stopSpeaking();
      setIsTyping(false);
      if (callRef.current) endCallRef.current();
    }
  };

  const syncTeam = (data: { agent?: boolean; serverTime?: number }) => {
    if (data.agent !== undefined) setTeam(data.agent);
    // A little before the server's time, in case a message was being saved just then (seen ones aren't shown twice)
    if (data.serverTime && !teamSinceRef.current) teamSinceRef.current = data.serverTime - 10000;
  };

  const rememberChat = (sessionId: string, chatLang?: Lang) => {
    if (sessionId) {
      sessionIdRef.current = sessionId;
      localStorage.setItem(SESSION_KEY, sessionId);
    }
    if (chatLang) {
      langRef.current = chatLang;
      setLang(chatLang); // a whole sentence in the other language switches the chat to it
    }
  };

  const markNameGiven = () => {
    if (nameGivenRef.current) return;
    nameGivenRef.current = true;
    localStorage.setItem(NAME_GIVEN_KEY, "1");
    // Her video was waiting for it: their name shows ticked under her question for a moment, then it goes (still asking,
    // it goes once she has finished: holdNameVideo)
    if (nameAskedRef.current) {
      setNameTaken(true);
      setTimeout(() => finishNameVideoRef.current(), NAME_SEEN_MS);
    }
  };

  // The chat doesn't know their name after all (it was deleted or closed in the admin, or is a new one): the browser
  // forgets it too, so Disha's video asks it again
  const forgetNameGiven = () => {
    if (!nameGivenRef.current) return;
    nameGivenRef.current = false;
    localStorage.removeItem(NAME_GIVEN_KEY);
    // (and the language they talked in: Disha starts in English again)
    forgetDishaLang();
  };

  const applyResponse = (data: ChatResponse) => {
    if (data.look) setLook(data.look);
    rememberChat(data.sessionId, data.lang);
    if (data.knowsName) markNameGiven();
    else if (data.knowsName === false) forgetNameGiven();
    if (data.blocked) blockChat(data.blockedFor);
    else {
      setBlocked(false);
      setBlockedTill(null);
    }
    syncTeam(data);
  };

  // A block with an end: the countdown ticks every second, and the chat opens again when it reaches zero
  useEffect(() => {
    if (blockedTill === null) return;
    const tick = setInterval(() => {
      const now = Date.now();
      setClock(now);
      if (now >= blockedTill) {
        setBlocked(false);
        setBlockedTill(null);
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [blockedTill]);

  // While the chat is open it checks every few seconds whether the team has written or taken the chat over
  useEffect(() => {
    if (!isOpen) return;
    let busy = false;
    const check = async () => {
      if (busy || document.hidden || !sessionIdRef.current || !teamSinceRef.current) return;
      busy = true;
      try {
        const res = await api.get(`/api/chatbot/updates?session=${encodeURIComponent(sessionIdRef.current)}&since=${teamSinceRef.current}`);
        const data: TeamUpdates = res.data.data;
        const fresh = data.messages.filter((m) => !teamSeenRef.current.has(m.at));
        if (fresh.length) {
          fresh.forEach((m) => teamSeenRef.current.add(m.at));
          teamSinceRef.current = Math.max(teamSinceRef.current, ...fresh.map((m) => m.at));
          setMessages((prev) => [...prev, ...fresh.map((m): Message => ({ id: ++idRef.current, from: "agent", text: m.text, event: m.event, files: m.files, at: m.at }))]);
          if (activeRef.current) playIncoming();
        }
        setTeam(data.agent);
      } catch {
        // tried again on the next tick
      } finally {
        busy = false;
      }
    };
    const timer = setInterval(() => void check(), TEAM_CHECK_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  /* ── The typed chat: when opened it welcomes the visitor and asks how it can help ── */
  const startChat = async () => {
    if (openingChatRef.current) {
      greetAgainRef.current = true; // opened again, or the language changed, during the welcome
      return;
    }
    openingChatRef.current = true;
    setIsTyping(true);
    try {
      // Disha's video asks their name: the backend keeps her question as the welcome, and reads their next message as it
      const askedName = nameAskPendingRef.current;
      nameAskPendingRef.current = false;
      const continued = continuePendingRef.current;
      continuePendingRef.current = false;
      const body = {
        sessionId: sessionIdRef.current || undefined,
        lang: langRef.current,
        pageUrl: window.location.pathname,
        askedName: askedName || undefined,
        continued: continued || undefined,
        browser: browserId(),
      };
      // Tried once more after a moment before saying the chat isn't available (the server may be restarting)
      const res = await api.post("/api/chatbot/session", body).catch(async () => {
        await sleep(1500);
        return api.post("/api/chatbot/session", body);
      });
      const data: ChatResponse = res.data.data;
      applyResponse(data);
      setIsTyping(false);
      showHistory(data.history);
      if (data.repeatGreeting) {
        // Nothing has been said since the last welcome: say it again without adding it to the chat again
        const line = data.repeatGreeting;
        queueRef.current = queueRef.current.then(() => readOut(line));
        await queueRef.current;
      } else if (data.replies.length) {
        await botSay(data.replies);
      }
    } catch {
      setIsTyping(false);
      if (!chatLoadedRef.current) await botSay([{ text: COPY[langRef.current].offline }]);
    } finally {
      openingChatRef.current = false;
      if (greetAgainRef.current) {
        greetAgainRef.current = false;
        void startChat();
      }
    }
  };

  /* ── The spoken call ── */

  // Everything sent to the backend during a call goes one at a time, so the saved conversation stays in order
  const callPost = <T,>(path: string, body: object) => {
    const sent = callPostsRef.current.then(() => api.post(`/api/chatbot/call/${path}`, { sessionId: sessionIdRef.current, ...body }));
    callPostsRef.current = sent.catch(() => {});
    return sent.then((res) => res.data.data as T);
  };

  const dropBubble = (key: string) => {
    droppedRef.current.add(key);
    setMessages((prev) => prev.filter((m) => m.key !== key));
  };

  // In a call, text arrives word by word. The visitor's own words show as they come (unless in Urdu letters); the
  // assistant's are kept here and appear whole, like a sent message, after a "typing" bubble.
  const heardRef = useRef(new Map<string, string>());
  const botTextRef = useRef(new Map<string, string>());
  // Her reply on screen as she says it, sentence by sentence: Hindi in Roman letters (the server's proper Hinglish when it
  // has come, a quick letter-by-letter one until then)
  const botPartsRef = useRef(new Map<string, { said: string[]; roman: string[] }>());
  // Replies whose words are on their way back from the backend (Hindi into Roman letters): their bubbles stay
  const rewritingRef = useRef(new Set<string>());
  // What the visitor has said since the assistant last spoke: all of it goes if it turns out to be overheard talk
  const unansweredRef = useRef<string[]>([]);
  // Bubbles taken out of the chat: words still arriving for them (rewritten in Roman letters) don't bring them back
  const droppedRef = useRef(new Set<string>());
  // The name comes first: until the visitor gives it, each time they start speaking the assistant is reminded, so the
  // reminder is there before it replies (the prompt alone wasn't followed reliably). A few times at most.
  const nameKnownRef = useRef(false);
  const nameAsksRef = useRef(0);
  // The welcome asked "talk or type?" and the visitor hasn't said anything yet
  const choosingRef = useRef(false);
  const goingToTypingRef = useRef(false); // the visitor chose typing: the call ends once the assistant has said so
  const awaitingWordsRef = useRef(false); // the visitor has just spoken and the words aren't written down yet
  const typingAckRef = useRef(false); // the written reply that hands over to typing is on its way: the call ends after it
  // The visitor's last turn in the call was typed: the reply to it is written, not spoken
  const typedTurnRef = useRef(false);
  const replyHow = () => (typedTurnRef.current ? { output_modalities: ["text"] } : {});
  // The goodbye: once it has been said, the chat ends a little later unless the visitor carries on
  const closeAfterSpeechRef = useRef(false);
  const closingAtRef = useRef<number | null>(null);
  // Once the goodbye has been said it stays that way: whatever else is said, 10 seconds of quiet ends the chat
  const closingModeRef = useRef(false);
  const goodbyeSaidRef = useRef(false);
  // The ending message, as the team set it in the admin (the call start brings it)
  const goodbyeRef = useRef({ en: "Thank you for talking to Design House. Have a great day!", hi: "डिज़ाइन हाउस से बात करने के लिए धन्यवाद! आपका दिन अच्छा रहे।" });

  const visitorSpeakingRef = useRef(false);
  const speechStartedAtRef = useRef(0);
  const lastSpeechMsRef = useRef(0);
  const resumeByVoiceRef = useRef(false); // the chat that ended was a call
  const finishChatRef = useRef<() => void>(() => {});
  const [chatEnded, setChatEnded] = useState(false);
  const startClosing = () => {
    closingModeRef.current = true;
    closeAfterSpeechRef.current = false;
    closingAtRef.current = Date.now() + CHAT_END_AFTER_GOODBYE_MS;
  };
  const lastVisitorWordsRef = useRef("");
  // The name is known (or given up on): replies are automatic again
  const nameDone = () => {
    if (nameKnownRef.current) return;
    nameKnownRef.current = true;
    callRef.current?.send({ type: "session.update", autoReply: true });
  };

  const updateBubble = (key: string, from: Message["from"], change: (bubble: Message) => Partial<Message>) =>
    setMessages((prev) => {
      if (droppedRef.current.has(key)) return prev;
      const bubble = prev.find((m) => m.key === key) ?? { id: ++idRef.current, key, from, text: "", live: true };
      const updated = { ...bubble, ...change(bubble) };
      return prev.some((m) => m.key === key) ? prev.map((m) => (m.key === key ? updated : m)) : [...prev, updated];
    });

  const assistantTalking = (on: boolean) => {
    speakingRef.current = on;
    setSpeaking(on);
    callRef.current?.setAssistantTalking(on);
    if (on) lastActivityRef.current = Date.now();
  };

  // Stops the assistant and has it say this instead
  const sayInstead = (raw: string) => {
    const call = callRef.current;
    if (!call) return;
    // (a Hindi call is in Devanagari: her voice and what the chat shows of it, never Hinglish)
    const line = SPOKEN_DEVANAGARI[raw] || raw;
    if (speakingRef.current) {
      call.send({ type: "response.cancel" });
      call.send({ type: "output_audio_buffer.clear" });
    }
    call.say(line, typedTurnRef.current);
  };

  // The talk is over: the goodbye, in place of whatever was being said, and then the chat ends a little later
  const sayGoodbye = () => {
    closeAfterSpeechRef.current = true;
    if (goodbyeSaidRef.current) return;
    goodbyeSaidRef.current = true;
    const call = callRef.current;
    if (!call) return;
    call.send({ type: "response.cancel" });
    call.send({ type: "output_audio_buffer.clear" });
    call.send({ type: "response.create", response: { instructions: `You are Disha Mehra, a warm young woman answering for Design House India Private Limited, so use feminine verbs for yourself. The visitor has finished. Their last words were: "${lastVisitorWordsRef.current.slice(0, 200)}". Reply in the same language as those words, and say only a short warm goodbye. In English: "${goodbyeRef.current.en}" In Hindi, written in Devanagari: "${goodbyeRef.current.hi}" Don't ask anything. Say nothing else.`, tool_choice: "none", ...replyHow() } });
  };

  // What was heard can't be trusted: it isn't shown or answered. Someone talking is asked again; a noise is just ignored.
  const ignoreMisheard = (itemId: string) => {
    dropBubble(itemId);
    heardRef.current.delete(itemId);
    unansweredRef.current = unansweredRef.current.filter((id) => id !== itemId);
    const call = callRef.current;
    if (!call) return;
    call.send({ type: "conversation.item.delete", item_id: itemId });
    call.send({ type: "response.cancel" });
    call.send({ type: "output_audio_buffer.clear" });
    if (lastSpeechMsRef.current >= SHORTEST_SPEECH_MS) sayInstead(COPY[langRef.current].didntCatch);
  };

  const onAbuse = ({ say, blocked: nowBlocked, blockedFor }: { say?: string; blocked?: boolean; blockedFor?: number }, itemId?: string) => {
    if (itemId) {
      dropBubble(itemId);
      callRef.current?.send({ type: "conversation.item.delete", item_id: itemId });
    }
    if (nowBlocked) {
      blockChat(blockedFor);
      endAfterSpeechRef.current = true;
    }
    if (say) sayInstead(say);
  };

  // Something was said and the name isn't known: the reply that asks for it (the call won't reply by itself)
  const askNameStep = () => {
    // (the call has meanwhile heard their name and thanks them itself: pipeline.name)
    if (nameKnownRef.current) return;
    if (!choosingRef.current) nameAsksRef.current += 1; // answering "talk or type?" isn't a try at the name
    if (nameAsksRef.current > MAX_NAME_ASKS) {
      nameDone();
      callRef.current?.send({ type: "response.create", response: replyHow() });
    } else callRef.current?.send({ type: "response.create", response: { instructions: NAME_STEP, ...replyHow() } });
  };

  // The backend read their name from what they said (Disha's video was waiting for it): her video goes now, and the reply
  // thanks them by name. A name on its own says nothing of their language (it can even come out in another script).
  const nameGivenInCall = (name: string, words: string, asks: boolean) => {
    // (the call has already taken their name and thanked them: pipeline.name)
    if (nameKnownRef.current) return;
    nameDone();
    markNameGiven();
    const call = callRef.current;
    if (!call) return;
    // Their name said in a Hindi sentence ("मेरा नाम वंश चौधरी है", "mera naam Vansh hai"): Hindi, even after her English
    // question (11 Dec 2026: answered "Thanks, Vansh. How can I help you today?")
    const saidInHindi = /[\u0900-\u097F]/.test(words) ? words.trim().split(/\s+/).length >= 3 || /मेरा|नाम|है|हूँ|हूं/.test(words) : /\b(mera|naam|nam|hai|hoon|hun)\b/i.test(words);
    const how = asks
      ? "Then answer what they asked, in the language of their words (Hindi in Devanagari, never in Urdu letters)."
      : saidInHindi
        ? "Then ask how you can help. Their words are Hindi: reply in Hindi, in Devanagari, never in English."
        : nameIntroLangRef.current === "hi"
          ? "Then ask how you can help. They said little more than their name, which doesn't show their language: reply in Hindi, in Devanagari, as you asked them in Hindi, unless their words are clearly English."
          : "Then ask how you can help. They said little more than their name, which doesn't show their language: reply in English, as you asked them in English, unless their words are clearly Hindi (then in Devanagari).";
    call.send({ type: "conversation.item.create", item: { type: "message", role: "system", content: [{ type: "input_text", text: `The visitor just told you their name: ${name} (their words: "${words.slice(0, 200)}"). It is saved, so don't call update_visitor. Thank them by name, warmly and briefly, in this reply only: never thank them for their name again later in the conversation. ${how}` }] } });
    call.send({ type: "response.create", response: replyHow() });
  };

  // Her reply so far on screen: each sentence she has started saying, in Roman letters
  const showBotParts = (itemId: string) => {
    const parts = botPartsRef.current.get(itemId);
    if (!parts) return;
    // (as said: Hindi in Devanagari, as in Moksha Voyage)
    const text = parts.said
      .map((said) => said || "")
      .filter(Boolean)
      .join(" ");
    updateBubble(itemId, "bot", () => ({ text }));
  };

  // The visitor finished a sentence: it is saved, and checked for abuse by the word list. While Disha's video waits for
  // their name, the backend reads it from these words first, and only then is the reply asked for.
  const visitorSaid = async (itemId: string, text: string) => {
    choosingRef.current = false;
    heardRef.current.delete(itemId);
    const askingName = nameAskedRef.current && !nameKnownRef.current;
    // Shown at once as written (Hindi in Devanagari); only Urdu letters wait for the backend's Devanagari
    const waits = /[\u0600-\u06FF]/.test(text);
    if (!waits) updateBubble(itemId, "user", () => ({ text, live: false }));
    // Their sentence is in the chat: the "sent" pop, as in the typed chat
    if (activeRef.current && !dishaAsking()) playSent();
    try {
      const saved = await callPost<{ flagged?: boolean; say?: string; blocked?: boolean; blockedFor?: number; text?: string; lang?: Lang; finished?: boolean; name?: string; asks?: boolean }>("turn", {
        role: "user",
        text,
        nameAsked: askingName || undefined,
      });
      if (saved.lang) {
        rememberChat("", saved.lang);
        rememberDishaLang(saved.lang);
      }
      if (saved.finished) sayGoodbye();
      if (saved.flagged) onAbuse(saved, itemId);
      // A name said on its own comes back in Roman letters
      else if (waits || saved.name) updateBubble(itemId, "user", () => ({ text: saved.text || text, live: false }));
      if (askingName && !saved.flagged && !saved.finished) {
        if (saved.name) nameGivenInCall(saved.name, text, Boolean(saved.asks));
        else askNameStep();
      }
    } catch {
      // the conversation carries on even if this line isn't saved
      if (waits) updateBubble(itemId, "user", () => ({ text, live: false }));
      if (askingName) askNameStep();
    }
  };

  // The assistant's words: saved, and shown as she said them (Hindi in Devanagari, as in Moksha Voyage)
  const assistantSaid = async (itemId: string, text: string, greeting: boolean) => {
    const waits = /[\u0600-\u06FF]/.test(text);
    if (!waits) updateBubble(itemId, "bot", () => ({ text, live: false }));
    else rewritingRef.current.add(itemId);
    let shown = text;
    try {
      const saved = await callPost<{ text?: string }>("turn", { role: "assistant", text, greeting });
      shown = saved.text || text;
    } catch {
      // shown as it was said
    }
    if (waits) {
      rewritingRef.current.delete(itemId);
      updateBubble(itemId, "bot", () => ({ text: shown, live: false }));
    }
  };

  // The visitor would rather type: the assistant writes so in their language, then the call ends and the chat carries on
  const goToTyping = async (callId: string | undefined, alreadySpoke: boolean) => {
    const call = callRef.current;
    if (!call) return;
    const output = { type: "conversation.item.create", item: { type: "function_call_output", call_id: callId, output: "{\"ok\":true}" } };
    // A sentence heard in two parts can ask twice: one reply is enough
    if (goingToTypingRef.current) {
      call.send(output);
      return;
    }
    goingToTypingRef.current = true;
    endedByHandRef.current = true; // opening the chat again doesn't call them back
    lastActivityRef.current = Date.now();
    // It has stopped listening
    call.setMuted(true);
    call.send({ type: "session.update", autoReply: false, deaf: true });
    void callPost("tool", { name: "continue_typing", args: {} }).catch(() => {});
    call.send(output);
    // Their words decide the language of the reply, and can still be on their way
    for (let waited = 0; awaitingWordsRef.current && waited < 15; waited++) await sleep(100);
    if (callRef.current !== call) return;
    typingAckRef.current = true;
    // Their name is asked later, once they ask something
    const next = "asking how you can help";
    const line = alreadySpoke ? `You have already told them they can type. Now write only one short warm sentence ${next}.` : `Write one short warm sentence telling them to type here in the chat and ${next}.`;
    call.send({ type: "response.create", response: { instructions: `You are Disha Mehra, a warm young woman answering a call for Design House India Private Limited, so use feminine verbs for yourself. The visitor wants to type instead of talk. Their last words were: "${lastVisitorWordsRef.current.slice(0, 200)}". Reply in the same language as those words. Hindi written in Urdu letters is spoken Hindi: reply in Hindi. Write Hindi in Devanagari. ${line} Write nothing else.`, tool_choice: "none", output_modalities: ["text"] } });
  };

  // The assistant decided to do these things: the backend does them, and the results go back to it
  const runCallTools = async (requested: NonNullable<NonNullable<CallEvent["response"]>["output"]>, spoke: boolean) => {
    // Overheard talk (people near the visitor): no reply, and it is taken out of the chat and of the conversation
    const overheard = requested.filter((item) => item.name === "not_for_me");
    if (overheard.length) {
      unansweredRef.current.forEach((itemId) => {
        dropBubble(itemId);
        callRef.current?.send({ type: "conversation.item.delete", item_id: itemId });
      });
      unansweredRef.current = [];
      overheard.forEach((item) => item.id && callRef.current?.send({ type: "conversation.item.delete", item_id: item.id }));
    }
    requested = requested.filter((item) => item.name !== "not_for_me");
    if (!requested.length) return;
    const toTyping = requested.find((item) => item.name === "continue_typing");
    if (toTyping) {
      void goToTyping(toTyping.call_id, spoke);
      return;
    }
    let replyAfterwards = false;
    for (const { name, call_id: callId, arguments: rawArgs } of requested) {
      const reportsName = (name === "update_visitor" || name === "submit_enquiry") && /"name"\s*:\s*"[^"]+"/.test(rawArgs || "");
      // The backend checks a name against what was said, and those words can still be on their way
      if (reportsName) for (let waited = 0; awaitingWordsRef.current && waited < 15; waited++) await sleep(100);
      let done: ToolDone;
      try {
        done = await callPost<ToolDone>("tool", { name, args: JSON.parse(rawArgs || "{}") });
      } catch {
        done = { output: { problem: "That didn't work just now. Don't guess: say you'll have the team help them." } };
      }
      if (reportsName && !(done.output as { nameRejected?: boolean })?.nameRejected) {
        nameDone();
        markNameGiven();
        // The reply that follows thanks them by name and answers their earlier question, in their language
        callRef.current?.send({ type: "conversation.item.create", item: { type: "message", role: "system", content: [{ type: "input_text", text: `The visitor just gave their name (if it was "Visitor", they didn't want to). Thank them by name, then answer what they had asked before. If they only chose to talk and asked nothing, simply ask how you can help, without remarking on it. Their last words were: "${lastVisitorWordsRef.current.slice(0, 200)}". Reply in the language of those words, never in English unless they are in English.${/^[\x00-\x7F]*$/.test(lastVisitorWordsRef.current) && !/\b(mera|naam|hai|hoon|aap|main|ji)\b/i.test(lastVisitorWordsRef.current) ? " Those words are in English: reply in English, even if the name is Indian." : ""} Hindi written in Urdu letters is spoken Hindi: reply in Hindi, in Devanagari.` }] } });
      }
      if (done.files?.length || done.link) setMessages((prev) => [...prev, { id: ++idRef.current, from: "bot", text: "", files: done.files, link: done.link }]);
      if (done.flagged) setMessages((prev) => prev.filter((m, i) => !(i === prev.length - 1 && m.from === "user")));
      if (done.blocked) blockChat(done.blockedFor);
      // Blocked: the call ends as soon as that's said. A goodbye: the chat ends a little later.
      if (done.end) {
        if (done.blocked) endAfterSpeechRef.current = true;
        else closeAfterSpeechRef.current = true;
      }
      callRef.current?.send({ type: "conversation.item.create", item: { type: "function_call_output", call_id: callId, output: JSON.stringify(done.output) } });
      if (name !== "end_conversation") replyAfterwards = true;
    }
    if (replyAfterwards) callRef.current?.send({ type: "response.create", response: replyHow() });
    // A call never just goes dead: if the assistant hung up without saying goodbye, it says it now
    else if (endAfterSpeechRef.current && !spoke) sayInstead(COPY[langRef.current].goodbye);
    else if (closeAfterSpeechRef.current && !spoke) sayGoodbye();
    else if (endAfterSpeechRef.current && !speakingRef.current) endCallRef.current();
    else if (closeAfterSpeechRef.current && !speakingRef.current) startClosing();
  };

  const onCallEvent = (event: CallEvent) => {
    switch (event.type) {
      case "conversation.item.added": {
        // A bubble straight away, so the chat stays in the order things were said. Typed messages have one already.
        const { item } = event;
        if (item?.type !== "message" || item.content?.some((part) => part.type === "input_text")) break;
        if (item.role === "user") {
          unansweredRef.current.push(item.id);
          updateBubble(item.id, "user", () => ({}));
        } else if (item.role === "assistant") {
          unansweredRef.current = [];
          updateBubble(item.id, "bot", () => ({}));
        }
        break;
      }
      case "input_audio_buffer.committed":
        awaitingWordsRef.current = true;
        typedTurnRef.current = false;
        if (goingToTypingRef.current) break;
        // Something was said and the name isn't known: ask for the reply that asks for it (the call won't reply by itself).
        // While Disha's video waits for the name, the backend reads it from the words first (visitorSaid).
        if (!nameKnownRef.current && !nameAskedRef.current) askNameStep();
        break;
      case "input_audio_buffer.speech_started":
        lastActivityRef.current = Date.now();
        askedStillThereRef.current = false;
        visitorSpeakingRef.current = true;
        speechStartedAtRef.current = Date.now();
        break;
      case "input_audio_buffer.speech_stopped":
        visitorSpeakingRef.current = false;
        lastSpeechMsRef.current = Date.now() - speechStartedAtRef.current;
        if (closingModeRef.current) startClosing();
        break;
      // The call heard their name in answer to Disha's question: it saved it and thanks them itself (as Moksha Voyage
      // does), so their words that follow aren't read for it again and her video makes way
      case "pipeline.name":
        nameDone();
        markNameGiven();
        break;
      // Paused for off-topic messages (admin → Chatbot Settings → Other Questions): her line is said, then the call ends
      // and the chat stays closed for the time set
      case "pipeline.paused":
        blockChat(typeof event.blockedFor === "number" ? event.blockedFor : undefined);
        endAfterSpeechRef.current = true;
        break;
      case "pipeline.heard": {
        // Their words appear as they speak, as written (Hindi in Devanagari, as in Moksha Voyage). Urdu letters or another
        // script while they speak are the live recognizer guessing: typing dots until the sentence is written down
        const heard = event.text || "";
        if (!event.item_id || /[\u0600-\u06FF]/.test(heard) || FOREIGN_LETTERS.test(heard)) break;
        const shown = heard;
        // Abusive words are never shown, not even for a moment
        updateBubble(event.item_id, "user", () => ({ text: isAbusive(shown) ? "" : shown }));
        break;
      }
      case "conversation.item.input_audio_transcription.completed": {
        lastActivityRef.current = Date.now();
        awaitingWordsRef.current = false;
        const text = (event.transcript || "").trim();
        if (!event.item_id) break;
        if (text && misheard(text, event.logprobs)) {
          ignoreMisheard(event.item_id);
          break;
        }
        if (text) {
          lastVisitorWordsRef.current = text;
          void visitorSaid(event.item_id, text);
        } else dropBubble(event.item_id);
        break;
      }
      case "conversation.item.input_audio_transcription.failed":
        awaitingWordsRef.current = false;
        if (event.item_id) {
          heardRef.current.delete(event.item_id);
          dropBubble(event.item_id);
        }
        break;
      case "response.output_audio_transcript.delta":
        // Each sentence shows as her voice starts saying it (Hindi in Roman letters), as in Moksha Voyage
        if (event.item_id) {
          botTextRef.current.set(event.item_id, (botTextRef.current.get(event.item_id) || "") + (event.delta || ""));
          const parts = botPartsRef.current.get(event.item_id) || { said: [], roman: [] };
          parts.said[event.part ?? parts.said.length] = (event.delta || "").trim();
          botPartsRef.current.set(event.item_id, parts);
          showBotParts(event.item_id);
        }
        break;
      case "response.output_audio_transcript.done": {
        // Told to "say exactly" a line, the model sometimes writes its quotes too
        const text = (event.transcript || "").trim().replace(/^["“”']+|["“”']+$/g, "").trim();
        if (!event.item_id) break;
        botTextRef.current.delete(event.item_id);
        botPartsRef.current.delete(event.item_id);
        const greeting = greetingNextRef.current;
        greetingNextRef.current = false;
        if (text && !greeting && botSaysGoodbye(text)) {
          goodbyeSaidRef.current = true;
          closeAfterSpeechRef.current = true;
        }
        // Her line has been said: the "new message" chime, as in Moksha Voyage
        if (text && activeRef.current && !dishaAsking()) playIncoming();
        if (text) void assistantSaid(event.item_id, text, greeting);
        else updateBubble(event.item_id, "bot", () => ({ live: false }));
        break;
      }
      // A written reply: the visitor typed
      case "response.output_text.done": {
        const text = (event.text || "").trim().replace(/^["“”']+|["“”']+$/g, "").trim();
        if (text && botSaysGoodbye(text)) {
          goodbyeSaidRef.current = true;
          closeAfterSpeechRef.current = true;
        }
        if (event.item_id && text) void assistantSaid(event.item_id, text, false);
        break;
      }
      case "response.done": {
        const handedOver = typingAckRef.current;
        // A reply cut short (the visitor spoke over it) shows what was said of it; one with nothing said goes
        const unfinished = new Map(botTextRef.current);
        botTextRef.current.clear();
        botPartsRef.current.clear();
        unfinished.forEach((said, key) => {
          if (said.trim()) void assistantSaid(key, said.trim(), false);
        });
        // A bubble still waiting for its words stays; one with nothing said goes
        setMessages((prev) => prev.filter((m) => !(m.from === "bot" && m.key && !m.text && !unfinished.get(m.key)?.trim() && !rewritingRef.current.has(m.key))));
        const output = event.response?.output || [];
        const requested = output.filter((item) => item.type === "function_call");
        if (event.response?.status === "completed" && requested.length) void runCallTools(requested, output.some((item) => item.type === "message"));
        if (handedOver) endCallRef.current();
        else if ((closeAfterSpeechRef.current || closingModeRef.current) && !speakingRef.current) startClosing(); // nothing being spoken: a written reply
        break;
      }
      case "output_audio_buffer.started":
        assistantTalking(true);
        break;
      case "output_audio_buffer.stopped":
      case "output_audio_buffer.cleared":
        assistantTalking(false);
        if (endAfterSpeechRef.current) endCallRef.current();
        if (closeAfterSpeechRef.current || closingModeRef.current) startClosing();
        break;
      case "error":
        console.warn("[chat] call:", event.error?.code, event.error?.message);
        if (typingAckRef.current) endCallRef.current();
        break;
      default:
        break;
    }
  };

  const endCall = (note?: string) => {
    callCleanupRef.current?.();
    callCleanupRef.current = null;
    choosingRef.current = false;
    goingToTypingRef.current = false;
    awaitingWordsRef.current = false;
    typingAckRef.current = false;
    typedTurnRef.current = false;
    closeAfterSpeechRef.current = false;
    closingAtRef.current = null;
    closingModeRef.current = false;
    goodbyeSaidRef.current = false;
    visitorSpeakingRef.current = false;
    const call = callRef.current;
    callRef.current = null;
    if (call) {
      call.stop();
      void api.post("/api/chatbot/call/end", { sessionId: sessionIdRef.current }).catch(() => {});
    }
    endAfterSpeechRef.current = false;
    speakingRef.current = false;
    onHoldRef.current = false;
    setOnHold(false);
    askedStillThereRef.current = false;
    setSpeaking(false);
    setMicMuted(false);
    setCallState("off");
    // Whatever was still being said stays only if some of it had been written down
    setMessages((prev) => prev.filter((m) => m.text || m.files?.length || m.link).map((m) => (m.live ? { ...m, live: false } : m)));
    if (note) setVoiceNote(note);
  };
  endCallRef.current = endCall;

  // Opened from the robot, the welcome asks "talk or type?"; from the mic button they have already chosen to talk
  const startCall = async (askTalkOrType = false) => {
    if (callRef.current || openingCallRef.current) return;
    const copy = () => COPY[langRef.current];
    openingCallRef.current = true;
    endedByHandRef.current = false;
    closingAtRef.current = null;
    closingModeRef.current = false;
    setChatEnded(false);
    stopSpeaking();
    setVoiceNote("");
    setCallState("connecting");

    let start: CallStart | null = null;
    let heardAnything = false;
    let warnedSilent = false;
    let warnedEnding = false;
    const opened = Date.now();

    let call: Call;
    try {
      call = await openCall({
        connect: async () => {
          const res = await api.post("/api/chatbot/call", {
            sessionId: sessionIdRef.current || undefined,
            lang: "en",
            pageUrl: window.location.pathname,
            browser: browserId(),
          });
          start = res.data.data as CallStart;
          if (start.blocked) {
            blockChat(start.blockedFor);
            throw new DOMException("Blocked", "Blocked");
          }
          if (start.agent) throw new DOMException("The team has this chat", "Team");
          if (start.unavailable) throw new DOMException("No calls right now", "Unavailable");
          rememberChat(start.sessionId, start.lang);
          syncTeam(start);
          showHistory(start.history);
          return callSocketUrl(start.token);
        },
        onEvent: (event) => onCallEvent(event as unknown as CallEvent),
        onLevel: (level) => {
          if (micRingRef.current) micRingRef.current.style.transform = `scale(${1 + Math.min(level * 7, 0.9)})`;
          if (level > FAINT_LEVEL) heardAnything = true;
        },
        onClosed: () => {
          if (callRef.current) endCallRef.current(copy().callDropped);
        },
      }, { noiseCancel: noiseOnRef.current });
    } catch (error) {
      openingCallRef.current = false;
      setCallState("off");
      const name = (error as DOMException).name;
      if (name === "Blocked") setBlocked(true); // blockChat has set the countdown
      else if (name === "Team") setTeam(true); // no note: the visitor just carries on typing to the team
      else if (name === "NotAllowedError" || name === "SecurityError") setVoiceNote(copy().micDenied);
      else if (name === "NotFoundError") setVoiceNote(copy().micNotFound);
      else if (name === "NotReadableError") setVoiceNote(copy().micBusy);
      else {
        if (name !== "Unavailable") console.warn("[chatbot] voice call failed:", error);
        setVoiceNote(name === "Unavailable" ? copy().callUnavailable : copy().callFailed);
      }
      // Typing still works: the chat carries on without a call
      if (activeRef.current) void startChat();
      return;
    }
    openingCallRef.current = false;

    // The chat was closed while the browser was asking for permission: the mic must not stay on
    if (!activeRef.current || !start) {
      call.stop();
      void api.post("/api/chatbot/call/end", { sessionId: sessionIdRef.current }).catch(() => {});
      setCallState("off");
      return;
    }
    const { greeting, choiceGreeting, maxSeconds, knowsName, goodbye } = start as CallStart;
    if (goodbye?.en) goodbyeRef.current = goodbye;
    nameKnownRef.current = Boolean(knowsName);
    const rules = start as CallStart;
    if (rules.look) setLook(rules.look);
    holdMinutesRef.current = rules.holdMinutes || HOLD_MINUTES;
    holdAfterMsRef.current = typeof rules.holdAfterSeconds === "number" ? rules.holdAfterSeconds * 1000 : HOLD_AFTER_MS;
    idleMsRef.current = rules.idleSeconds ? rules.idleSeconds * 1000 : CALL_IDLE_MS;
    if (knowsName) markNameGiven();
    else if (knowsName === false) forgetNameGiven();
    nameAsksRef.current = 0;
    callRef.current = call;
    // (her video asked their name before the call was ready)
    if (nameAskedRef.current && !nameKnownRef.current) call.send({ type: "session.update", nameAsked: true });
    setCallState("on");
    lastActivityRef.current = Date.now();

    const tick = setInterval(() => {
      const now = Date.now();
      // No sound at all: the mic is probably muted or the wrong one
      if (!heardAnything && !warnedSilent && now - opened > MIC_SILENT_NOTE_MS) {
        warnedSilent = true;
        setVoiceNote(copy().micNoSpeech);
      }
      if (onHoldRef.current) {
        // On hold too long: the call ends
        if (now - holdSinceRef.current > holdMinutesRef.current * 60000) {
          endCall(copy().callHoldEnded(holdMinutesRef.current));
          return;
        }
      } else if (speakingRef.current || nameVideoRef.current) {
        // She is still talking (or her video is): their silence counts from when she stops
        lastActivityRef.current = now;
      } else if (!holdAfterMsRef.current) {
        // No hold by itself (admin set 0): a call nobody speaks in ends
        if (now - lastActivityRef.current > idleMsRef.current) {
          endCall(copy().callIdle);
          return;
        }
      } else if (now - lastActivityRef.current > holdAfterMsRef.current / 2) {
        // Nobody has said anything for a while: she asks once whether they are still there; then the call goes on hold
        if (askedStillThereRef.current || micMutedRef.current) toggleHoldRef.current();
        else {
          askedStillThereRef.current = true;
          lastActivityRef.current = now;
          sayInstead(copy().stillThere);
        }
      }
      // The backend ends the call at its time limit: finish politely before that
      if (!warnedEnding && now - opened > (maxSeconds - CALL_ENDING_WARNING_S) * 1000) {
        warnedEnding = true;
        sayInstead(copy().callEnding);
      }
    }, 1000);
    const goodbyeGuard = setInterval(() => {
      if (endAfterSpeechRef.current && !speakingRef.current && Date.now() - lastActivityRef.current > END_AFTER_GOODBYE_MS) endCall();
      if (closeAfterSpeechRef.current && !speakingRef.current && Date.now() - lastActivityRef.current > END_AFTER_GOODBYE_MS) startClosing();
    }, 2000);
    callCleanupRef.current = () => {
      clearInterval(tick);
      clearInterval(goodbyeGuard);
    };

    // Disha's video has asked their name: no welcome, the call only listens for it (its mic opens once she has finished,
    // so it doesn't take her voice for the visitor's)
    if (nameAskPendingRef.current || continuePendingRef.current) {
      const asked = continuePendingRef.current ? CONTINUE_TEXT : NAME_INTROS[nameIntroLangRef.current].text;
      nameAskPendingRef.current = false;
      continuePendingRef.current = false;
      choosingRef.current = false;
      void callPost("turn", { role: "assistant", text: asked, greeting: true }).catch(() => {});
      if (dishaAsking()) call.setMuted(true);
      return;
    }

    greetingNextRef.current = true;
    choosingRef.current = askTalkOrType && Boolean(choiceGreeting);
    call.say(choosingRef.current ? choiceGreeting || greeting : greeting);
  };

  const endCallByHand = () => {
    endedByHandRef.current = true;
    endCall();
  };

  const toggleMic = () => {
    const next = !micMuted;
    setMicMuted(next);
    if (!onHoldRef.current) callRef.current?.setMuted(next);
  };

  // Hold: she stops at once and the mic goes off. Resume: the mic as it was, and she picks up where they left off
  // (no new greeting)
  const toggleHold = () => {
    const call = callRef.current;
    if (!call) return;
    const next = !onHoldRef.current;
    onHoldRef.current = next;
    setOnHold(next);
    lastActivityRef.current = Date.now();
    askedStillThereRef.current = false;
    if (next) {
      holdSinceRef.current = Date.now();
      call.hold(true);
      call.setMuted(true);
    } else {
      call.setMuted(micMutedRef.current);
      call.hold(false);
      call.resume();
    }
  };
  toggleHoldRef.current = () => {
    if (callRef.current && !onHoldRef.current) toggleHold();
  };

  // Noise cancellation: a stricter gate on the mic (chatCall.ts). Works during a call too.
  const toggleNoise = () => {
    const next = !noiseOnRef.current;
    noiseOnRef.current = next;
    setNoiseOn(next);
    localStorage.setItem(NOISE_KEY, next ? "1" : "0");
    callRef.current?.setNoiseCancel(next);
  };

  // The goodbye was a little while ago: the chat ends, and can be resumed the same way it was going
  const finishChat = () => {
    resumeByVoiceRef.current = Boolean(callRef.current);
    endedByHandRef.current = true;
    stopSpeaking();
    endCall();
    closingAtRef.current = null;
    setChatEnded(true);
  };

  const resumeChat = () => {
    unlockVoice(); // this runs inside the click, so replies that arrive later can play
    audio();
    setChatEnded(false);
    if (resumeByVoiceRef.current && canTalk) void startCall();
    else void startChat();
  };

  const open = () => {
    unlockVoice(); // this runs inside the click, so replies that arrive later can play
    audio();
    setIsOpen(true);
    setIsMinimized(false);
    activeRef.current = true; // the welcome below is read out before the next render
    if (chatEnded) return; // it stays ended until the visitor resumes it
    // Until they have given their name: Disha's video call asks it, before anything else, each time the chat opens
    let leftAt = 0;
    try {
      leftAt = Number(localStorage.getItem(LEFT_AT_KEY) || 0);
    } catch {
      // not remembered
    }
    const welcomeBack = nameGivenRef.current && leftAt > 0 && Date.now() - leftAt > CONTINUE_AFTER_MS;
    if (!teamLiveRef.current && !nameVideoRef.current && (!nameGivenRef.current || welcomeBack)) {
      const kind = nameGivenRef.current ? "continue" : "name";
      introKindRef.current = kind;
      setIntroKind(kind);
      nameIntroLangRef.current = dishaLang();
      setNameIntroLang(nameIntroLangRef.current);
      if (kind === "continue") {
        continuePendingRef.current = true;
        try {
          localStorage.removeItem(LEFT_AT_KEY);
        } catch {
          // not remembered
        }
      } else nameAskPendingRef.current = true;
      nameVideoRef.current = true;
      nameAskedRef.current = false;
      setNameAskedId(null);
      setNameTaken(false);
      setNameVideoTime(0);
      setNameCallSeconds(0);
      setNameVideoMuted(false);
      setNameVideo(true);
    }
    if (canTalk && !endedByHandRef.current && !teamLiveRef.current) void startCall(true);
    else void startChat();
  };

  // Her question goes in the chat, once: asked again, it moves to the bottom instead of being added again
  const keepNameQuestion = () => {
    const id = ++idRef.current;
    const text = introKindRef.current === "continue" ? CONTINUE_TEXT : NAME_INTROS[nameIntroLangRef.current].text;
    setMessages((prev) => [...prev.filter((m) => !(m.from === "bot" && m.text === text)), { id, from: "bot", text, at: Date.now() }]);
    return id;
  };

  /* They chatted and then left (closed the chat, or left the page): remembered, so her "welcome back" video greets them
     when they open the chat again after a while */
  const chattedRef = useRef(false);
  chattedRef.current = messages.some((m) => m.from === "user");
  const rememberLeft = () => {
    if (!chattedRef.current || !nameGivenRef.current) return;
    try {
      localStorage.setItem(LEFT_AT_KEY, String(Date.now()));
    } catch {
      // not remembered
    }
  };
  const rememberLeftRef = useRef(rememberLeft);
  rememberLeftRef.current = rememberLeft;
  // (only once the chat has been open on this page: loading a page with the chat closed isn't leaving it)
  const openedHereRef = useRef(false);
  useEffect(() => {
    const leave = () => openedHereRef.current && rememberLeftRef.current();
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, []);
  useEffect(() => {
    if (isOpen) openedHereRef.current = true;
    else if (openedHereRef.current) rememberLeftRef.current();
  }, [isOpen]);

  /* She has asked their name: her video stays, held on her last frame with her question as the caption, until they give
     it. The box to type it in shows under her, and in a call the mic opens now (also after she has been heard again). */
  const holdNameVideo = () => {
    nameVideoElRef.current?.pause();
    if (!nameVideoRef.current) return;
    callRef.current?.setMuted(micMuted);
    if (nameAskedRef.current) return;
    // The chat already knows their name: she doesn't wait for it
    if (nameGivenRef.current) {
      finishNameVideo();
      return;
    }
    nameAskedRef.current = true;
    // The call takes their answer as their name (chatbot.pipeline.js: it thanks them at once, pipeline.name)
    callRef.current?.send({ type: "session.update", nameAsked: true });
    setNameAskedId(keepNameQuestion());
    // On a computer the box is ready to type in (on a phone the keyboard would jump up over her)
    if (!callRef.current && window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  };

  /* Her video call is over (they gave their name, it was skipped, or it couldn't play): her question stays in the chat
     as said, and in a call the mic is open for the conversation. Closed or minimised meanwhile: it just goes. */
  const finishNameVideo = (keepQuestion = true) => {
    if (!nameVideoRef.current) return;
    nameVideoRef.current = false;
    const asked = nameAskedRef.current; // her question is in the chat already
    nameAskedRef.current = false;
    callRef.current?.send({ type: "session.update", nameAsked: false });
    callRef.current?.setMuted(micMuted);
    const video = nameVideoElRef.current;
    let done = false;
    const land = () => {
      if (done) return;
      done = true;
      video?.pause();
      setNameVideo(false);
      setNameAskedId(null);
      setNameTaken(false);
      if (!keepQuestion) return;
      if (!asked) keepNameQuestion();
      setAvatarLanding(true);
      setTimeout(() => setAvatarLanding(false), 1000);
    };
    // The video stops on her smile, and she flies up into the profile picture in the header: her face shrinks into its
    // circle, so they see where she went
    const box = nameVideoBoxRef.current;
    const avatar = avatarRef.current;
    if (!keepQuestion || !box || !avatar || !video || stillMotion()) {
      land();
      return;
    }
    video.pause();
    const at = flightTo(box, avatar, video);
    const timing = { duration: 850, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" as const };
    const closing = box.animate(
      [
        { clipPath: at.full, opacity: 1 },
        { clipPath: at.small, opacity: 1, offset: 0.9 },
        { clipPath: at.small, opacity: 0 },
      ],
      timing
    );
    video.animate([{ transform: "none" }, { transform: at.inAvatar, offset: 0.9 }, { transform: at.inAvatar }], timing);
    closing.onfinish = land;
    setTimeout(land, 1300);
  };
  const finishNameVideoRef = useRef(finishNameVideo);

  useEffect(() => {
    openRef.current = open;
    finishChatRef.current = finishChat;
    finishNameVideoRef.current = finishNameVideo;
  });

  // Her video call opens out of the profile picture in the header: her face comes out of its circle to its place in the
  // video while the circle grows over the whole window (before the first paint, so the video never flashes in full)
  useLayoutEffect(() => {
    if (!nameVideo || isMinimized) return;
    const box = nameVideoBoxRef.current;
    const avatar = avatarRef.current;
    const video = nameVideoElRef.current;
    if (!box || !avatar || !video) return;
    const at = flightTo(box, avatar, video);
    const still = stillMotion();
    const timing = { duration: still ? 1 : 820, delay: still ? 0 : 260, easing: "cubic-bezier(.22,.9,.25,1)", fill: "both" as const };
    const opening = box.animate([{ clipPath: at.small }, { clipPath: at.full }], timing);
    const face = video.animate([{ transform: at.inAvatar }, { transform: "none" }], timing);
    // Done: no clipping or moving left (the window may be resized while she talks)
    opening.onfinish = () => {
      opening.cancel();
      face.cancel();
    };
    return () => {
      opening.cancel();
      face.cancel();
    };
    // Once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameVideo]);

  // Her video plays with its own voice (the chat was opened by a click, so the page may play sound); if the browser still
  // holds the sound back it plays silently, and a button lets them hear it
  useEffect(() => {
    if (!nameVideo) return;
    const video = nameVideoElRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      setNameVideoMuted(true);
      void video.play().catch(() => finishNameVideoRef.current());
    });
    return () => video.pause();
  }, [nameVideo]);

  // Minimised or closed during her video: it goes (no question is added to the chat; it comes again next time). The team
  // took the chat over, or it ended: she stops waiting for the name.
  useEffect(() => {
    if (!nameVideoRef.current) return;
    if (!isOpen || isMinimized) finishNameVideoRef.current(false);
    else if (teamLive || chatEnded) finishNameVideoRef.current();
  }, [isOpen, isMinimized, teamLive, chatEnded]);

  // Her call's clock keeps running while she waits for their name
  useEffect(() => {
    if (!nameVideo) return;
    const from = Date.now();
    const tick = setInterval(() => setNameCallSeconds((Date.now() - from) / 1000), 1000);
    return () => clearInterval(tick);
  }, [nameVideo]);

  // While she waits, the box to type in shows over the bottom of her video: her caption sits just above it
  useEffect(() => {
    const form = formRef.current;
    if (nameAskedId === null || !form) return;
    const watch = new ResizeObserver(() => setComposerHeight(form.offsetHeight));
    watch.observe(form);
    return () => watch.disconnect();
  }, [nameAskedId]);

  // They answered her NAME_TRIES times without a name and were replied to: she stops waiting, the chat carries on
  useEffect(() => {
    if (nameAskedId === null) return;
    const since = messages.filter((m) => m.id > nameAskedId);
    const last = since[since.length - 1];
    if (since.filter((m) => m.from === "user").length >= NAME_TRIES && last?.from === "bot" && !last.live) finishNameVideoRef.current();
  }, [messages, nameAskedId]);

  useEffect(() => {
    const timer = setInterval(() => {
      const at = closingAtRef.current;
      if (!at || Date.now() < at) return;
      // Still writing, or someone is still speaking: not yet
      if (inputRef.current?.value.trim() || speakingRef.current || visitorSpeakingRef.current) closingAtRef.current = Date.now() + 500;
      else finishChatRef.current();
    }, 500);
    return () => clearInterval(timer);
  }, []);

  /* This browser remembers they gave their name, but the chat it was given in may be gone since (deleted or closed in
     the admin): checked when the page loads, each time they come back to the tab and when the chat is closed — ahead of
     the next opening, so Disha's video comes at once then (not after a check), asking their name again */
  const checkNameGivenRef = useRef(() => {});
  checkNameGivenRef.current = () => {
    if (!nameGivenRef.current) return;
    const sessionId = sessionIdRef.current;
    if (!sessionId) {
      forgetNameGiven();
      return;
    }
    api
      .get(`/api/chatbot/updates?session=${encodeURIComponent(sessionId)}&since=${Date.now()}`)
      .then((res) => {
        if (res.data?.data?.knowsName === false && sessionIdRef.current === sessionId) forgetNameGiven();
      })
      .catch(() => undefined);
  };
  useEffect(() => {
    checkNameGivenRef.current();
    const back = () => document.visibilityState === "visible" && checkNameGivenRef.current();
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  useEffect(() => {
    if (!isOpen) checkNameGivenRef.current();
  }, [isOpen]);

  const openedAtOnceRef = useRef(false);
  useEffect(() => {
    if (!openAtOnce || openedAtOnceRef.current) return;
    openedAtOnceRef.current = true;
    open();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAtOnce]);

  /* ── A typed message ── */

  // During a call it goes into the same conversation, and the assistant answers in writing; the mic stays open
  const typeInCall = async (text: string) => {
    choosingRef.current = false;
    lastActivityRef.current = Date.now();
    askedStillThereRef.current = false;
    // Typed while on hold: the call carries on, with her answer to it
    if (onHoldRef.current && callRef.current) {
      onHoldRef.current = false;
      setOnHold(false);
      callRef.current.setMuted(micMutedRef.current);
      callRef.current.hold(false);
    }
    typedTurnRef.current = true;
    let finished = false;
    let named: { name: string; asks: boolean } | null = null;
    const askingName = nameAskedRef.current && !nameKnownRef.current; // Disha's video waits: the name is read first
    const bubbleId = isAbusive(text) ? null : userSay(text);
    try {
      const saved = await callPost<{ flagged?: boolean; say?: string; blocked?: boolean; blockedFor?: number; lang?: Lang; finished?: boolean; name?: string; asks?: boolean }>("turn", {
        role: "user",
        text,
        nameAsked: askingName || undefined,
      });
      finished = Boolean(saved.finished);
      if (saved.name) named = { name: saved.name, asks: Boolean(saved.asks) };
      if (saved.lang) {
        rememberChat("", saved.lang);
        rememberDishaLang(saved.lang);
      }
      if (saved.flagged) {
        if (bubbleId !== null) setMessages((prev) => prev.filter((m) => m.id !== bubbleId));
        onAbuse(saved);
        return;
      }
    } catch {
      // the conversation carries on even if this line isn't saved
    }
    const call = callRef.current;
    if (!call) return;
    if (speakingRef.current) {
      call.send({ type: "response.cancel" });
      call.send({ type: "output_audio_buffer.clear" });
    }
    call.send({ type: "conversation.item.create", item: { type: "message", role: "user", content: [{ type: "input_text", text }] } });
    if (finished) {
      lastVisitorWordsRef.current = text;
      goodbyeSaidRef.current = false;
      sayGoodbye();
      return;
    }
    if (named) {
      nameGivenInCall(named.name, text, named.asks);
      return;
    }
    // Typed during a call, the name still comes first
    if (!nameKnownRef.current && nameAsksRef.current < MAX_NAME_ASKS) {
      nameAsksRef.current += 1;
      call.send({ type: "response.create", response: { instructions: NAME_STEP, ...replyHow() } });
    } else {
      nameDone();
      call.send({ type: "response.create", response: replyHow() });
    }
  };

  // POST /api/chatbot/message/stream: `onText` gets her reply so far as it is written; resolves to the whole answer
  const streamReply = async (body: object, onText: (soFar: string) => void): Promise<ChatResponse> => {
    const res = await fetch(`${API_URL}/api/chatbot/message/stream`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok || !res.body) throw Object.assign(new Error((await res.json().catch(() => null))?.message || "The chat isn't available"), { status: res.status });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let cut = buffer.indexOf("\n\n");
      while (cut >= 0) {
        const line = buffer.slice(0, cut).trim();
        buffer = buffer.slice(cut + 2);
        cut = buffer.indexOf("\n\n");
        if (!line.startsWith("data:")) continue;
        let event: { text?: string; done?: ChatResponse; error?: string; status?: number };
        try {
          event = JSON.parse(line.slice(5));
        } catch {
          continue;
        }
        if (event.done) return event.done;
        if (event.error) throw Object.assign(new Error(event.error), { status: event.status || 500 });
        if (typeof event.text === "string") onText(event.text);
      }
    }
    throw new Error("The reply was cut off");
  };

  const sendToAssistant = async (text: string) => {
    // An abusive message is never shown in the chat; the backend counts it as a strike
    const bubbleId = isAbusive(text) ? null : userSay(text);
    await queueRef.current; // let a reply still being read out finish its queue first
    // With the team on the chat a person replies, whenever they do: no "typing..." from the assistant
    if (!teamLiveRef.current) setIsTyping(true);
    const body = { sessionId: sessionIdRef.current || undefined, text, lang: langRef.current, pageUrl: window.location.pathname, browser: browserId() };
    // Her reply shows as it is written (as in Moksha Voyage), in one bubble; Hindi in Roman letters while it comes
    let streamedId = 0;
    const showSoFar = (soFar: string) => {
      if (!aliveRef.current || !soFar.trim()) return;
      const shown = soFar;
      if (!streamedId) {
        const id = ++idRef.current;
        streamedId = id;
        setIsTyping(false);
        setMessages((prev) => [...prev, { id, from: "bot", text: shown, at: Date.now(), live: true }]);
        if (activeRef.current && !nameVideoRef.current) playIncoming();
      } else {
        const id = streamedId;
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: shown } : m)));
      }
    };
    try {
      let data: ChatResponse | null = null;
      try {
        data = await streamReply(body, showSoFar);
      } catch (error) {
        // (a server without the stream yet: the reply comes whole; any other failure isn't sent twice)
        if ((error as { status?: number }).status !== 404 || streamedId) throw error;
        const res = await api.post("/api/chatbot/message", body);
        data = res.data.data as ChatResponse;
      }
      applyResponse(data);
      // (their own message: Disha's videos come in its language next time)
      if (data.lang) rememberDishaLang(data.lang);
      setIsTyping(false);
      // The assistant found it abusive: take the visitor's message back out of the chat
      if (data.flagged && bubbleId !== null) setMessages((prev) => prev.filter((m) => m.id !== bubbleId));
      const replies = data.replies;
      if (streamedId && replies.length) {
        // The streamed bubble becomes her final reply (tidied, with its links and files); anything before it comes first
        const id = streamedId;
        const last = replies[replies.length - 1];
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...last, live: false } : m)));
        if (replies.length > 1) await botSay(replies.slice(0, -1));
        queueRef.current = queueRef.current.then(() => readOut(last));
        await queueRef.current;
      } else {
        if (streamedId) setMessages((prev) => prev.filter((m) => m.id !== streamedId));
        await botSay(replies);
      }
      if (data.end || data.replies.some((line) => botSaysGoodbye(line.text))) closingModeRef.current = true;
    } catch (error) {
      setIsTyping(false);
      if (streamedId) setMessages((prev) => prev.filter((m) => m.id !== streamedId));
      const tooMany = (error as { response?: { status?: number }; status?: number })?.response?.status === 429 || (error as { status?: number })?.status === 429;
      await botSay([{ text: tooMany ? (error as Error).message : COPY[langRef.current].offline }]);
    }
    if (closingModeRef.current) startClosing();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || blocked || (isTyping && !callRef.current)) return;
    setInput("");
    closingAtRef.current = null; // the count restarts after the reply to this
    // Typing in answer to "talk or type?" is the answer: the call ends and this goes to the typed chat
    // So is typing while the call is already handing over to typing
    if (callRef.current && (goingToTypingRef.current || (choosingRef.current && !WANTS_TO_TALK.test(text)))) {
      endedByHandRef.current = true;
      endCall();
      void callPostsRef.current.then(() => sendToAssistant(text)); // after what the call is still saving
      return;
    }
    if (callRef.current) void typeInCall(text);
    else void sendToAssistant(text);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    localStorage.setItem("dh_chat_muted", next ? "1" : "0");
    if (!next) playIncoming(); // turning the chime on plays it, so it's clear it works
  };

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    voiceOnRef.current = next;
    localStorage.setItem("dh_chat_voice_on", next ? "1" : "0");
    if (!next) stopSpeaking();
  };

  // Closing plays the shrink animation first
  const [closing, setClosing] = useState(false);
  const closeChat = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      setIsOpen(false);
    }, 300);
  };

  // "11:30 AM" under a bubble
  const timeOf = (at: number) => new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  // The visitor's message has been read once the assistant has replied after it (blue ticks)
  const seen = (index: number) => messages.slice(index + 1).some((m) => m.from !== "user");

  // Show the avatar only on the first of consecutive bot messages
  const showAvatar = (index: number) => messages[index].from !== "user" && (messages[index - 1]?.from !== messages[index].from || !!messages[index - 1]?.event);

  // Disha's video is waiting for their name: only the box to type it in shows, over her video
  const waitingForName = nameAskedId !== null && nameVideo;
  const placeholder = blocked ? t.blockedPlaceholder : teamLive ? t.teamPlaceholder : callState === "connecting" ? t.connecting : inCall ? (onHold ? t.onHoldHint(holdMinutesRef.current) : micMuted ? t.muted : speaking ? t.interruptHint : t.listening) : t.placeholder;

  const typingDots = ["#134698", "#3d6fd6", "#fd6e15"].map((color, i) => (
    <span key={color} className="dh-dot h-2 w-2 rounded-full" style={{ background: color, animationDelay: `${i * 0.16}s` }} />
  ));

  return (
    <>
      <style>{`
        @keyframes dhChatIn {
          0% { opacity: 0; transform: translate(18px, 36px) scale(.5); filter: blur(10px); border-radius: 48px; }
          55% { opacity: 1; filter: blur(0); }
          75% { transform: translate(0, -5px) scale(1.015); }
          100% { opacity: 1; transform: none; }
        }
        @keyframes dhHeadIn { from { opacity: 0; transform: translateY(-14px); } to { opacity: 1; transform: none; } }
        @keyframes dhBodyIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes dhMsgIn {
          0% { opacity: 0; transform: translateY(10px) scale(.9); }
          65% { opacity: 1; transform: translateY(-2px) scale(1.01); }
          100% { opacity: 1; transform: none; }
        }
        @keyframes dhDot { 0%, 60%, 100% { transform: translateY(0) scale(.85); opacity: .45; } 30% { transform: translateY(-5px) scale(1.1); opacity: 1; } }
        @keyframes dhTypingGlow { 0%, 100% { box-shadow: 0 4px 14px -6px rgba(10,43,94,.25), 0 0 0 0 rgba(19,70,152,.0); } 50% { box-shadow: 0 4px 14px -6px rgba(10,43,94,.25), 0 0 0 4px rgba(19,70,152,.07); } }
        .dh-typing { animation: dhTypingGlow 1.6s ease-in-out infinite; }
        .dh-chat-in { animation: dhChatIn .55s cubic-bezier(.2,.9,.25,1) both; transform-origin: bottom right; }
        .dh-land { animation: dhLand .9s cubic-bezier(.2,.9,.25,1) both; }
        @keyframes dhLand { 0% { transform: scale(1.25); box-shadow: 0 0 0 0 rgba(253,110,21,.85); } 55% { transform: scale(1); } 100% { transform: scale(1); box-shadow: 0 0 0 14px rgba(253,110,21,0); } }
        .dh-cap-in { animation: dhCapIn .25s ease-out both; }
        @keyframes dhCapIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        .dh-head-in { animation: dhHeadIn .45s .12s cubic-bezier(.2,.9,.3,1) both; }
        .dh-body-in { animation: dhBodyIn .45s .2s cubic-bezier(.2,.9,.3,1) both; }
        .dh-msg-in { animation: dhMsgIn .36s cubic-bezier(.2,.9,.3,1.2) both; transform-origin: bottom left; }
        .dh-msg-in.dh-mine { transform-origin: bottom right; }
        .dh-dot { animation: dhDot 1.2s infinite ease-in-out; }
        /* Opening and closing like a Mac app: the window zooms out of the button below it — small, soft and faded at
           first, then settling into place with a gentle spring — and back into it, quicker, when it closes */
        @keyframes dhGenieIn {
          0% { opacity: 0; transform: translate3d(0, 24px, 0) scale(.55); filter: blur(10px); border-radius: 40px; }
          55% { opacity: 1; filter: blur(0); }
          80% { transform: translate3d(0, -3px, 0) scale(1.008); }
          100% { opacity: 1; transform: none; filter: none; }
        }
        @keyframes dhGenieOut {
          0% { opacity: 1; transform: none; filter: none; }
          100% { opacity: 0; transform: translate3d(0, 28px, 0) scale(.5); filter: blur(8px); border-radius: 40px; }
        }
        .dh-genie-in { animation: dhGenieIn .5s cubic-bezier(.16,1,.3,1) backwards; transform-origin: 88% calc(100% + 64px); will-change: transform, opacity, filter; }
        .dh-genie-out { animation: dhGenieOut .3s cubic-bezier(.5,0,.75,0) forwards; transform-origin: 88% calc(100% + 64px); will-change: transform, opacity, filter; }
        @media (max-width: 639px) { .dh-genie-in, .dh-genie-out { transform-origin: 85% 100%; } }
        @media (prefers-reduced-motion: reduce) { .dh-genie-in, .dh-genie-out { animation-duration: .01s; } }
      `}</style>

      {/* Chat window */}
      {isOpen && (
        <>
          <section
            role="dialog"
            aria-label={`${t.title} chat`}
            // No copy, cut or paste in the chat (user asked 2026-12-07): nothing can be copied out of it, and messages are
            // typed, not pasted (or dropped) in; its text can't be selected either
            onCopy={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
            onPaste={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className={`${closing ? "dh-genie-out" : "dh-genie-in"} select-none [-webkit-touch-callout:none] fixed z-[1000] flex flex-col overflow-hidden bg-white shadow-[0_24px_60px_-12px_rgba(10,30,74,0.38),0_0_0_1px_rgba(10,30,74,0.06)] inset-x-2 bottom-2 rounded-[20px] sm:inset-x-auto sm:right-5 sm:bottom-[92px] sm:w-[392px] sm:rounded-[22px] ${
              isMinimized ? "" : "h-[82vh] sm:h-[560px] sm:max-h-[calc(100vh-120px)]"
            }`}
          >
            {/* Disha's video call (the first time the chat opens on a page): her video over the whole window, who she is at
                the top, her words as captions as she says them */}
            {nameVideo && !isMinimized && (
              <div ref={nameVideoBoxRef} className="absolute inset-0 z-[60] overflow-hidden bg-[#0A2050]">
                <video
                  ref={nameVideoElRef}
                  src={introKind === "continue" ? CONTINUE_VIDEO : NAME.video}
                  playsInline
                  preload="auto"
                  className="absolute inset-0 h-full w-full origin-top-left object-cover"
                  onTimeUpdate={(e) => {
                    const at = e.currentTarget.currentTime;
                    setNameVideoTime(at);
                    // (welcoming them back: once she has asked, she goes back into the profile picture)
                    if (introKind === "continue") {
                      if (at >= CONTINUE_ASKED_AT) finishNameVideo();
                    } else if (at >= NAME.askedAt) holdNameVideo();
                  }}
                  onEnded={() => (introKind === "continue" ? finishNameVideo() : holdNameVideo())}
                  onError={() => finishNameVideo()}
                />
                <div className="absolute inset-x-0 top-0 flex items-start gap-2.5 bg-gradient-to-b from-[#0A2050]/90 via-[#0A2050]/50 to-transparent px-4 pb-10 pt-3.5 text-white">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold leading-tight [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">Disha Mehra</p>
                    <p className="truncate text-[11px] font-semibold text-[#ffb37a] [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">Design House · Video call</p>
                    {/* Live, and for how long (as on Moksha Voyage): the clock goes on while she waits for their name */}
                    <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-[3px] font-mono text-[10px] font-bold tracking-[0.08em] tabular-nums backdrop-blur-sm">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef4444] opacity-70" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
                      </span>
                      LIVE · {callClock(nameCallSeconds)}
                    </span>
                  </div>
                  <button type="button" onClick={() => finishNameVideo()} className="shrink-0 cursor-pointer rounded-full bg-white/20 px-3 py-1 text-[12px] font-semibold text-white transition hover:bg-white/30">
                    Skip
                  </button>
                </div>
                {nameVideoMuted && (
                  <button
                    type="button"
                    onClick={() => {
                      const video = nameVideoElRef.current;
                      if (!video) return;
                      // Heard again while waiting: the call's mic is off until she has asked (holdNameVideo opens it)
                      if (nameAskedRef.current) callRef.current?.setMuted(true);
                      video.muted = false;
                      video.currentTime = 0;
                      setNameVideoMuted(false);
                      void video.play().catch(() => undefined);
                    }}
                    className="absolute left-1/2 top-[38%] -translate-x-1/2 cursor-pointer rounded-full bg-[#0A2050]/80 px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-lg"
                  >
                    🔊 Tap to hear
                  </button>
                )}
                {(() => {
                  const caption = "dh-cap-in absolute inset-x-5 rounded-[12px] bg-[#0A2050]/85 px-3 py-2 text-center text-[14px] font-semibold leading-snug shadow-[0_8px_18px_rgba(0,0,0,0.25)] backdrop-blur-sm";
                  // While she waits for the name, the box to type it in covers the bottom of her video: captions sit above it
                  const above = { bottom: nameAskedId === null ? 24 : composerHeight + 16 };
                  /* She has asked and waits: her question (or the reply to what they said since). Under it, what they answer as
                     they say or send it (their name, ticked once it is taken), or else how to give the name. */
                  if (nameAskedId !== null && nameVideoTime >= NAME.askedAt) {
                    const since = [...messages].reverse().filter((m) => m.id > nameAskedId && m.text);
                    const said = since.find((m) => m.from === "user");
                    // Once their name is taken, the reply thanking them waits for the chat: their name stays in view
                    const reply = since.find((m) => m.from === "bot" && !m.live && !(nameTaken && said && m.id > said.id));
                    const answer = said && (!reply || said.id > reply.id) ? said : undefined;
                    return (
                      <p key={reply?.id ?? "asked"} className={`${caption} text-white`} style={above}>
                        <span className="line-clamp-4">{reply ? reply.text : NAME.lines[1].map(([word]) => word).join(" ")}</span>
                        {answer ? (
                          <span key={answer.id} className="dh-cap-in mt-1.5 flex items-center justify-center gap-1.5 text-[15px] font-bold text-[#ffb67a]">
                            <span className="line-clamp-2">{answer.text}</span>
                            {nameTaken && <Check className="h-4 w-4 shrink-0 text-[#4ade80]" strokeWidth={3} aria-label="Name saved" />}
                          </span>
                        ) : (
                          !nameTaken && <span className="mt-1 block text-[12px] font-medium text-[#ffb67a]">{callState === "off" ? t.nameHintType : t.nameHintTalk}</span>
                        )}
                      </p>
                    );
                  }
                  const lines = introKind === "continue" ? CONTINUE_LINES : NAME.lines;
                  const askedAt = introKind === "continue" ? CONTINUE_ASKED_AT : NAME.askedAt;
                  const line = lines.find((words, i) => nameVideoTime >= words[0][1] - 0.15 && nameVideoTime < (lines[i + 1]?.[0][1] ?? askedAt + 1) - 0.15);
                  // The word she is saying now (the last one she has started) in orange, those before it in white
                  const now = line ? line.reduce((latest, [, at], i) => (nameVideoTime >= at ? i : latest), -1) : -1;
                  return line ? (
                    <p key={line[0][1]} className={`${caption} text-white/50`} style={above}>
                      {line.map(([word, at], i) => (
                        <span key={at} className={i === now ? "text-[#ffb67a]" : nameVideoTime >= at ? "text-white" : undefined}>
                          {word}{" "}
                        </span>
                      ))}
                    </p>
                  ) : null;
                })()}
              </div>
            )}

            {/* Header */}
            <header className="dh-head-in relative z-10 flex shrink-0 items-center gap-2.5 px-4 pt-3.5 pb-2.5" style={HEADER_BACKDROP}>
              <div className="relative shrink-0">
                <span
                  ref={avatarRef}
                  className={`flex h-[46px] w-[46px] items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-[#fd6e15]/70 ${avatarLanding ? "dh-land" : ""}`}
                >
                  {/* Disha, the assistant: her video call opens out of this picture and goes back into it */}
                  <Image src={botAvatar} alt="Disha" width={46} height={46} unoptimized={Boolean(look?.avatar)} className="h-full w-full object-cover" />
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5" title={t.online}>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-60" />
                  <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#22c55e]" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                  <p className="truncate text-[16px] font-bold leading-tight text-white">{teamLive ? t.teamTitle : look?.name || t.title}</p>
                  {/* Total time in this conversation (minutes : seconds) */}
                  <span
                    title={t.talkTime}
                    aria-label={`${t.talkTime}: ${asTalkTime(talkMs)}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#86efac] tabular-nums ring-1 ring-white/10"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden="true">
                      <circle cx="12" cy="13" r="8" />
                      <path d="M12 9v4l2.5 2.5M9.5 2.5h5" />
                    </svg>
                    {asTalkTime(talkMs)}
                  </span>
                </div>
                <p className={`truncate text-[11px] ${(isTyping && !inCall) || teamLive ? "font-semibold text-[#86efac]" : "text-white/80"}`}>
                  {teamLive ? t.teamSubtitle : onHold && inCall ? t.onHold : isTyping && !inCall ? t.typing : t.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => setIsMinimized((v) => !v)} aria-label="Minimise chat" className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/25 cursor-pointer">
                  <Minus className="h-4 w-4" />
                </button>
                <button type="button" onClick={closeChat} aria-label="Close chat" className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/25 hover:rotate-90 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* The header's curved foot, with the brand's orange line along it */}
              {!isMinimized && (
                <svg aria-hidden="true" viewBox="0 0 400 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-full -mt-px h-[18px] w-full">
                  <defs>
                    <linearGradient id="dhHeadFoot" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#0A2050" />
                      <stop offset="0.55" stopColor="#0F2F6B" />
                      <stop offset="1" stopColor="#1a4fa8" />
                    </linearGradient>
                  </defs>
                  <path d="M0 0H400V7C300 22 130 -1 0 15Z" fill="url(#dhHeadFoot)" />
                  <path d="M0 15C130 -1 300 22 400 7" fill="none" stroke="#fd6e15" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                </svg>
              )}
            </header>

            {!isMinimized && (
              <>
                {/* Messages */}
                {/* Wireframe city sketch behind the messages; it stays put while the messages scroll */}
                <div
                  ref={scrollRef}
                  data-lenis-prevent
                  className="dh-body-in relative flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3.5 pt-7 pb-7"
                  style={BACKDROPS[look?.background || "default"] || CHAT_BACKDROP}
                >

                  <div className="relative space-y-2.5">
                    {messages.map((m, i) =>
                      m.event ? (
                        // The team joined or left the chat
                        <div key={m.id} className="dh-msg-in flex justify-center py-1">
                          <span className="flex items-center gap-1.5 rounded-full bg-[#fff1e6] px-3 py-1 text-center text-[11.5px] font-semibold text-[#b84a08] shadow-[0_1px_3px_rgba(10,30,74,0.08)] ring-1 ring-[#fd6e15]/25">
                            <Headset className="h-3.5 w-3.5 shrink-0" />
                            {m.event === "joined" ? t.teamJoined : t.teamLeft}
                          </span>
                        </div>
                      ) : m.from === "agent" ? (
                        // A message from someone on the team
                        <div key={m.id} className="dh-msg-in flex items-start gap-2">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fd7a26] to-[#e85a05] text-white shadow-sm ${showAvatar(i) ? "" : "invisible"}`}>
                            <Headset className="h-[18px] w-[18px]" />
                          </span>
                          <div className="min-w-0 max-w-[82%]">
                            {showAvatar(i) && <p className="mb-0.5 pl-1 text-[10.5px] font-bold text-[#e85a05]">{t.teamName}</p>}
                            <div className={`rounded-[16px] border border-[#fd6e15]/25 bg-[#fff6ef] px-3.5 py-2.5 text-[13.5px] leading-[1.5] text-[#1f2d44] shadow-[0_1px_3px_rgba(10,30,74,0.10)] ${showAvatar(i) ? "rounded-tl-[4px]" : ""}`}>
                              {m.files?.map((file) =>
                                isPhoto(file) ? (
                                  <a key={file.href} href={fileUrl(file.href)} target="_blank" rel="noopener noreferrer" className="mb-2 block overflow-hidden rounded-xl last:mb-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={fileUrl(file.href)} alt={file.label} className="max-h-[220px] w-full object-cover" />
                                  </a>
                                ) : (
                                  <a
                                    key={file.href}
                                    href={fileUrl(file.href)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download
                                    className="mb-2 flex items-center gap-2 rounded-xl border border-[#fd6e15]/40 bg-white px-3 py-2 text-[12.5px] font-semibold text-[#b84a08] transition last:mb-0 hover:bg-[#ffecdf]"
                                  >
                                    <Download className="h-4 w-4 shrink-0" />
                                    <span className="min-w-0 break-words">{file.label}</span>
                                  </a>
                                )
                              )}
                              {m.text && <p className="whitespace-pre-line">{m.text}</p>}
                            </div>
                            {m.at && <p className="mt-1 pl-1 text-[10px] text-[#8a97ad]">{timeOf(m.at)}</p>}
                          </div>
                        </div>
                      ) : m.from === "bot" ? (
                        <div key={m.id} className="dh-msg-in flex items-start gap-2">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-[#fd6e15]/40 shadow-sm ${showAvatar(i) ? "" : "invisible"}`}>
                            <Image src={botAvatar} alt="" width={36} height={36} unoptimized={Boolean(look?.avatar)} className="h-full w-full object-cover" />
                          </span>
                          <div className="min-w-0 max-w-[82%]">
                            <div className={`relative rounded-[18px] bg-white px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-[#1f2d44] shadow-[0_3px_10px_-4px_rgba(10,43,94,0.22)] ring-1 ring-[#e4eaf4] ${showAvatar(i) ? "rounded-tl-[5px]" : ""}`}>
                              {m.title && <p className="font-bold text-[#0A2B5E]">{m.title}</p>}
                              {m.text && <p className="whitespace-pre-line">{m.text}</p>}
                              {m.live && !m.text && <span className="flex items-center gap-1.5 py-1">{typingDots}</span>}
                              {m.link && (
                                <Link href={m.link.href} className={`${m.text ? "mt-2 " : ""}inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#fd6e15] hover:underline`}>
                                  {m.link.label} →
                                </Link>
                              )}
                              {m.files?.map((file) => (
                                <a
                                  key={file.href}
                                  href={fileUrl(file.href)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download
                                  className="mt-2 first:mt-0 flex items-center gap-2 rounded-xl border border-[#fd6e15]/40 bg-[#fff6ef] px-3 py-2 text-[12.5px] font-semibold text-[#b84a08] transition hover:bg-[#ffecdf]"
                                >
                                  <Download className="h-4 w-4 shrink-0" />
                                  <span className="min-w-0">{file.label}</span>
                                </a>
                              ))}
                            </div>
                            {m.at && <p className="mt-1 pl-1 text-[10px] text-[#8a97ad]">{timeOf(m.at)}</p>}
                          </div>
                        </div>
                      ) : m.live ? (
                        // What the visitor is saying, live
                        <div key={m.id} className="dh-msg-in flex justify-end" aria-live="polite">
                          <p className="max-w-[80%] whitespace-pre-line rounded-[16px] rounded-tr-[6px] border border-dashed border-[#134698]/60 bg-white px-3.5 py-2.5 text-[13.5px] leading-[1.5] text-[#0A2B5E] shadow-[0_2px_6px_rgba(10,43,94,0.12)]">
                            <Mic className="-mt-0.5 mr-1.5 inline h-3.5 w-3.5 animate-pulse text-red-500" />
                            {m.text || <span className="italic text-[#8a97ad]">{t.listening}</span>}
                          </p>
                        </div>
                      ) : (
                        <div key={m.id} className="dh-msg-in dh-mine flex flex-col items-end">
                          <p className="max-w-[80%] whitespace-pre-line rounded-[18px] rounded-tr-[5px] bg-gradient-to-br from-[#1d5bc4] via-[#134698] to-[#0A2B5E] px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-white shadow-[0_6px_14px_-6px_rgba(10,43,94,0.55)]">
                            {m.text}
                          </p>
                          {m.at && (
                            <span className="mt-1 flex items-center gap-1 pr-1 text-[10px] text-[#8a97ad]">
                              {timeOf(m.at)}
                              <svg viewBox="0 0 24 24" fill="none" stroke={seen(i) ? "#2f80ed" : "#9aa6b8"} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-label={seen(i) ? "Seen" : "Sent"}>
                                <path d="M2 12.5l4.5 4.5L15 8.5M10 16l1 1 8.5-8.5" />
                              </svg>
                            </span>
                          )}
                        </div>
                      )
                    )}

                    {(isTyping || callState === "connecting") && (
                      <div className="dh-msg-in flex items-center gap-2" aria-live="polite" aria-label="DH Assist is typing">
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-[#fd6e15]/40 shadow-sm ${messages[messages.length - 1]?.from === "bot" ? "invisible" : ""}`}>
                          <Image src={botAvatar} alt="" width={36} height={36} unoptimized={Boolean(look?.avatar)} className="h-full w-full object-cover" />
                        </span>
                        <span className="dh-typing flex items-center gap-1.5 rounded-[18px] rounded-tl-[6px] bg-white px-4 py-3 ring-1 ring-[#e4eaf4]">{typingDots}</span>
                      </div>
                    )}

                    {/* The call is on hold: a one-line note under the last message, with a small ▶ that carries the call on */}
                    {onHold && inCall && (
                      <div role="status" className="dh-msg-in flex items-center gap-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-[#fd6e15]/40 shadow-sm">
                          <Image src={botAvatar} alt="" width={36} height={36} unoptimized={Boolean(look?.avatar)} className="h-full w-full object-cover" />
                        </span>
                        <div className="flex min-w-0 max-w-[82%] items-center gap-2 rounded-[16px] rounded-tl-[6px] border border-[#fd6e15]/40 bg-[#fff4ec] py-1.5 pl-3 pr-1.5 shadow-[0_1px_3px_rgba(10,30,74,0.10)]">
                          <p className="text-[12.5px] font-medium leading-snug text-[#0A2B5E]">{t.holdNote}</p>
                          <button
                            type="button"
                            onClick={toggleHold}
                            title={t.callResume}
                            aria-label={t.callResume}
                            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#134698] text-white transition hover:bg-[#0f3a80]"
                          >
                            <Play className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Input */}
                {chatEnded && (
                  <div className="relative z-10 -mt-4 flex shrink-0 items-center justify-between gap-3 rounded-t-[26px] bg-white px-4 pt-4 pb-3 shadow-[0_-12px_28px_-16px_rgba(10,43,94,0.45)]">
                    <span className="text-[13px] font-semibold text-[#0A2B5E]">{t.chatEnded}</span>
                    <button type="button" onClick={resumeChat} className="shrink-0 cursor-pointer rounded-full bg-[#134698] px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#0f3a80]">
                      {t.resume}
                    </button>
                  </div>
                )}
                {/* While Disha's video waits for their name, only the input stays, over the bottom of her video, to type it in;
                    otherwise a white panel with a rounded top, lifted over the messages */}
                <form
                  ref={formRef}
                  onSubmit={onSubmit}
                  className={`relative shrink-0 px-3.5 ${chatEnded ? "hidden" : ""} ${
                    waitingForName
                      ? "z-[61] bg-transparent pt-2 pb-3.5"
                      : "z-10 -mt-4 rounded-t-[26px] bg-white pt-3 pb-2 shadow-[0_-12px_28px_-16px_rgba(10,43,94,0.45)] before:pointer-events-none before:absolute before:inset-x-12 before:top-0 before:h-[2px] before:rounded-full before:bg-gradient-to-r before:from-transparent before:via-[#fd6e15]/70 before:to-transparent"
                  }`}
                >
                  {/* Noise cancellation for calls: on by default */}
                  {canTalk && !waitingForName && (
                    <div className="mb-2 flex items-center justify-between gap-2 rounded-full bg-[#f4f7fc] py-1 pl-3 pr-1 ring-1 ring-[#e4eaf4]">
                      <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-[#0A2B5E]" title={noiseOn ? t.noiseOnHint : t.noiseOffHint}>
                        <AudioLines className={`h-3.5 w-3.5 shrink-0 ${noiseOn ? "text-[#fd6e15]" : "text-[#8a97ad]"}`} />
                        <span className="truncate">{t.noise}</span>
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={noiseOn}
                        aria-label={t.noise}
                        title={noiseOn ? t.noiseOnHint : t.noiseOffHint}
                        onClick={toggleNoise}
                        className={`relative flex h-[22px] w-[52px] shrink-0 items-center rounded-full px-1 text-[9px] font-bold transition cursor-pointer ${noiseOn ? "bg-[#fd6e15] text-white" : "bg-slate-200 text-slate-500"}`}
                      >
                        <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow transition-all ${noiseOn ? "left-[33px]" : "left-[3px]"}`} />
                        <span className={noiseOn ? "pl-0.5" : "ml-auto pr-0.5"}>{noiseOn ? "ON" : "OFF"}</span>
                      </button>
                    </div>
                  )}
                  {blocked && (
                    <div role="status" aria-live="polite" className="mb-2 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2">
                      <Ban className="h-4 w-4 shrink-0 text-red-500" />
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="text-[11.5px] font-semibold text-red-700">{t.blockedNote}</p>
                        <p className="text-[10.5px] text-red-600/80">{blockedTill === null ? t.blockedByTeam : t.blockedOpensIn}</p>
                      </div>
                      {blockedTill !== null && (
                        <span className="shrink-0 rounded-lg bg-red-500 px-2 py-1 font-mono text-[13px] font-bold tabular-nums text-white">
                          {countdown(blockedTill - clock)}
                        </span>
                      )}
                    </div>
                  )}
                  <div
                    className={`flex items-center gap-1.5 rounded-full border bg-white py-1.5 pl-4 pr-1.5 shadow-[0_8px_20px_-12px_rgba(10,43,94,0.45)] transition-shadow focus-within:shadow-[0_0_0_4px_rgba(19,70,152,0.08),0_8px_20px_-12px_rgba(10,43,94,0.45)] ${
                      inputIsAbusive
                        ? "border-red-500 ring-2 ring-red-200"
                        : inCall && !micMuted
                          ? "border-red-400 ring-2 ring-red-100"
                          : "border-[#d5deee] focus-within:border-[#134698]"
                    } ${blocked ? "opacity-60" : ""}`}
                  >
                    <input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={placeholder}
                      disabled={blocked}
                      aria-invalid={inputIsAbusive}
                      maxLength={1000}
                      className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[#1f2d44] outline-none placeholder:text-[#8a97ad]"
                      aria-label={t.placeholder}
                    />
                    {inCall ? (
                      <>
                        {/* During a call: mute your mic (the ring grows with the sound it is picking up), or end the call */}
                        <button
                          type="button"
                          onClick={toggleMic}
                          title={micMuted ? t.callUnmute : t.callMute}
                          aria-label={micMuted ? t.callUnmute : t.callMute}
                          aria-pressed={micMuted}
                          className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${micMuted ? "bg-slate-100 text-slate-500 hover:bg-slate-200" : "bg-[#eef3fb] text-[#134698] hover:bg-[#dfe8f7]"}`}
                        >
                          {!micMuted && <span ref={micRingRef} className="absolute inset-0 rounded-full bg-[#134698]/20 transition-transform duration-100" />}
                          {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="relative h-4 w-4" />}
                        </button>
                        {/* Hold / Resume: she stops and the mic goes off; Resume carries on where they left off */}
                        <button
                          type="button"
                          onClick={toggleHold}
                          title={onHold ? t.callResume : t.callHold}
                          aria-label={onHold ? t.callResume : t.callHold}
                          aria-pressed={onHold}
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${onHold ? "bg-[#134698] text-white hover:bg-[#0f3a80]" : "bg-[#eef3fb] text-[#134698] hover:bg-[#dfe8f7]"}`}
                        >
                          {onHold ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={endCallByHand}
                          title={t.callEnd}
                          aria-label={t.callEnd}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600 cursor-pointer"
                        >
                          <PhoneOff className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        {/* No call: the replies can be read out, and the mic starts a call (hidden where the page can't, e.g. a non-https address) */}
                        <button
                          type="button"
                          onClick={toggleVoice}
                          title={voiceOn ? t.voiceOn : t.voiceOff}
                          aria-label={voiceOn ? t.voiceOn : t.voiceOff}
                          aria-pressed={voiceOn}
                          className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${
                            voiceOn ? "bg-[#eef3fb] text-[#134698] hover:bg-[#dfe8f7]" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          }`}
                        >
                          {voiceOn && speaking && <span className="absolute inset-0 animate-ping rounded-full bg-[#134698]/25" />}
                          {voiceOn ? <Volume2 className="relative h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                        </button>
                        {canTalk && !teamLive && (
                          <button
                            type="button"
                            onClick={() => void startCall()}
                            disabled={blocked || callState === "connecting"}
                            title={t.callStart}
                            aria-label={t.callStart}
                            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#134698] transition hover:bg-[#eef3fb] disabled:opacity-40 cursor-pointer"
                          >
                            <Mic className="h-4 w-4" />
                          </button>
                        )}
                      </>
                    )}
                    <button
                      type="submit"
                      disabled={!input.trim() || (isTyping && !inCall) || blocked}
                      aria-label="Send"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff8a3d] to-[#e85a05] text-white shadow-[0_6px_14px_-6px_rgba(232,90,5,0.8)] transition hover:scale-105 hover:brightness-105 disabled:from-[#fdc8a4] disabled:to-[#fdb98f] disabled:shadow-none disabled:hover:scale-100 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5 -translate-x-px translate-y-px" />
                    </button>
                  </div>
                  {inputIsAbusive && (
                    <p role="alert" className={`mt-1 text-center text-[11px] font-semibold text-red-600 ${waitingForName ? "rounded-lg bg-white/95 px-2 py-1" : ""}`}>
                      {t.abuseHint}
                    </p>
                  )}
                  {!inputIsAbusive && voiceNote && (
                    <p role="status" className={`mt-1 text-center text-[11px] font-semibold text-[#b45309] ${waitingForName ? "rounded-lg bg-white/95 px-2 py-1" : ""}`}>
                      {voiceNote}
                    </p>
                  )}
                  <div className={`mt-1.5 flex items-center justify-center gap-1.5 text-[10.5px] text-[#7a879c] ${waitingForName ? "hidden" : ""}`}>
                    {teamLive ? (
                      <span>{t.teamFooter}</span>
                    ) : (
                      <span className="whitespace-nowrap" title={t.privacy}>
                        {t.footer} <span className="font-bold text-[#0A2B5E]">Design House</span>
                        <span className="font-semibold text-[#fd6e15]"> India</span>
                      </span>
                    )}
                    {/* Notification chime on/off (remembered in this browser) */}
                    <button
                      type="button"
                      onClick={toggleMute}
                      title={muted ? t.soundOff : t.soundOn}
                      aria-label={muted ? t.soundOff : t.soundOn}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[#134698] transition hover:bg-[#eef3fb] cursor-pointer"
                    >
                      {muted ? <BellOff className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>

          {/* Round close button where the robot was (desktop), like the reference */}
          <button
            type="button"
            onClick={closeChat}
            aria-label="Close chat"
            className="dh-chat-in fixed bottom-5 right-6 z-[1000] hidden h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#134698] to-[#0A2050] text-white shadow-[0_8px_20px_rgba(10,43,94,0.35)] transition hover:scale-105 sm:flex cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
        </>
      )}
    </>
  );
};

export default EnhancedChatbot;
