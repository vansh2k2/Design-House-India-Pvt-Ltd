"use client";

import { useEffect, useRef, useState } from "react";

import { checkedDishaLang, type DishaLang } from "@/lib/dishaLang";

import "./DishaVideoBot.css";

/* Disha in the corner (in place of the robot), as Saumya on the Moksha Voyage site: her video (public/englishsubt.mp4,
   in English since 5 Dec 2026; her background taken out: englishsubt-alpha.webm, VP9 with transparency), saying who she
   is and asking the visitor to talk to her, her words as subtitles (each word lights up as she says it) and a "Chat
   here" button under her. Safari can't show a see-through WebM, so there she stands in a small card
   (englishsubt-card.mp4). She speaks once until the page is reloaded (remembered in sessionStorage, as the menu's
   links load each page afresh), with her voice: at once if the browser lets the page play sound, else from the
   visitor's first tap or key anywhere (until then she stands still). After that she stays, smiling, on every other
   page, and a click opens the chat.
   In English the first time; after that in the language the visitor last talked in (lib/dishaLang): Hindi is her
   earlier video (designintro*), subtitles in Devanagari. */
type Line = { end: number; words: [string, number][] };

/* What she says, each word with the second she starts it, a line at a time, in English. (Timed from the video: its
   words as speech recognition heard them.) */
const LINES_EN: Line[] = [
  { end: 2.64, words: [["Hello,", 1.12], ["and", 1.84], ["a", 1.92], ["warm", 2.08], ["welcome", 2.32], ["to", 2.56]] },
  { end: 5.28, words: [["Design", 2.64], ["House", 3.04], ["India", 3.28], ["Private", 3.68], ["Limited.", 4.08]] },
  { end: 6.64, words: [["I'm", 5.28], ["Disha", 5.68], ["Mehra.", 6.0]] },
  { end: 7.68, words: [["When", 6.64], ["you're", 6.88], ["ready", 7.12], ["to", 7.28], ["speak", 7.44]] },
  { end: 8.4, words: [["with", 7.68], ["me,", 7.84], ["please", 8.24]] },
  { end: 9.6, words: [["click", 8.4], ["the", 8.64], ["button", 8.8], ["below.", 9.04]] },
];
/* In Hindi (timed from the video: its words, fitted to its own pauses) */
const LINES_HI: Line[] = [
  { end: 2.08, words: [["डिज़ाइन", 0.25], ["हाउस", 0.69], ["इंडिया", 1.01], ["प्राइवेट", 1.29], ["लिमिटेड", 1.62]] },
  { end: 3.93, words: [["में", 2.08], ["आपका", 2.31], ["हार्दिक", 2.6], ["स्वागत", 2.99], ["है।", 3.34]] },
  { end: 5.25, words: [["मैं", 3.93], ["दिशा", 4.25], ["मेहरा", 4.42], ["हूँ।", 4.61]] },
  { end: 7.0, words: [["मुझसे", 5.25], ["बातचीत", 5.65], ["शुरू", 6.09], ["करने", 6.34], ["के", 6.65], ["लिए,", 6.82]] },
  { end: 8.47, words: [["कृपया", 7.0], ["नीचे", 7.4], ["दिए", 7.76], ["गए", 7.99], ["बटन", 8.13]] },
  { end: 9.6, words: [["पर", 8.47], ["क्लिक", 8.67], ["करें।", 8.95]] },
];

const VERSIONS: Record<DishaLang, { alpha: string; card: string; posterAlpha: string; posterCard: string; lines: Line[] }> = {
  en: {
    alpha: "/englishsubt-alpha.webm",
    card: "/englishsubt-card.mp4",
    posterAlpha: "/englishsubt-alpha-poster.webp",
    posterCard: "/englishsubt-poster.webp",
    lines: LINES_EN,
  },
  hi: {
    alpha: "/designintro-alpha.webm",
    card: "/designintro-card.mp4",
    posterAlpha: "/designintro-alpha-poster.webp",
    posterCard: "/designintro-poster.webp",
    lines: LINES_HI,
  },
};
// After: the video held here, smiling, until the page is reloaded (both videos)
const SMILE_AT = 9.6;
const GESTURES = ["pointerdown", "keydown", "touchend"] as const;
const SPOKEN_KEY = "dh_disha_intro_spoken";

// She speaks once until the page is reloaded, whichever pages are opened in between
let spoken = false;
let checked = false;

/** The page was reloaded (F5 / the reload button), not opened from a link */
const isReload = () => {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return nav?.type === "reload";
};

const hasSpoken = (): boolean => {
  if (spoken) return true;
  if (typeof window === "undefined") return false;
  if (!checked) {
    checked = true;
    try {
      // A reload: she speaks again; another page: she has spoken already
      if (isReload()) sessionStorage.removeItem(SPOKEN_KEY);
      else spoken = sessionStorage.getItem(SPOKEN_KEY) === "1";
    } catch {
      // storage unavailable: fall back to the in-memory flag
    }
  }
  return spoken;
};

const markSpoken = () => {
  spoken = true;
  checked = true;
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(SPOKEN_KEY, "1");
  } catch {
    // storage unavailable
  }
};

/** Safari (and every iPhone browser) can't show a WebM with transparency */
const seeThroughVideo = () => {
  const ua = navigator.userAgent;
  const apple = /iP(hone|ad|od)/.test(ua) || (/^((?!chrome|chromium|android|edg|crios|fxios).)*safari/i.test(ua) && !/chrome/i.test(ua));
  return !apple && document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
};

