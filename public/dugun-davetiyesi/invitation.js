// @ts-check

/** @param {string} id */
function requiredElement(id) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing invitation element: #${id}`);
  return element;
}

/** @param {"kapali" | "temiz" | "acilis"} scene @param {boolean} mobile */
function gardenAsset(scene, mobile) {
  const variant = mobile ? "mobil-1080x1920" : "masaustu-1920x1080";
  const extension = scene === "acilis" ? "mp4" : "png";
  return `/dugun-davetiyesi/first-screen/garden-${scene}-${variant}.${extension}`;
}

/** @param {() => Promise<void>} startMusic */
function setupEnvelope(startMusic) {
  const invitation = requiredElement("invitation");
  const title = requiredElement("invitation-title");
  const heroImageElement = requiredElement("invitation-hero-art");
  if (!(heroImageElement instanceof HTMLImageElement)) {
    throw new Error("Missing invitation garden image");
  }
  const heroImage = /** @type {HTMLImageElement} */ (heroImageElement);
  const mobileViewport = window.matchMedia("(max-width: 640px)");
  if (window.location.hash) {
    heroImage.src = gardenAsset("temiz", mobileViewport.matches);
    return;
  }

  const screen = requiredElement("envelope-screen");
  const closedImageElement = requiredElement("closed-garden-image");
  const videoElement = requiredElement("garden-opening-video");
  const buttonElement = requiredElement("open-invitation");
  const caption = requiredElement("garden-caption");
  const status = requiredElement("opening-status");
  if (!(buttonElement instanceof HTMLButtonElement) ||
      !(closedImageElement instanceof HTMLImageElement) ||
      !(videoElement instanceof HTMLVideoElement)) {
    throw new Error("Missing garden opening controls");
  }
  const button = /** @type {HTMLButtonElement} */ (buttonElement);
  const video = /** @type {HTMLVideoElement} */ (videoElement);
  const closedImage = /** @type {HTMLImageElement} */ (closedImageElement);
  closedImage.src = gardenAsset("kapali", mobileViewport.matches);
  /** @type {Promise<void>} */
  let heroImageReady = Promise.resolve();

  async function showInvitation() {
    if (screen.dataset.stage === "done") return;
    screen.dataset.stage = "done";
    button.disabled = true;
    video.pause();
    video.hidden = true;
    caption.textContent = "Davetiye açılıyor…";
    status.textContent = "Davetiye açılıyor.";
    await heroImageReady;
    screen.hidden = true;
    invitation.hidden = false;
    invitation.classList.add("hero-enter");
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }

  async function playOpeningVideo() {
    screen.dataset.stage = "opening";
    button.hidden = true;
    caption.textContent = "Bahçemizin kapıları açılıyor…";
    status.textContent = "Açılış videosu oynatılıyor.";

    const mobile = mobileViewport.matches;
    video.poster = gardenAsset("kapali", mobile);
    video.src = gardenAsset("acilis", mobile);
    video.hidden = false;
    video.load();

    try {
      await video.play();
    } catch {
      if (screen.dataset.stage === "opening") {
        void showInvitation();
      }
    }
  }

  video.addEventListener("ended", () => void showInvitation());
  video.addEventListener("error", () => {
    if (screen.dataset.stage === "opening") {
      void showInvitation();
    }
  });

  button.addEventListener("click", () => {
    if (screen.dataset.stage === "closed") {
      void startMusic();
      const mobile = mobileViewport.matches;
      closedImage.src = gardenAsset("kapali", mobile);
      heroImage.src = gardenAsset("temiz", mobile);
      heroImageReady = heroImage.decode().catch(() => undefined);
      void playOpeningVideo();
      return;
    }

    if (screen.dataset.stage === "opening") {
      void showInvitation();
      return;
    }

    void showInvitation();
  });

  invitation.hidden = true;
  screen.hidden = false;
}

function setupSectionReveals() {
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("reveal-in");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
}

function setupCountdown() {
  const time = document.querySelector(".hero-date time");
  if (!(time instanceof HTMLTimeElement)) throw new Error("Missing ceremony time");

  const deadline = Date.parse(time.dateTime);
  if (!Number.isFinite(deadline)) throw new Error("Invalid ceremony time");

  const clock = requiredElement("countdown-clock");
  const caption = requiredElement("countdown-caption");
  const fields = ["days", "hours", "minutes", "seconds"].map(requiredElement);

  function tick() {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      caption.textContent = "Nikâh vakti!";
      clock.hidden = true;
      return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const parts = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ];

    fields.forEach((field, index) => {
      field.textContent = String(parts[index]).padStart(2, "0");
    });
    clock.hidden = false;
    window.setTimeout(tick, remaining % 1000 || 1000);
  }

  tick();
}

