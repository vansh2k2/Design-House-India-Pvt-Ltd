/* A spoken call with the website chat's assistant (components/ui/Chatbot.tsx), over a WebSocket to the backend, which
   runs Deepgram (hears), OpenAI (thinks) and Sarvam (speaks). The mic goes out as 16 kHz PCM; the voice comes back as
   short pieces of sound, with events about what was said and what the assistant wants done.

   Before the mic's sound goes out it passes a gate, so the assistant hears the person at the microphone and not the
   room. Whoever is talking to the chat is the loudest voice at the mic: the gate learns how loud they are and stays
   shut for anything much quieter (a fan, a TV, people further away).

   Noise cancellation (the chat's switch, on by default) makes the gate stricter. There is deliberately no further filter
   here: a neural one (GTCRN) on top of the browser's mangled speech into words of other languages, and kept out no more
   of the room than the gate does. */

// Sound levels (RMS, 0 to 1). Laptop mics can be quiet.
const SPEECH_LEVEL = 0.008;
const QUIETEST_ROOM = 0.002;
const NOISE_MARGIN = 3; // speech is this many times louder than the room's background noise
const MAIN_VOICE_SHARE = 0.35; // anything quieter than this part of the visitor's own voice isn't them...
const MAIN_VOICE_SHARE_STRICT = 0.45; // ...with noise cancellation on
const MAIN_VOICE_BAR_LIMIT = 0.08; // ...up to this level, so one loud moment can't shut a normal voice out
const OVER_THE_ASSISTANT = 0.012; // while the assistant talks, sound must be at least this loud...
const OVER_ECHO_MARGIN = 2; // ...and this many times louder than its voice coming back through the speakers...
const ECHO_BAR_LIMIT = 0.06; // ...up to this level, so a wrong guess about the echo can't lock the visitor out
const GOOD_VOICE_LEVEL = 0.12; // a quiet mic is turned up towards this before the sound goes out...
const MOST_TURNED_UP = 5; // ...by at most this much

// Times in milliseconds
const WARM_UP_MS = 300; // mics click when they switch on
const ROOM_WINDOW_MS = 2000; // speech always has small gaps within this time: sound with no gap at all is the room
const OPEN_AFTER_MS = 60;
const LEARN_ECHO_MS = 400; // when the assistant starts talking: how loud does it come back?
const AFTER_ASSISTANT_MS = 350; // the room still rings for a moment after it stops
const KEEP_OPEN_MS = 700; // the small pauses inside a sentence
const LOOK_AHEAD_S = 0.16; // the sound waits this long, so the gate opens before the first word goes through
const MAIN_VOICE_FORGET_PER_MS = 0.00001; // it fades (half in about a minute), for someone moving away or a new speaker
/* The assistant's voice as it plays (the pipeline call knows it): how much of it comes back to the mic is learned, and the echo
   expected at each moment follows what she is saying then, instead of one average. With weak echo cancellation (laptop
   speakers) the average either shut the visitor out while she spoke (they could never stop her) or let her own loud
   syllables through as if they were the visitor. */
const FAR_DECAY_PER_40MS = 0.55; // the room rings on a little after each syllable
const OVER_ECHO_MARGIN_KNOWN = 1.6; // the echo expected from what she is saying is closer than an average: a smaller margin
const FAR_MIN = 0.004; // quieter than this, she is between words
const MOST_COUPLING = 1.2; // more than this coming back isn't her voice
const ECHO_BAR_LIMIT_KNOWN = 0.2; // the bar can go this high when it follows her voice as it plays

