// Small, plain JavaScript page router and interactions.
const app = document.querySelector("#app");
const song = document.querySelector("#anniversary-song");
const musicButton = document.querySelector("#music-toggle");
// Change this path to use a different voice recording for the pop-up.
const popupAudio = new Audio("audio/anniversary-song.mp3");
popupAudio.preload = "auto";
popupAudio.volume = 0.7;
let resumeBackgroundAfterPopup = false;

const anniversaryDate = "3112";
const letterParagraphs = [
  "Another year of us, and I still get the same silly butterflies. Thank you for every laugh, every late-night talk, every ordinary day you made feel special.",
  "I made this little corner of the internet just for you, take your time, click everything, and know that I love you more than words fit on this page."
];

const quizQuestions = [
  { question: "Who said 'I love you' first..?", answers: ["me", "you", "we both did"], correct: 1 },
  { question: "When did we talk for the first time..?", answers: ["4 Dec.", "14 Dec", "24 Dec "], correct: 1 },
  { question: "When we met first time offline..?", answers: ["25 June", "20 June", "15 June"], correct: 0 },
  { question: "Which quality about me you felt for it..?", answers: ["the carring side of me ", "the comfort i provide", "the way I LOVE YOU💌"], correct: [0, 1, 2] },
  { question: "Who LOVES the most..?", answers: ["TANMAY", "ANKITA", "WE BOTH"], correct: 0 },
  { question: "What do you craves for..?", answers: ["a long &amp; tight hug", "one kiss", "just more time together"], correct: [0, 1, 2] },
  { question: "How much do we love each other?", answers: ["a little", "a lot", "more than words can hold"], correct: 2 }
];

// Put each audio file in the audio folder and add its path in `file`.
const songs = [
  { title: "Until I Found You", artist: "Stephen Sanchez", file: "audio/anniversary-song.mp3" },
  { title: "Die With A Smile", artist: "Lady Gaga & Bruno Mars", file: "" },
  { title: "Perfect", artist: "Ed Sheeran", file: "" },
  { title: "Lover", artist: "Taylor Swift", file: "" },
  { title: "Best Part", artist: "Daniel Caesar", file: "" },
  { title: "Can't Help Falling In Love", artist: "Elvis Presley", file: "" }
];

// Add a local file path or image URL to `image` when you have a photo to show.
// Example: { label: "rainy day walks", image: "images/memory-1.jpg" }
const memories = [
  { label: "rainy day walks", image: "images/IMG_0164.JPG" },
  { label: "our coffee ritual", image: "" },
  { label: "petal season", image: "" },
  { label: "sunset rooftop", image: "" },
  { label: "flowers for you", image: "" },
  { label: "cosy nights in", image: "" }
];
let noMoves = 0;
let noConfirmation = false;
let showNoPopup = false;
let showWrongContinuePopup = false;
let promiseTimer = null;
let promiseProgress = 0;
let letterTimer = null;
let lastRenderedPage = null;
let activeSongIndex = null;