function setupMusic() {
  const buttonElement = requiredElement("music-toggle");
  const audioElement = requiredElement("invitation-music");
  const status = requiredElement("music-status");
  if (!(buttonElement instanceof HTMLButtonElement) ||
      !(audioElement instanceof HTMLAudioElement)) {
    throw new Error("Missing invitation music controls");
  }
  const button = /** @type {HTMLButtonElement} */ (buttonElement);
  const audio = /** @type {HTMLAudioElement} */ (audioElement);
  audio.volume = 0.1;

  function syncButton() {
    const playing = !audio.paused && !audio.ended;
    button.dataset.playing = String(playing);
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Müziği duraklat" : "Müziği başlat");
  }

  async function startMusic() {
    button.disabled = true;
    button.removeAttribute("data-error");
    setStatus(status, "Müzik başlatılıyor.");
    try {
      await audio.play();
      setStatus(status, "Müzik çalıyor.");
    } catch {
      syncButton();
      button.dataset.error = "true";
      setStatus(status, "Müzik başlatılamadı. Tekrar deneyin.", true);
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener("click", () => {
    if (audio.paused || audio.ended) {
      void startMusic();
      return;
    }

    audio.pause();
    setStatus(status, "Müzik duraklatıldı.");
  });
  audio.addEventListener("play", syncButton);
  audio.addEventListener("pause", syncButton);
  audio.addEventListener("ended", syncButton);
  audio.addEventListener("error", () => {
    syncButton();
    button.dataset.error = "true";
    setStatus(status, "Müzik dosyası yüklenemedi.", true);
  });

  syncButton();
  button.hidden = false;
  return startMusic;
}

/**
 * @param {HTMLElement} element
 * @param {string} message
 * @param {boolean} [error]
 */
function setStatus(element, message, error = false) {
  element.textContent = message;
  element.toggleAttribute("data-error", error);
}

/** @typedef {{id: number, display_name: string, message: string}} Note */

/** @param {unknown} note @returns {note is Note} */
function isNote(note) {
  return typeof note === "object" && note !== null &&
    "id" in note && Number.isSafeInteger(note.id) &&
    "display_name" in note && typeof note.display_name === "string" &&
    "message" in note && typeof note.message === "string";
}

function setupGuestbook() {
  const guestbook = requiredElement("hatira-notunuz");
  const formStatus = requiredElement("form-status");
  const projectUrl = guestbook.dataset.supabaseUrl?.trim();
  const key = guestbook.dataset.supabaseKey?.trim();

  if (!projectUrl && !key) {
    setStatus(formStatus, "Hatıra defteri henüz kullanıma açık değil.");
    return;
  }

  if (!projectUrl || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(projectUrl) ||
      !key?.startsWith("sb_publishable_")) {
    setStatus(formStatus, "Hatıra defteri bağlantısı ayarlanmamış.", true);
    return;
  }

  const form = requiredElement("note-form");
  const name = requiredElement("guest-name");
  const message = requiredElement("guest-note");
  const moreButton = requiredElement("more-notes");
  const fieldset = form.querySelector("fieldset");
  if (!(form instanceof HTMLFormElement) || !(fieldset instanceof HTMLFieldSetElement) ||
      !(name instanceof HTMLInputElement) || !(message instanceof HTMLTextAreaElement) ||
      !(moreButton instanceof HTMLButtonElement)) {
    throw new Error("Missing guestbook form controls");
  }

  const submitButton = form.querySelector("button");
  if (!submitButton) throw new Error("Missing guestbook submit button");

  const notes = requiredElement("published-notes");
  const list = requiredElement("note-list");
  const notesStatus = requiredElement("notes-status");
  const endpoint = new URL("/rest/v1/wedding_guestbook", projectUrl);
  const headers = { apikey: key };
  const pageSize = 12;
  /** @type {number | undefined} */
  let beforeId;

  const loadNotes = async () => {
    moreButton.disabled = true;
    setStatus(notesStatus, "Notlar yükleniyor…");

    const url = new URL(endpoint);
    url.searchParams.set("select", "id,display_name,message");
    url.searchParams.set("order", "id.desc");
    url.searchParams.set("limit", String(pageSize + 1));
    if (beforeId !== undefined) url.searchParams.set("id", `lt.${beforeId}`);

    try {
      const response = await fetch(url, { headers, cache: "no-store" });
      if (!response.ok) throw new Error(`Guestbook read failed: ${response.status}`);
      /** @type {unknown} */
      const result = await response.json();
      if (!Array.isArray(result) || !result.every(isNote)) throw new Error("Invalid guestbook response");

      for (const note of result.slice(0, pageSize)) {
        const row = document.createElement("li");
        const body = document.createElement("p");
        const author = document.createElement("strong");
        body.textContent = note.message;
        author.textContent = note.display_name;
        row.append(body, author);
        list.append(row);
      };

      setStatus(notesStatus, list.childElementCount ? "" : "Henüz yayımlanmış bir not yok.");
      if (result.length > pageSize) beforeId = result[pageSize - 1].id;
      moreButton.hidden = result.length <= pageSize;
      moreButton.textContent = "Daha fazla not";
    } catch {
      setStatus(notesStatus, "Yayımlanmış notlar yüklenemedi.", true);
      moreButton.hidden = false;
      moreButton.textContent = "Tekrar dene";
    } finally {
      moreButton.disabled = false;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    const displayName = name.value.trim();
    const noteMessage = message.value.trim();
    if (!displayName || !noteMessage) {
      setStatus(formStatus, "Lütfen isminizi ve notunuzu yazın.", true);
      (displayName ? message : name).focus();
      return;
    }

    submitButton.disabled = true;
    setStatus(formStatus, "Notunuz gönderiliyor…");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ display_name: displayName, message: noteMessage }),
      });
      if (!response.ok) throw new Error(`Guestbook submission failed: ${response.status}`);

      form.reset();
      setStatus(formStatus, "Notunuz onaylandığında yayınlanacak. Teşekkür ederiz!");
    } catch {
      setStatus(formStatus, "Gönderim doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.", true);
    } finally {
      submitButton.disabled = false;
    }
  });

  fieldset.disabled = false;
  notes.hidden = false;
  moreButton.addEventListener("click", loadNotes);
  void loadNotes();
}

setupEnvelope(setupMusic());
setupSectionReveals();
setupCountdown();
setupGuestbook();