/** Decides from sound levels alone whether to let the mic's sound through. Separate from the mic, so it can be tested. */
export const createVoiceGate = () => {
  const recentLevels: number[] = [];
  let warmUp = WARM_UP_MS;
  let voiced = 0;
  let keepOpen = 0;
  let open = false;
  let mainVoice = 0;
  let echo = 0;
  let assistantTalking = false;
  let learnEcho = 0;
  let afterAssistant = 0;
  let mainVoiceShare = MAIN_VOICE_SHARE;
  // With her voice as it plays (`far`): how much of it comes back, and how loud it has just been (with the room's ring)
  let coupling = 0;
  let farEnv = 0;
  let lastBar = 0;

  const room = () => Math.max(QUIETEST_ROOM, Math.min(...recentLevels));

  return {
    /** Noise cancellation on: voices much quieter than the visitor's are shut out more firmly */
    setStrict(on: boolean) {
      mainVoiceShare = on ? MAIN_VOICE_SHARE_STRICT : MAIN_VOICE_SHARE;
    },

    setAssistantTalking(on: boolean) {
      if (on && !assistantTalking) learnEcho = LEARN_ECHO_MS;
      if (!on && assistantTalking) afterAssistant = AFTER_ASSISTANT_MS;
      assistantTalking = on;
    },

    /** One short piece of sound: its level, and how long it lasted (and `far`: how loud her voice is playing now, when
        known). Returns whether the gate is open. */
    frame(level: number, ms: number, far?: number) {
      recentLevels.push(level);
      if (recentLevels.length * ms > ROOM_WINDOW_MS) recentLevels.shift();
      if (far !== undefined) farEnv = Math.max(far, farEnv * Math.pow(FAR_DECAY_PER_40MS, ms / 40));
      if (warmUp > 0) {
        warmUp -= ms;
        return false;
      }

      const assistantHeard = assistantTalking || afterAssistant > 0;
      if (afterAssistant > 0) afterAssistant -= ms;
      // How loud its voice comes back. Anything louder than the limit is a person, not the speakers.
      // Not while the gate is open: that is the visitor talking over it, and learning their voice as "echo" shut them out
      if (assistantTalking && !open && level < ECHO_BAR_LIMIT) echo += (level - echo) * (level > echo ? 0.1 : 0.002);
      // The assistant's voice as it plays known: how much of it comes back, learned at once when she starts and slowly after (rising
      // slowly, so the visitor's voice over hers isn't learned as her echo)
      if (far !== undefined && assistantTalking && !open && farEnv > FAR_MIN) {
        const share = Math.min(MOST_COUPLING, level / farEnv);
        coupling += (share - coupling) * (learnEcho > 0 ? 0.3 : share > coupling ? 0.02 : 0.05);
      }

      const echoBar = !assistantHeard
        ? 0
        : far !== undefined
          ? // the echo expected now, from what she is saying now: low between her words, so the visitor gets through
            Math.min(ECHO_BAR_LIMIT_KNOWN, Math.max(OVER_THE_ASSISTANT, coupling * farEnv * OVER_ECHO_MARGIN_KNOWN))
          : Math.min(ECHO_BAR_LIMIT, Math.max(OVER_THE_ASSISTANT, echo * OVER_ECHO_MARGIN));
      const bar = Math.max(SPEECH_LEVEL, room() * NOISE_MARGIN, Math.min(MAIN_VOICE_BAR_LIMIT, mainVoice * mainVoiceShare), echoBar);
      lastBar = bar;

      if (learnEcho > 0) {
        learnEcho -= ms;
        if (!open) return false;
      }

      if (level > bar) {
        voiced = Math.min(voiced + ms, OPEN_AFTER_MS * 2);
        if (voiced >= OPEN_AFTER_MS) open = true;
        if (open) {
          keepOpen = KEEP_OPEN_MS;
          mainVoice += (level - mainVoice) * (level > mainVoice ? 0.08 : 0.01);
        }
      } else {
        voiced = Math.max(0, voiced - ms);
        if (open) {
          keepOpen -= ms;
          if (keepOpen <= 0) open = false;
        }
      }
      mainVoice *= 1 - MAIN_VOICE_FORGET_PER_MS * ms;
      return open;
    },

    /** Whether a voice is coming through right now (not the gate staying open over a pause, or after a click) */
    voicedNow() {
      return open && voiced >= OPEN_AFTER_MS;
    },

    /** For the logs: the level a voice had to pass in the last piece of sound, and how much of her voice comes back */
    diagnostics() {
      return { bar: lastBar, coupling, echo };
    },

    /** How much to turn the sound up, so that a quiet mic still reaches the assistant clearly */
    volume() {
      return mainVoice > 0 ? Math.min(MOST_TURNED_UP, Math.max(1, GOOD_VOICE_LEVEL / mainVoice)) : 1;
    },
  };
};