function currentPage() {
  return window.location.hash.replace(/^#\/?/, "") || "lock";
}

function go(page) {
  window.location.hash = `/${page}`;
}

function playPopupAudio() {
  resumeBackgroundAfterPopup = !song.paused;
  if (resumeBackgroundAfterPopup) song.pause();
  popupAudio.currentTime = 0;
  popupAudio.play().catch(() => { /* The browser may block audio playback. */ });
}

function stopPopupAudio() {
  popupAudio.pause();
  popupAudio.currentTime = 0;
  if (resumeBackgroundAfterPopup) {
    resumeBackgroundAfterPopup = false;
    song.play().catch(() => { /* Playback can be resumed with the music button. */ });
  }
}

function button(label, action, style = "") {
  return `<button class="btn ${style} rounded-full font-extrabold tracking-wide transition duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-300" type="button" data-action="${action}">${label}</button>`;
}

function image(file, alt, extra = "") {
  return `<img class="art ${extra} mx-auto object-contain drop-shadow-2xl" src="images/${file}" alt="${alt}">`;
}

function wrap(content, theme = "") {
  return `<section class="card ${theme} relative mx-auto w-full max-w-[760px] rounded-[1.75rem] p-1.5 shadow-2xl ring-1 ring-cream/20"><div class="card-inner relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-[1.3rem] text-center">${content}</div></section>`;
}

function heading(eyebrow, title, titleClass = "") {
  return `<p class="eyebrow rise relative z-10 font-extrabold uppercase tracking-[0.22em]">${eyebrow}</p><h1 class="rise ${titleClass} relative z-10 font-extrabold leading-tight">${title}</h1>`;
}

function lockPage() {
  const length = state.lockCode.length;
  const dots = anniversaryDate.split("").map((_, index) => `<span class="${index < length ? "filled" : ""}"></span>`).join("");
  const message = "hint: think of the date it all began for us (DD · MM)";
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map(key => key
    ? `<button class="btn number primary" type="button" data-key="${key}" aria-label="${key === "⌫" ? "delete" : key}">${key}</button>`
    : "<span></span>").join("");
  return wrap(`${heading("psst… it's locked", "Only my favourite person gets in")}
    ${image("flowers-bouquets.png", "A bouquet of red roses guarding the surprise")}
    <div class="dots rise" aria-label="${length} of 4 digits entered">${dots}</div>
    <p class="hand hint rise" role="status">${message}</p>
    <div class="keypad rise">${keys}</div>
    ${state.lockWrong ? `<div class="lock-modal-backdrop" role="presentation">
      <section class="lock-modal" role="alertdialog" aria-modal="true" aria-labelledby="lock-error-title">
        <span class="lock-modal-heart" aria-hidden="true">♥</span>
        <h2 id="lock-error-title">Don't quite, love</h2>
        <p>That date isn't right. Think of the day I first proposed to you — our anniversary date.</p>
        <small>Try the date as day and month (DDMM).</small>
        ${button("try again", "dismiss-lock-error", "primary")}
      </section>
    </div>` : ""}`);
}

function homePage() {
  return wrap(`<img class="home-corner-flower bottom-left" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="home-corner-flower bottom-right" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="home-corner-flower top-left" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="home-corner-flower top-right" src="images/corner-flower.png" alt="" aria-hidden="true">
    ${heading("for you", "You have received a letter!")}
    ${image("letter-open.png", "An open love letter with hearts floating out of the envelope", "large")}
    <p class="hand">open it?</p>
    ${noConfirmation ? `<p class="hand">wait… are you sure? please check once 🥺</p>
      <div class="button-row">${button("okay fine, YES", "clear-no")}${button("yes, I'm sure", "no-page", "primary")}</div>`
      : `<div class="button-row">${button("YES", "access")}${button("NO", "no-click", "primary")}</div>`}
    ${showNoPopup ? `<div class="lock-modal-backdrop" role="presentation">
      <section class="lock-modal confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="no-confirm-title">
        <span class="lock-modal-heart" aria-hidden="true">💌</span>
        <h2 id="no-confirm-title">Are you really sure?</h2>
        <p>Your little love letter is waiting. Do you want to leave it unopened?</p>
        <div class="confirmation-actions">
          ${button("show me the letter", "open-letter-confirm", "primary")}
          ${button("yes, I'm sure", "confirm-no")}
        </div>
      </section>
    </div>` : ""}`, "home-theme");
}

function noPage() {
  return wrap(`${heading("oh no", "Aww… really?")}
    ${image("cat-cry.png", "An emotional crying cat", "large")}
    <p class="hand">please, just one little peek?</p>
    <div class="button-row">${button("okay fine", "access")}${button("go back", "home", "primary")}</div>`, "cream");
}

function accessPage() {
  return wrap(`<div class="access-flower-border" aria-hidden="true"></div>
    ${heading("unlocked", "Access Granted!")}
    <button class="art-button" type="button" data-action="letter" aria-label="Open the letter">
      ${image("envelope-maroon.png", "A maroon love letter envelope sealed with a heart", "large")}
    </button>
    <p class="hand">a letter for you..</p>
    ${button("open the letter", "letter", "primary")}`, "cream access-theme");
}

function letterPage() {
  return wrap(`<img class="letter-corner left" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="letter-corner right" src="images/corner-flower.png" alt="" aria-hidden="true">
    ${heading("two year of us", "Happy Anniversary, Love!", "script")}
    <article class="paper vintage-note rise">
      <span class="vintage-seal" aria-hidden="true">♥</span>
      <p class="vintage-date">✦ &nbsp; ${anniversaryDateLabel()} &nbsp; ✦</p>
      <div id="letter-copy" class="vintage-writing" contenteditable="true" aria-label="Edit the letter" spellcheck="true"></div>
      <span class="sr-only">${letterParagraphs.join(" ")}</span>
      <p class="signature script">always yours</p>
    </article>
    <p class="rise"><strong>two little gifts for you</strong></p>
    <div class="gift-grid rise">
      <button class="gift" type="button" data-action="songs">${image("jar.png", "A jar holding a gift")}<span class="gift-label">Gift 1</span><span class="hand">a playlist</span></button>
      <button class="gift" type="button" data-action="timeline">${image("jar.png", "A jar holding a gift")}<span class="gift-label">Gift 2</span><span class="hand">my fav. part</span></button>
    </div>
    ${button("next →", "game")}`, "cream letter-theme");
}

function anniversaryDateLabel() {
  const day = Number(anniversaryDate.slice(0, 2));
  const month = Number(anniversaryDate.slice(2, 4));
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" })
    .format(new Date(2024, month - 1, day));
}

function songsPage() {
  const list = songs.map((track, index) => {
    const playing = activeSongIndex === index && !song.paused;
    const actionLabel = playing ? `Pause ${track.title}` : `Play ${track.title}`;
    return `<li><span class="song-number">${String(index + 1).padStart(2, "0")}</span>
      <button class="song-track" type="button" data-action="play-song" data-song-index="${index}" aria-label="${actionLabel}">
        <span class="song-title"><strong>${track.title}</strong><small>${track.artist}</small></span>
        <span class="song-play" aria-hidden="true">${playing ? "Ⅱ" : "▶"}</span>
      </button><span class="song-heart">♥</span></li>`;
  }).join("");
  return wrap(`${heading("gift one", "songs that remind me of you", "script")}
    <article class="paper rise"><span class="tape" aria-hidden="true"></span><ol class="song-list">${list}</ol><p id="song-player-status" class="song-player-status" role="status"></p></article>
    <p class="hand">every one of these is a little bit about you</p>
    <div class="button-row">${button("back", "letter")}${button("next gift", "timeline", "primary")}</div>`, "cream");
}

function timelinePage() {
  const cards = memories.map((memory, index) => {
    const photo = memory.image
      ? `<img class="memory-photo" src="${memory.image}" alt="${memory.label}" loading="lazy">`
      : `<span class="memory-photo memory-placeholder" aria-label="Empty photo slot"><span>＋</span><small>add a photo</small></span>`;
    return `<button class="memory" type="button" data-action="memory" data-memory="${index}" aria-pressed="false">
      ${photo}<span class="memory-caption">${memory.label}</span>
    </button>`;
  }).join("");
  return `<section class="card cream"><div class="card-inner memory-inner">
    <header class="memory-heading"><p class="eyebrow">gift two</p><h1 class="script">I love you so much, love!</h1></header>
    <div class="memory-board">${cards}</div>
    <div class="button-row">${button("back", "letter")}${button("play a game", "game", "primary")}</div>
  </div></section>`;
}

function gamePage() {
  return wrap(`${heading("a tiny challenge", "let's see if you pass!")}
    ${image("cat-fingers.png", "A shy cat touching its fingers together", "large")}
    <p class="hand">a few questions about us. no pressure… okay, maybe a little.</p>
    <div class="button-row">${button("back", "letter")}${button("Challenge Accepted", "quiz", "primary")}</div>`, "pink-dots");
}

function quizPage() {
  const index = Math.min(state.quizIndex, quizQuestions.length - 1);
  const item = quizQuestions[index];
  const answers = item.answers.map((answer, choice) => button(answer, `answer-${choice}`)).join("");
  const hearts = quizQuestions.map((_, i) =>
    `<span class="${i <= index ? "filled" : ""}" aria-hidden="true">♥</span>`
  ).join("");
  return wrap(`<img class="quiz-flower bottom-left" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="quiz-flower bottom-right" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="quiz-flower top-left" src="images/corner-flower.png" alt="" aria-hidden="true">
    <img class="quiz-flower top-right" src="images/corner-flower.png" alt="" aria-hidden="true">
    <div class="quiz-content">
      <header class="quiz-heading">
        <p class="quiz-kicker">a little game for us</p>
        <h1>Our Love Quiz</h1>
        <div class="quiz-divider" aria-hidden="true"><span>✦</span></div>
      </header>
      <div class="quiz-status">
        <div class="quiz-hearts" aria-hidden="true">${hearts}</div>
        <p class="quiz-count">question ${index + 1} of ${quizQuestions.length}</p>
      </div>
      <article class="paper quiz-card">
        <svg class="quiz-crest" viewBox="0 0 64 64" aria-hidden="true">
          <g fill="#74805a" stroke="#596641" stroke-width="1.3">
            <path d="M30 39 Q11 36 9 23 Q25 23 33 37Z"/>
            <path d="M34 40 Q51 34 56 23 Q42 22 32 36Z"/>
            <path d="M31 42 Q18 46 16 54 Q29 51 35 40Z"/>
          </g>
          <g stroke="#79283b" stroke-width="1.4" stroke-linejoin="round">
            <path fill="#bc5260" d="M31 46 C19 44 12 36 17 25 C12 15 23 10 30 15 C38 7 49 16 48 24 C55 35 45 46 31 46Z"/>
            <path fill="#dc7981" d="M31 42 C18 38 16 29 21 23 C26 19 33 23 35 28 C40 18 48 23 48 30 C47 39 38 43 31 42Z"/>
            <path fill="#c95e6e" d="M23 24 C23 14 33 12 39 19 C45 20 46 27 41 32 C33 34 26 30 23 24Z"/>
            <path fill="#ec9696" d="M27 24 C30 17 39 19 40 25 C40 30 32 33 28 29 C25 27 28 23 33 23 C36 23 36 26 33 27"/>
            <path fill="#e08487" d="M19 32 Q29 30 34 37 Q43 29 48 30 Q44 42 32 44 Q22 41 19 32Z"/>
          </g>
        </svg>
        <h2>${item.question}</h2>
        <div class="answers">${answers}</div>
      </article>
      ${button("back", "game", "quiz-back")}
    </div>`, "quiz-theme");
}

function wrongPage() {
  return wrap(`${heading("not quite", "wrong answer!")}
    ${image("cat-cry.png", "An emotional crying cat", "large")}
    <p class="hand">it's okay… I still love you the most.</p>
    <div class="button-row">${button("try again", "quiz")}${button("continue", "wrong-continue", "primary")}</div>
    ${showWrongContinuePopup ? `<div class="lock-modal-backdrop" role="presentation">
      <section class="lock-modal confirmation-modal" role="alertdialog" aria-modal="true" aria-labelledby="wrong-continue-title">
        <span class="lock-modal-heart" aria-hidden="true">♥</span>
        <h2 id="wrong-continue-title">Try this one again</h2>
        <p>Take another little guess, love. You've got this.</p>
        <div class="confirmation-actions">
          ${button("try again", "retry-wrong-question", "primary")}
        </div>
      </section>
    </div>` : ""}`, "pink-dots");
}

function flowersPage() {
  return wrap(`${heading("the last surprise", "just for you", "script")}
    ${image("cat-bouquet.png", "A little cat holding a bouquet of flowers", "large")}
    <p class="hand">happy anniversary, my love &lt;3</p>
    ${button("one last promise", "promise", "primary")}`);
}

function fingerprintArt() {
  return `<svg viewBox="0 0 240 240" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
    <path d="M60 128c0-38 22-64 60-64s60 26 60 64M74 132c0-31 18-52 46-52s46 21 46 52M88 136c0-24 14-40 32-40s32 16 32 40M102 140c0-16 8-27 18-27s18 11 18 27M116 144c0-8 2-14 8-14s8 6 8 14M60 128c0 34 8 58 20 80M180 128c0 34-8 58-20 80M74 140c0 32 8 54 20 76M166 140c0 32-8 54-20 76M88 150c0 30 6 48 16 68M152 150c0 30-6 48-16 68M102 158c0 26 4 44 12 62M138 158c0 26-4 44-12 62M120 160c0 30 0 48 0 62"/>
  </svg>`;
}

function promisePage() {
  const status = state.promiseDone ? "verified with love, 100%" : state.promiseHolding ? `verifying promise… ${Math.round(promiseProgress)}%` : "press and hold your fingerprint to promise.";
  return wrap(`${heading("a tiny ritual", state.promiseDone ? "promise sealed ♥" : "one last promise", "script")}
    <p class="hand">${state.promiseDone ? "your promise has been saved in this little story." : "before you continue, make me one promise."}</p>
    <button class="fingerprint ${state.promiseHolding ? "holding" : ""} ${state.promiseDone ? "done" : ""}" type="button" data-action="hold" aria-label="Press and hold to make your promise">${state.promiseDone ? "♥" : fingerprintArt()}</button>
    <p class="hand hint" role="status">${status}</p>
    <small>()</small>
    <div class="button-row">${button("back", "flowers")}${state.promiseDone ? button("the grand finale", "end", "primary") : ""}</div>`);
}

function endPage() {
  return wrap(`${heading("the end, for now", "happily ever after", "script")}
    ${image("red-balloons.png", "Red heart balloons floating up", "large")}
    <p class="hand">every love story is beautiful… but ours is my favourite. see you next year &lt;3</p>
    ${button("start over", "restart", "primary")}`);
}

const pages = {
  lock: lockPage, home: homePage, no: noPage, access: accessPage, letter: letterPage,
  songs: songsPage, timeline: timelinePage, game: gamePage, quiz: quizPage,
  wrong: wrongPage, flowers: flowersPage, promise: promisePage, end: endPage
};

const state = {
  lockCode: "",
  lockWrong: false,
  quizIndex: readQuizIndex(),
  promiseDone: false,
  promiseHolding: false
};

function readQuizIndex() {
  try { return Math.max(0, Math.min(Number(sessionStorage.getItem("quiz-step")) || 0, quizQuestions.length - 1)); }
  catch { return 0; }
}

function render() {
  const page = currentPage();
  if (page !== "wrong" && showWrongContinuePopup) {
    stopPopupAudio();
    showWrongContinuePopup = false;
  }
  const pageChanged = page !== lastRenderedPage;
  const renderPage = pages[page] || lockPage;
  app.innerHTML = renderPage();
  lastRenderedPage = page;
  if (page === "letter") typeLetter();
  if (pageChanged) window.scrollTo(0, 0);
}

function typeLetter() {
  window.clearInterval(letterTimer);
  const target = document.querySelector("#letter-copy");
  if (!target) return;
  const fullText = letterParagraphs.join("\n\n");
  let visible = 0;
  target.addEventListener("focus", () => {
    window.clearInterval(letterTimer);
    target.innerHTML = letterParagraphs.map(paragraph => `<p>${paragraph}</p>`).join("");
  }, { once: true });
  letterTimer = window.setInterval(() => {
    visible = Math.min(fullText.length, visible + 2);
    const partial = fullText.slice(0, visible).split("\n\n");
    target.innerHTML = partial.map(paragraph => `<p>${paragraph}</p>`).join("");
    if (visible >= fullText.length) window.clearInterval(letterTimer);
  }, 22);
}

function enterDigit(key) {
  if (key === "⌫") {
    state.lockCode = state.lockCode.slice(0, -1);
    state.lockWrong = false;
    render();
    return;
  }
  if (state.lockCode.length >= 4 || state.lockWrong) state.lockCode = "";
  state.lockCode += key;
  state.lockWrong = false;
  if (state.lockCode.length === 4) {
    if (state.lockCode === anniversaryDate) {
      go("home");
      return;
    }
    state.lockWrong = true;
  }
  render();
}

async function playSong(index) {
  const track = songs[index];
  if (!track) return;

  if (activeSongIndex === index && !song.paused) {
    song.pause();
    activeSongIndex = null;
    render();
    return;
  }

  if (!track.file) {
    const status = document.querySelector("#song-player-status");
    if (status) status.textContent = `Add this track's file path in the songs list in script.js to play ${track.title}.`;
    return;
  }

  song.pause();
  song.src = track.file;
  song.loop = false;
  activeSongIndex = index;
  try {
    await song.play();
    render();
  } catch {
    activeSongIndex = null;
    const status = document.querySelector("#song-player-status");
    if (status) status.textContent = `Could not play ${track.title}. Check its file path in script.js.`;
  }
}

function chooseAnswer(choice) {
  const question = quizQuestions[state.quizIndex];
  const correctAnswers = Array.isArray(question.correct)
    ? question.correct
    : [question.correct];
  if (!correctAnswers.includes(choice)) {
    try { sessionStorage.setItem("quiz-step", String(state.quizIndex)); } catch { /* Storage can be disabled. */ }
    go("wrong");
    return;
  }
  if (state.quizIndex === quizQuestions.length - 1) {
    try { sessionStorage.removeItem("quiz-step"); } catch { /* Storage can be disabled. */ }
    go("flowers");
    return;
  }
  state.quizIndex += 1;
  try { sessionStorage.setItem("quiz-step", String(state.quizIndex)); } catch { /* Storage can be disabled. */ }
  render();
}

function moveNoButton() {
  const noButton = document.querySelector('[data-action="no-click"]');
  if (!noButton || noConfirmation) return;
  noMoves += 1;
  if (noMoves < 5) {
    noButton.style.transform = `translate(${Math.random() * 120 - 60}px, ${Math.random() * 70 - 35}px)`;
  }
}

function startPromise() {
  if (state.promiseDone || state.promiseHolding) return;
  state.promiseHolding = true;
  promiseProgress = 0;
  const started = performance.now();
  const update = now => {
    if (!state.promiseHolding) return;
    promiseProgress = Math.min(100, (now - started) / 30);
    const control = document.querySelector(".fingerprint");
    const status = document.querySelector('[role="status"]');
    if (control) control.style.setProperty("--progress", `${promiseProgress}%`);
    if (status) status.textContent = `verifying promise… ${Math.round(promiseProgress)}%`;
    if (promiseProgress >= 100) {
      state.promiseHolding = false;
      state.promiseDone = true;
      render();
      return;
    }
    promiseTimer = requestAnimationFrame(update);
  };
  promiseTimer = requestAnimationFrame(update);
}

function stopPromise() {
  if (!state.promiseHolding) return;
  state.promiseHolding = false;
  cancelAnimationFrame(promiseTimer);
  render();
}

app.addEventListener("click", event => {
  const key = event.target.closest("[data-key]");
  if (key) { enterDigit(key.dataset.key); return; }
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;
  if (action === "wrong-continue") {
    showWrongContinuePopup = true;
    render();
    playPopupAudio();
    document.querySelector('[data-action="retry-wrong-question"]')?.focus({ preventScroll: true });
    return;
  }
  if (action === "retry-wrong-question") {
    stopPopupAudio();
    showWrongContinuePopup = false;
    go("quiz");
    return;
  }
  if (action === "no-page") {
    showNoPopup = true;
    render();
    return;
  }
  if (action === "open-letter-confirm") {
    showNoPopup = false;
    noConfirmation = false;
    go("access");
    return;
  }
  if (action === "confirm-no") {
    showNoPopup = false;
    go("no");
    return;
  }
  if (action === "dismiss-lock-error") {
    state.lockWrong = false;
    state.lockCode = "";
    render();
    return;
  }
  if (action === "play-song") { playSong(Number(control.dataset.songIndex)); return; }
  if (action === "memory") {
    const selected = control.classList.contains("selected");
    document.querySelectorAll(".memory.selected").forEach(card => {
      card.classList.remove("selected");
      card.setAttribute("aria-pressed", "false");
    });
    if (!selected) {
      control.classList.add("selected");
      control.setAttribute("aria-pressed", "true");
    }
    return;
  }
  if (action.startsWith("answer-")) { chooseAnswer(Number(action.slice(7))); return; }
  if (action === "hold") { startPromise(); return; }
  if (action === "no-click") {
    if (noMoves >= 5) { noConfirmation = true; render(); }
    else moveNoButton();
    return;
  }
  if (action === "clear-no") { noConfirmation = false; render(); return; }
  if (action === "restart") {
    try { sessionStorage.removeItem("quiz-step"); } catch { /* Storage can be disabled. */ }
    state.lockCode = ""; state.quizIndex = 0; state.promiseDone = false; state.lockWrong = false;
    noMoves = 0; noConfirmation = false; go("lock"); return;
  }
  if (pages[action]) go(action);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && showWrongContinuePopup) {
    stopPopupAudio();
    showWrongContinuePopup = false;
    render();
    document.querySelector('[data-action="wrong-continue"]')?.focus({ preventScroll: true });
  }
});