export default function DishaVideoBot({ hidden, onOpen }: { hidden: boolean; onOpen: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  // Safari: in a small card, as there is no see-through video there
  const [card, setCard] = useState(false);
  // English, or Hindi if the visitor last talked in Hindi in their chat on this browser (once checked)
  const [lang, setLang] = useState<DishaLang | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // ✕ pressed: gone for this visit (back when the page is reloaded)
  const [dismissed, setDismissed] = useState(false);
  // "idle": still, waiting to speak; "speaking"; "done": she has said it, and stands smiling
  const [phase, setPhase] = useState<"idle" | "speaking" | "done">(spoken ? "done" : "idle");
  const phaseRef = useRef(phase);
  // The browser held her voice back: a tap anywhere starts her, heard
  const [silent, setSilent] = useState(false);
  const [time, setTime] = useState(0);

  const setPhaseBoth = (next: "idle" | "speaking" | "done") => {
    phaseRef.current = next;
    setPhase(next);
  };

  // Her video: asked for at once, so she speaks as soon as the page is there (it waited for the page to go idle, up to
  // 2.5 s, and she started late). If she already spoke on an earlier page, skip straight to smiling.
  useEffect(() => {
    if (hasSpoken()) {
      setPhaseBoth("done");
    }
    setCard(!seeThroughVideo());
    setLoad(true);
    // (Hindi only while their chat still exists: asked of the server first, briefly)
    void checkedDishaLang().then(setLang);
  }, []);

  /** She stands smiling, silent and still */
  const rest = () => {
    setPhaseBoth("done");
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.muted = true;
    video.currentTime = SMILE_AT;
  };

  /** She says it from the start, with her voice; if the browser won't play sound yet, she waits for a tap */
  const speak = () => {
    if (hasSpoken()) {
      setSilent(false);
      rest();
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    setPhaseBoth("speaking");
    setSilent(false);
    video.play().then(
      () => {
        markSpoken();
      },
      () => {
        setPhaseBoth("idle");
        setSilent(true);
        video.muted = true;
        video.pause();
        video.currentTime = 0.1;
      }
    );
  };

  const onReady = () => {
    if (ready) return;
    setReady(true);
    if (hasSpoken()) rest();
    else if (!hidden && document.visibilityState === "visible") speak();
  };

  // Opened in a background tab: she speaks when the tab is shown
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      if (hasSpoken()) {
        setSilent(false);
        rest();
      } else if (ready && !hidden && phaseRef.current === "idle" && !silent) {
        speak();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, hidden, silent]);

  // She speaks from the visitor's first tap or key anywhere (when the browser held her voice back)
  useEffect(() => {
    if (!silent) return;
    const cleanup = () => GESTURES.forEach((type) => window.removeEventListener(type, tap, { capture: true }));
    const tap = (e: Event) => {
      // Her own buttons and links opening another page/tab do their own thing
      if ((e.target as Element)?.closest?.(".dv-actions, .dv-stage, .dv-close, a[target='_blank']")) return;
      cleanup();
      if (hasSpoken()) {
        setSilent(false);
        rest();
        return;
      }
      speak();
    };
    GESTURES.forEach((type) => window.addEventListener(type, tap, { capture: true }));
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [silent]);

  // The chat opened: she stops talking (the chat has her voice now); back from it, she stands smiling
  useEffect(() => {
    if (!ready || !hidden) return;
    markSpoken();
    setSilent(false);
    rest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, ready]);

  const open = () => {
    markSpoken();
    setSilent(false);
    rest();
    onOpen();
  };

  const onTime = () => {
    const video = videoRef.current;
    if (video && phaseRef.current === "speaking") setTime(video.currentTime);
  };

  if (dismissed) return null;

  const version = VERSIONS[lang ?? "en"];
  const line = phase === "speaking" ? version.lines.find((l) => time < l.end && time >= l.words[0][1] - 0.15) : undefined;

  return (
    <div
      className={`dv-bot ${ready ? "dv-ready" : ""} ${failed ? "dv-failed" : ""} ${hidden ? "dv-hidden" : ""} ${card ? "dv-card" : ""}`}
      aria-hidden={hidden || undefined}
    >
      <button type="button" className="dv-stage" onClick={open} tabIndex={hidden ? -1 : 0} aria-label="Talk to Disha, our assistant">
        {/* Shown at once, before the video arrives (see-through, like her video, until the browser is known) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dv-poster" src={card ? version.posterCard : version.posterAlpha} alt="" width={360} height={640} />
        {load && lang && (
          <video
            ref={videoRef}
            className="dv-video"
            poster={card ? version.posterCard : version.posterAlpha}
            playsInline
            muted
            preload="auto"
            onCanPlay={onReady}
            onTimeUpdate={onTime}
            onEnded={rest}
            onError={() => setFailed(true)}
          >
            <source src={card ? version.card : version.alpha} type={card ? "video/mp4" : "video/webm"} />
          </video>
        )}
      </button>

      {!hidden && (
        <button type="button" onClick={() => setDismissed(true)} aria-label="Hide Disha (she comes back when the page is reloaded)" title="Hide" className="dv-close">
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 3l6 6M9 3l-6 6" />
          </svg>
        </button>
      )}

      {/* Her voice held back by the browser: a tap anywhere (or here) and she says it, heard */}
      {silent && phase === "idle" && ready && (
        <button type="button" className="dv-sound" onClick={speak} tabIndex={hidden ? -1 : 0}>
          🔊 Tap to hear
        </button>
      )}

      {/* What she is saying */}
      {line && (
        <p className="dv-sub" key={line.end}>
          {line.words.map(([word, at]) => (
            <span key={at} className={time >= at ? "dv-said" : undefined}>
              {word}{" "}
            </span>
          ))}
        </p>
      )}

      <div className="dv-actions">
        <button type="button" className="dv-btn" onClick={open} tabIndex={hidden ? -1 : 0}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12Z" />
          </svg>
          Chat here
        </button>
      </div>
    </div>
  );
}