// Runs apart from the page, so a busy page can't delay it. Hands over the sound about every 40 ms.
const TAP = `class DhMicTap extends AudioWorkletProcessor {
  constructor() { super(); this.sum = 0; this.count = 0; }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) {
      for (let i = 0; i < channel.length; i++) this.sum += channel[i] * channel[i];
      this.count += channel.length;
      if (this.count >= sampleRate * 0.04) {
        this.port.postMessage({ level: Math.sqrt(this.sum / this.count), ms: (this.count / sampleRate) * 1000 });
        this.sum = 0;
        this.count = 0;
      }
    }
    return true;
  }
}
registerProcessor("dh-mic-tap", DhMicTap);`;

export interface CallEvents {
  onEvent: (event: { type: string; [key: string]: unknown }) => void;
  onLevel: (level: number) => void;
  onClosed: () => void; // the call dropped, or was ended from the other side
}

export interface Call {
  send: (event: object) => void;
  /** Says this line as it is (the greeting, a warning), without asking the model. `textOnly`: written, not spoken. */
  say: (text: string, textOnly?: boolean) => void;
  setAssistantTalking: (on: boolean) => void;
  setMuted: (on: boolean) => void;
  /** Turns noise cancellation on or off during the call */
  setNoiseCancel: (on: boolean) => void;
  /** The Hold button: on, she stops at once and nothing more of hers is heard until it is off (then `resume`) */
  hold: (on: boolean) => void;
  /** Back from hold: she picks up where they left off, without greeting again */
  resume: () => void;
  stop: () => void;
}

// Mic sound for the pipeline call: averaged down to 16 kHz, 16-bit PCM, handed over every 40 ms (640 samples)
const PCM = `class DhPcm extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / 16000; this.pos = 0; this.sum = 0; this.n = 0; this.out = new Int16Array(640); this.len = 0; }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) {
      for (let i = 0; i < channel.length; i++) {
        this.sum += channel[i];
        this.n++;
        if (++this.pos >= this.step) {
          this.pos -= this.step;
          const v = Math.max(-1, Math.min(1, this.sum / this.n));
          this.out[this.len++] = v < 0 ? v * 0x8000 : v * 0x7fff;
          this.sum = 0;
          this.n = 0;
          if (this.len === this.out.length) {
            this.port.postMessage(this.out.buffer, [this.out.buffer]);
            this.out = new Int16Array(640);
            this.len = 0;
          }
        }
      }
    }
    return true;
  }
}
registerProcessor("dh-pcm", DhPcm);`;

const addWorklet = async (ctx: AudioContext, code: string) => {
  const script = URL.createObjectURL(new Blob([code], { type: "application/javascript" }));
  try {
    await ctx.audioWorklet.addModule(script);
  } finally {
    URL.revokeObjectURL(script);
  }
};

/** The mic, through the voice gate: `gated` carries only the visitor's voice (silence otherwise). `onVoice`: for each
    piece of sound, whether their voice is coming through right now, how long the piece was and how loud. `herLevel`:
    how loud her voice is playing right now (the pipeline call), so the gate expects her echo from it */
const openMic = async (
  ctx: AudioContext,
  onLevel: (level: number) => void,
  noiseCancel: boolean,
  onVoice?: (voiced: boolean, ms: number, level: number) => void,
  herLevel?: () => number
) => {
  // The browser's own filters first: they remove the assistant's voice from the speakers, and steady noise. Not its
  // automatic volume: that lifts distant voices, and how loud a voice really is tells the gate who is at the mic.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
  try {
    await ctx.resume();
    await addWorklet(ctx, TAP);
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    throw error;
  }
  let muted = false;

  const source = ctx.createMediaStreamSource(stream);
  const tap = new AudioWorkletNode(ctx, "dh-mic-tap");
  source.connect(tap).connect(ctx.destination); // it outputs silence: the connection only keeps it running

  const delay = ctx.createDelay(1);
  delay.delayTime.value = LOOK_AHEAD_S;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(delay).connect(gain);

  const gate = createVoiceGate();
  gate.setStrict(noiseCancel);
  tap.port.onmessage = ({ data }: MessageEvent<{ level: number; ms: number }>) => {
    onLevel(muted ? 0 : data.level);
    // Muted: the gate doesn't listen either, so someone talking in the room meanwhile can't teach it a louder voice
    if (muted) {
      onVoice?.(false, data.ms, 0);
      return;
    }
    const open = gate.frame(data.level, data.ms, herLevel?.());
    gain.gain.setTargetAtTime(open ? gate.volume() : 0, ctx.currentTime, 0.015);
    onVoice?.(gate.voicedNow(), data.ms, data.level);
  };

  return {
    stream,
    gated: gain as AudioNode,
    gate,
    setMuted: (on: boolean) => {
      muted = on;
      if (on) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
    },
  };
};