window.addEventListener("pagehide", () => popupAudio.pause());

app.addEventListener("pointerdown", event => {
  if (event.target.closest('[data-action="hold"]')) startPromise();
});
app.addEventListener("pointerup", stopPromise);
app.addEventListener("pointercancel", stopPromise);
app.addEventListener("pointerleave", event => {
  if (event.target === app) stopPromise();
});
app.addEventListener("pointerover", event => {
  if (event.target.closest('[data-action="no-click"]')) moveNoButton();
});

musicButton.addEventListener("click", async () => {
  if (song.paused) {
    try {
      await song.play();
      musicButton.setAttribute("aria-pressed", "true");
      musicButton.setAttribute("aria-label", "Turn the music off");
      musicButton.title = "Pause our song";
    } catch {
      musicButton.title = "Tap again to play our song";
    }
  } else {
    song.pause();
    activeSongIndex = null;
    musicButton.setAttribute("aria-pressed", "false");
    musicButton.setAttribute("aria-label", "Turn the music on");
    musicButton.title = "Play our song";
  }
  if (currentPage() === "songs") render();
});

song.addEventListener("ended", () => {
  activeSongIndex = null;
  if (currentPage() === "songs") render();
});

window.addEventListener("hashchange", render);
// The separate amenities preview can open the letter directly.
const letterPreview = new URLSearchParams(window.location.search).get("preview") === "letter";
window.location.hash = letterPreview ? "/letter" : "/lock";
render();

