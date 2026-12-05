"use client";

import { useEffect, useRef, useState } from "react";

import "./DishaVideoBot.css";

/* Disha in the corner (in place of the robot), as Saumya on the Moksha Voyage site: her video (public/englishsubt.mp4,
   in English since 5 Dec 2026; her background taken out: englishsubt-alpha.webm, VP9 with transparency), saying who she
   is and asking the visitor to talk to her, her words as subtitles (each word lights up as she says it) and a "Chat
   here" button under her. Safari can't show a see-through WebM, so there she stands in a small card
   (englishsubt-card.mp4). She speaks once per
   page load, with her voice: at once if the browser lets the page play sound, else from the visitor's first tap or key
   anywhere (until then she stands still). After that she stays, smiling, and a click opens the chat. */
const VIDEO_ALPHA = "/englishsubt-alpha.webm";
const VIDEO_CARD = "/englishsubt-card.mp4";
const POSTER_ALPHA = "/englishsubt-alpha-poster.webp";
const POSTER_CARD = "/englishsubt-poster.webp";

/* What she says, each word with the second she starts it, a line at a time, in English. (Timed from the video: its
   words as speech recognition heard them.) */
const LINES: { end: number; words: [string, number][] }[] = [
  { end: 2.64, words: [["Hello,", 1.12], ["and", 1.84], ["a", 1.92], ["warm", 2.08], ["welcome", 2.32], ["to", 2.56]] },
  { end: 5.28, words: [["Design", 2.64], ["House", 3.04], ["India", 3.28], ["Private", 3.68], ["Limited.", 4.08]] },
  { end: 6.64, words: [["I'm", 5.28], ["Disha", 5.68], ["Mehra.", 6.0]] },
  { end: 7.68, words: [["When", 6.64], ["you're", 6.88], ["ready", 7.12], ["to", 7.28], ["speak", 7.44]] },
  { end: 8.4, words: [["with", 7.68], ["me,", 7.84], ["please", 8.24]] },
  { end: 9.6, words: [["click", 8.4], ["the", 8.64], ["button", 8.8], ["below.", 9.04]] },
];
// After: the video held here, smiling, until the next page
const SMILE_AT = 9.6;
const GESTURES = ["pointerdown", "keydown", "touchend"] as const;

// She speaks once per page load
let spoken = false;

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
  // 2.5 s, and she started late)
  useEffect(() => {
    setCard(!seeThroughVideo());
    setLoad(true);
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
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    setPhaseBoth("speaking");
    setSilent(false);
    video.play().then(
      () => {
        spoken = true;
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
    if (spoken) rest();
    else if (!hidden) speak();
  };

  // She speaks from the visitor's first tap or key anywhere (when the browser held her voice back)
  useEffect(() => {
    if (!silent) return;
    const tap = (e: Event) => {
      // Her own buttons do their own thing
      if ((e.target as Element)?.closest?.(".dv-actions, .dv-stage, .dv-close")) return;
      speak();
    };
    GESTURES.forEach((type) => window.addEventListener(type, tap, { capture: true, once: true }));
    return () => GESTURES.forEach((type) => window.removeEventListener(type, tap, { capture: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [silent]);

  // The chat opened: she stops talking (the chat has her voice now); back from it, she stands smiling
  useEffect(() => {
    if (!ready || !hidden) return;
    spoken = true;
    setSilent(false);
    rest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, ready]);

  const open = () => {
    spoken = true;
    setSilent(false);
    rest();
    onOpen();
  };

  const onTime = () => {
    const video = videoRef.current;
    if (video && phaseRef.current === "speaking") setTime(video.currentTime);
  };

  if (dismissed) return null;

  const line = phase === "speaking" ? LINES.find((l) => time < l.end && time >= l.words[0][1] - 0.15) : undefined;

  return (
    <div
      className={`dv-bot ${ready ? "dv-ready" : ""} ${failed ? "dv-failed" : ""} ${hidden ? "dv-hidden" : ""} ${card ? "dv-card" : ""}`}
      aria-hidden={hidden || undefined}
    >
      <button type="button" className="dv-stage" onClick={open} tabIndex={hidden ? -1 : 0} aria-label="Talk to Disha, our assistant">
        {/* Shown at once, before the video arrives (see-through, like her video, until the browser is known) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dv-poster" src={card ? POSTER_CARD : POSTER_ALPHA} alt="" width={360} height={640} />
        {load && (
          <video
            ref={videoRef}
            className="dv-video"
            poster={card ? POSTER_CARD : POSTER_ALPHA}
            playsInline
            muted
            preload="auto"
            onCanPlay={onReady}
            onTimeUpdate={onTime}
            onEnded={rest}
            onError={() => setFailed(true)}
          >
            <source src={card ? VIDEO_CARD : VIDEO_ALPHA} type={card ? "video/mp4" : "video/webm"} />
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