/** True where the page can make a call (not on a plain http address, for one) */
export const canCall = () =>
  typeof WebSocket !== "undefined" &&
  typeof navigator.mediaDevices?.getUserMedia === "function" &&
  typeof AudioContext !== "undefined" &&
  "audioWorklet" in AudioContext.prototype;

const CONNECT_TIMEOUT_MS = 15000;

// After her last sentence ends, wait this long for the next one before saying she has stopped talking
const BETWEEN_SENTENCES_MS = 300;
// Barge-in: their voice over hers this long holds her voice at once; quiet again this long, and with no word from the
// server that they really spoke to her, she goes on from where she stopped
const PAUSE_AFTER_MS = 100;
const RESUME_AFTER_MS = 700;

/** Asks for the mic and connects. Call it from a click. Rejects if the mic can't be opened or the call can't connect.
    `connect` gets the call ready on the backend and returns the WebSocket's address. */
export async function openCall(
  events: CallEvents & { connect: () => Promise<string> },
  options: { noiseCancel: boolean } = { noiseCancel: true }
): Promise<Call> {
  // Made before anything is awaited: browsers only allow sound to start during a click
  const ctx = new AudioContext();
  let mic: Awaited<ReturnType<typeof openMic>> | null = null;
  let ws: WebSocket | null = null;
  let closed = false;

  const send = (event: object) => {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(event));
  };

  /* The assistant's voice: each sentence (an MP3) is decoded and played straight after the one before */
  const voice = ctx.createGain();
  voice.connect(ctx.destination);
  // How loud it is playing at each moment, for the mic's gate (her echo is expected from it)
  const herMeter = ctx.createAnalyser();
  herMeter.fftSize = 2048;
  voice.connect(herMeter);
  const herSamples = new Float32Array(herMeter.fftSize);
  const herLevel = () => {
    herMeter.getFloatTimeDomainData(herSamples);
    let sum = 0;
    for (const x of herSamples) sum += x * x;
    return Math.sqrt(sum / herSamples.length);
  };
  // What is playing or set to play: the sentence's sound, where it starts in it, and when (on the AudioContext's clock)
  type Sound = { source: AudioBufferSourceNode; buffer: AudioBuffer; key: string; at: number; offset: number; shown?: ReturnType<typeof setTimeout> };
  const sounding = new Set<Sound>();
  /* Held (barge-in): the visitor started talking over her, so she stopped at once, where she was: what was left of each
     sentence (`offset`: where it stopped; `begun`: its words already shown). The server then confirms it was really them
     (pipeline.interrupt: all of it goes, see silence) or not ("हाँ", a cough): then she goes on from where she stopped. */
  let paused: { buffer: AudioBuffer; key: string; offset: number; begun: boolean }[] | null = null;
  // How long their voice has been coming through without a break, and how long it has been quiet since
  let voicedFor = 0;
  let quietFor = 0;
  // For the server's log: the loudest the mic was while she talked, and the bar it had to pass then
  let loudest = 0;
  let barThen = 0;
  let playAt = 0;
  let decoding = Promise.resolve();
  let round = 0; // moves on when she is cut off, so sentences still decoding are dropped
  let talking = false;
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  const setTalking = (on: boolean, cleared = false) => {
    clearTimeout(quietTimer);
    if (talking === on) return;
    talking = on;
    send({ type: "pipeline.playback", playing: on });
    // It has stopped: how loud the mic got while she talked, and the bar a voice had to pass (the server logs it)
    if (!on && loudest > 0) {
      send({ type: "pipeline.levels", ...diagnosticsNow(), bar: Math.round(barThen * 1000) / 1000 });
      loudest = 0;
      barThen = 0;
    }
    events.onEvent({ type: on ? "output_audio_buffer.started" : cleared ? "output_audio_buffer.cleared" : "output_audio_buffer.stopped" });
  };
  /* Her words in the chat follow her voice: the text of a sentence (a transcript delta with its `part`) is held until
     that sentence starts playing, and the end of the reply (transcript done, response done) waits behind it. So the
     chat never shows a line before she says it. */
  const started = new Set<string>(); // "item:part" of the sentences that have started playing
  let held: { type: string; [key: string]: unknown }[] = [];
  let nextPart = ""; // the sentence the next binary message is
  const partKey = (event: { [key: string]: unknown }) => `${event.item_id}:${event.part}`;
  const release = () => {
    while (held.length) {
      const event = held[0];
      if (event.type === "response.output_audio_transcript.delta" && typeof event.part === "number" && !started.has(partKey(event))) return;
      held.shift();
      events.onEvent(event);
    }
  };
  const begin = (key: string) => {
    started.add(key);
    release();
  };

  /** Plays a sentence's sound after what is playing, from `offset` seconds into it; its words show when it starts */
  const startSound = (buffer: AudioBuffer, key: string, offset = 0, begun = false) => {
    const mine = round;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(voice);
    const at = Math.max(ctx.currentTime + 0.02, playAt);
    source.start(at, offset);
    playAt = at + buffer.duration - offset;
    const sound: Sound = { source, buffer, key, at, offset };
    sounding.add(sound);
    if (!begun) sound.shown = setTimeout(() => mine === round && begin(key), Math.max(0, (at - ctx.currentTime) * 1000));
    setTalking(true);
    source.onended = () => {
      sounding.delete(sound);
      if (sounding.size || mine !== round || paused) return;
      clearTimeout(quietTimer);
      quietTimer = setTimeout(() => !sounding.size && !paused && setTalking(false), BETWEEN_SENTENCES_MS);
    };
  };

  // On hold: no sound of hers is played, even sound already on its way (sent before the server knew of the hold)
  let onHold = false;
  const play = (data: ArrayBuffer, key: string) => {
    if (onHold) return;
    const mine = round;
    decoding = decoding.then(async () => {
      let sound: AudioBuffer;
      try {
        sound = await ctx.decodeAudioData(data);
      } catch {
        if (mine === round) begin(key); // not sound: its words are shown anyway
        return;
      }
      if (mine !== round || closed) return;
      // Held while the visitor talks: it waits with the rest
      if (paused) paused.push({ buffer: sound, key, offset: 0, begun: false });
      else startSound(sound, key);
    });
  };

  // The gate's numbers now (rounded), for the server's log
  const diagnosticsNow = () => {
    const d = mic?.gate.diagnostics();
    const round3 = (n = 0) => Math.round(n * 1000) / 1000;
    return { bar: round3(d?.bar), coupling: round3(d?.coupling), loudest: round3(loudest) };
  };

  /* The visitor has started talking over her: she stops at once, keeping where she was (see paused). She is still
     "talking" for the server meanwhile, so what they say is taken as talking over her. */
  const pauseVoice = () => {
    if (paused || !sounding.size || closed) return;
    const now = ctx.currentTime;
    paused = [...sounding]
      .sort((a, b) => a.at - b.at)
      .map((s) => ({ buffer: s.buffer, key: s.key, offset: s.offset + Math.max(0, now - s.at), begun: now >= s.at }))
      .filter((p) => p.offset < p.buffer.duration - 0.02);
    sounding.forEach((s) => {
      s.source.onended = null;
      clearTimeout(s.shown);
      try {
        s.source.stop();
      } catch {
        // not started yet
      }
    });
    sounding.clear();
    playAt = 0;
    clearTimeout(quietTimer);
    send({ type: "pipeline.held", ...diagnosticsNow() });
  };
  // It wasn't them talking to her after all (no interrupt came: "हाँ", a cough): she goes on from where she stopped
  const resumeVoice = () => {
    const pieces = paused;
    paused = null;
    if (!pieces || closed) return;
    send({ type: "pipeline.held", resumed: true });
    pieces.forEach((p) => startSound(p.buffer, p.key, p.offset, p.begun));
    if (!pieces.length) setTalking(false);
  };
  /* Their voice (louder than hers coming back) while she talks: held once it has come through PAUSE_AFTER_MS without a
     break (not for a click or a knock); quiet again for RESUME_AFTER_MS and the server didn't cut her off: she goes on */
  const onVoice = (voiced: boolean, ms: number, level: number) => {
    voicedFor = voiced ? voicedFor + ms : 0;
    quietFor = voiced ? 0 : quietFor + ms;
    if (talking && level > loudest) {
      loudest = level;
      barThen = mic?.gate.diagnostics().bar ?? 0;
    }
    if (voiced && talking && !paused && voicedFor >= PAUSE_AFTER_MS) pauseVoice();
    else if (!voiced && paused && quietFor >= RESUME_AFTER_MS) resumeVoice();
  };

  // Cut off (the visitor talked over her, or the chat dropped what was heard): silent at once. What she hadn't said yet
  // isn't shown; the reply's end still goes through, so the chat keeps what she did say.
  const silence = () => {
    round += 1;
    paused = null;
    sounding.forEach((s) => {
      s.source.onended = null;
      clearTimeout(s.shown);
      try {
        s.source.stop();
      } catch {
        // not started yet
      }
    });
    sounding.clear();
    playAt = 0;
    decoding = Promise.resolve();
    const ends = held.filter((event) => event.type === "response.done");
    held = [];
    started.clear();
    nextPart = "";
    ends.forEach((event) => events.onEvent(event));
    setTalking(false, true);
  };

  const shutDown = () => {
    closed = true;
    clearTimeout(quietTimer);
    held = [];
    if (ws && ws.readyState <= WebSocket.OPEN) ws.close(1000);
    mic?.stream.getTracks().forEach((track) => track.stop());
    void ctx.close();
  };

  try {
    mic = await openMic(ctx, events.onLevel, options.noiseCancel, onVoice, herLevel);
    await addWorklet(ctx, PCM);
    const pcm = new AudioWorkletNode(ctx, "dh-pcm");
    mic.gated.connect(pcm).connect(ctx.destination); // it outputs silence: the connection only keeps it running

    const socket = new WebSocket(await events.connect());
    ws = socket;
    socket.binaryType = "arraybuffer";
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("The call didn't connect")), CONNECT_TIMEOUT_MS);
      socket.onopen = () => {
        clearTimeout(timer);
        resolve();
      };
      socket.onclose = () => {
        clearTimeout(timer);
        reject(new Error("The call didn't connect"));
      };
    });

    pcm.port.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      if (socket.readyState === WebSocket.OPEN) socket.send(data);
    };
    socket.onmessage = ({ data }) => {
      if (typeof data !== "string") {
        play(data as ArrayBuffer, nextPart);
        nextPart = "";
        return;
      }
      let event: { type: string; [key: string]: unknown };
      try {
        event = JSON.parse(data);
      } catch {
        return; // not an event
      }
      // What they said over her was no turn ("हाँ जी", "हम्म", her own echo): she goes on at once from where she stopped
      // (only once they have gone quiet: if they are still talking, the quiet rule decides, see onVoice)
      if (event.type === "conversation.item.input_audio_transcription.failed" && paused && quietFor >= 200) resumeVoice();
      if (event.type === "pipeline.interrupt") silence();
      else if (event.type === "pipeline.part") {
        // No sound could be made for this sentence: its words are shown straight away
        if (event.audio) nextPart = partKey(event);
        else begin(partKey(event));
      } else if (event.type.startsWith("response.")) {
        held.push(event);
        release();
      } else events.onEvent(event);
    };
    socket.onclose = () => {
      if (closed) return;
      shutDown();
      events.onClosed();
    };

    const { gate } = mic;
    return {
      send: (event) => {
        if ((event as { type?: string }).type === "output_audio_buffer.clear") silence();
        else send(event);
      },
      say: (text, textOnly) => send({ type: "pipeline.say", text, textOnly }),
      setAssistantTalking: gate.setAssistantTalking,
      setNoiseCancel: gate.setStrict,
      setMuted: mic.setMuted,
      hold: (on) => {
        send({ type: "pipeline.hold", on });
        silence();
        onHold = on;
      },
      resume: () => send({ type: "pipeline.resume" }),
      stop: () => {
        if (!closed) shutDown();
      },
    };
  } catch (error) {
    shutDown();
    throw error;
  }
}
