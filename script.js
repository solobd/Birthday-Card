"use strict";

// Optional: add local images here. The album appears once a photograph loads.
const photos = [
  // { src: "./assets/images/photo.jpg", alt: "ছবির বর্ণনা", caption: "ছবির গল্প" },
];

const $ = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const music = $("birthdayMusic");
const musicToggle = $("music-toggle");
const musicLabel = $("music-label");
const musicNotice = $("music-notice");
let musicTried = false;
let musicWanted = false;
let playRequest = 0;

function showMusicState(state) {
  musicToggle.dataset.state = state;
  musicToggle.setAttribute("aria-pressed", String(state === "on"));
  musicLabel.textContent = { off: "off", loading: "…", on: "on" }[state];
}

function stopMusic(message = "") {
  playRequest++;
  musicWanted = false;
  music.pause();
  showMusicState("off");
  musicNotice.textContent = message;
}

function musicFailed() {
  stopMusic("গানটা এখন বাজানো যাচ্ছে না। চাইলে আবার চেষ্টা কর।");
}

async function startMusic() {
  if (musicWanted) return;

  musicTried = true;
  musicWanted = true;
  const request = ++playRequest;
  musicNotice.textContent = "";
  showMusicState("loading");

  try {
    if (music.error) music.load();
    await music.play();
    if (request === playRequest && !music.paused && !music.ended && music.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      showMusicState("on");
    }
  } catch {
    if (request === playRequest) musicFailed();
  }
}

music.addEventListener("playing", () => {
  if (musicWanted && !music.paused && !music.ended) showMusicState("on");
});
music.addEventListener("waiting", () => {
  if (musicWanted && !music.paused) showMusicState("loading");
});
music.addEventListener("pause", () => {
  if (musicWanted && music.paused && !music.error) stopMusic();
});
music.addEventListener("ended", () => {
  if (musicWanted && music.ended) stopMusic();
});
music.addEventListener("error", () => {
  if (musicWanted && music.error) musicFailed();
});
musicToggle.addEventListener("click", () => {
  if (musicWanted) stopMusic();
  else startMusic();
});

const openButton = $("open-surprise");
const blowButton = $("blow-candles");
const surprise = $("surprise");
const finalWish = $("final-wish");
const chapters = document.querySelectorAll(".keepsake-index li");
let phase = "intro";
let finalFocusTimer;

function showPhase(next) {
  phase = next;
  document.body.dataset.phase = next;
  const finished = next === "finished";
  surprise.hidden = next === "intro";
  finalWish.hidden = !finished;
  openButton.setAttribute("aria-expanded", String(!surprise.hidden));
  blowButton.setAttribute("aria-expanded", String(finished));
  if (finished) blowButton.setAttribute("aria-disabled", "true");
  else blowButton.removeAttribute("aria-disabled");
  blowButton.querySelector("use").setAttribute("href", finished ? "#icon-check" : "#icon-wind");
  $("candle-label").textContent = finished ? "মোমবাতি নিভে গেছে" : "মোমবাতি নিভিয়ে দে";
  $("wish-hint").textContent = finished ? "তোর ইচ্ছেটা এবার সত্যি হোক!" : "ইচ্ছে করা হলে মোমবাতিগুলো নিভিয়ে দে।";
}

function markChapter(current) {
  chapters.forEach((chapter, index) => {
    if (index === current) chapter.setAttribute("aria-current", "step");
    else chapter.removeAttribute("aria-current");
  });
}

function goTo(heading, section) {
  heading.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "auto" : "smooth" });
}

openButton.addEventListener("click", () => {
  if (phase === "intro") {
    if (!musicTried) startMusic();
    celebrate(openButton, true);
    showPhase("opened");
    loadAlbum();
  }
  if (phase === "opened") markChapter(0);
  goTo($("letter-heading"), $("letter"));
});

$("go-to-cake").addEventListener("click", () => {
  if (phase === "opened") markChapter(1);
  goTo($("wish-heading"), $("wish-card"));
});

blowButton.addEventListener("click", () => {
  if (phase !== "opened") return;
  const previousFocus = document.activeElement;
  celebrate(blowButton, false);
  showPhase("finished");
  markChapter(2);

  const showFinal = () => goTo($("final-heading"), finalWish);
  if (reducedMotion.matches) showFinal();
  else {
    // Let the flames go dark first, without pulling focus back if the visitor has moved on.
    finalFocusTimer = window.setTimeout(() => {
      if (phase === "finished" && document.activeElement === previousFocus) showFinal();
    }, 420);
  }
});

$("replay").addEventListener("click", () => {
  window.clearTimeout(finalFocusTimer);
  clearConfetti();
  openButton.focus({ preventScroll: true });
  showPhase("intro");
  markChapter(-1);
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
});

const confetti = $("confetti");
const palette = ["#f6b6d5", "#e0bff8", "#ffe1a8", "#fff1e8", "#df85bb"];
let confettiTimer;

function clearConfetti() {
  window.clearTimeout(confettiTimer);
  confetti.replaceChildren();
}

function celebrate(source, large) {
  clearConfetti();
  if (reducedMotion.matches) return;

  const { left, top, width, height } = source.getBoundingClientRect();
  const originX = left + width / 2;
  const originY = top + height * .35;
  const spread = Math.min(window.innerWidth * (large ? .47 : .33), large ? 350 : 190);
  const particles = document.createDocumentFragment();
  const count = large ? 48 : 24;
  const random = (min, max) => min + Math.random() * (max - min);

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    const travel = random(-spread, spread);
    const spin = random(-460, 460);
    const style = piece.style;
    style.setProperty("--origin-x", `${originX + random(-21, 21)}px`);
    style.setProperty("--origin-y", `${originY + random(-8, 8)}px`);
    style.setProperty("--mid-x", `${travel * .66}px`);
    style.setProperty("--end-x", `${travel}px`);
    style.setProperty("--rise", `${-random(37, large ? 183 : 108)}px`);
    style.setProperty("--fall", `${random(30, large ? 224 : 145)}px`);
    style.setProperty("--half-turn", `${spin * .56}deg`);
    style.setProperty("--turn", `${spin}deg`);
    style.setProperty("--size", `${random(4, 10)}px`);
    style.setProperty("--duration", `${random(750, 1300)}ms`);
    style.setProperty("--delay", `${random(0, 150)}ms`);
    style.setProperty("--piece-color", palette[i % palette.length]);
    particles.append(piece);
  }

  confetti.append(particles);
  confettiTimer = window.setTimeout(clearConfetti, 1500);
}

let albumStarted = false;

function loadAlbum() {
  if (albumStarted || photos.length === 0) return;
  albumStarted = true;

  const entries = photos.map(({ src, alt, caption }) => new Promise((resolve) => {
    const image = new Image();
    image.alt = alt;
    image.decoding = "async";
    image.addEventListener("error", () => resolve(null), { once: true });
    image.addEventListener("load", () => {
      const frame = document.createElement("figure");
      frame.append(image);
      if (caption) {
        const text = document.createElement("figcaption");
        text.textContent = caption;
        frame.append(text);
      }
      resolve(frame);
    }, { once: true });
    image.src = src;
  }));

  Promise.all(entries).then((frames) => {
    const available = frames.filter(Boolean);
    if (available.length === 0) return;
    $("photo-grid").append(...available);
    $("memories").hidden = false;
  });
}
