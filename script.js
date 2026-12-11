// =================================================================
// YEONSEO CHAE — PORTFOLIO SCRIPT
//
// 1.  Element references
// 2.  Videos
// 3.  Page switching
// 4.  Clicks (thumbnails, header, top bar)
// 5.  Light / dark mode
// 6.  Smooth scrolling + hide header on scroll
// 7.  Image sliders
// 8.  Wiggly text
// 9.  Two images side by side
// 10. Off-the-Clock gallery + pop-up (lightbox)
// 11. Start on the Work page
// =================================================================


// =================================================================
// 1. ELEMENT REFERENCES
// =================================================================

const layout = document.querySelector(".layout");
const thirdColumn = document.querySelector(".column.third");
const fourthColumn = document.querySelector(".column.fourth");

const thumbnailGrid = document.getElementById("thumbnails");
const thumbnails = document.querySelectorAll(".thumb");
const playPage = document.getElementById("play");
const aboutLanding = document.getElementById("about-landing");

const projects = document.querySelectorAll(".column.fourth > .project");
const descriptions = document.querySelectorAll(".column.third .description");

const nameButton = document.querySelector(".myname");
const workButton = document.querySelector(".work-btn");
const playButton = document.querySelector(".play-btn");
const aboutButton = document.querySelector(".about-btn");
const themeToggle = document.getElementById("toggle");

const backButton = document.getElementById("back-to-thumbs");
const toTopButton = document.getElementById("to-top");

// Everything that scrolls (columns, About page, and the whole page on phones)
const scrollAreas = document.querySelectorAll(".column, .about-landing, .layout");


// =================================================================
// 2. VIDEOS
// =================================================================

function pauseAllVideos() {
  document.querySelectorAll("video").forEach(video => video.pause());
}

function playVideos(container) {
  if (!container) return;

  container.querySelectorAll("video").forEach(video => {
    // Videos with controls (like the A to Z film) wait for a click
    if (video.hasAttribute("controls")) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.warn("Video could not autoplay:", video.currentSrc, error);
      });
    }
  });
}


// =================================================================
// 3. PAGE SWITCHING
// =================================================================

// Scrolls every area back to the top and brings the header back
function scrollAllToTop() {
  if (layout) layout.scrollTop = 0;
  if (thirdColumn) thirdColumn.scrollTop = 0;
  if (fourthColumn) fourthColumn.scrollTop = 0;
  if (aboutLanding) aboutLanding.scrollTop = 0;
  document.body.classList.remove("header-hidden");
}

// page is one of: "work", "play", "about", "project"
function setPage(page) {
  pauseAllVideos();

  // Forget which project was open (the sun goes back to its normal color)
  delete document.body.dataset.project;

  // Hide everything first
  projects.forEach(project => project.classList.remove("active"));
  descriptions.forEach(description => description.classList.remove("active"));
  if (thumbnailGrid) thumbnailGrid.classList.remove("active");
  if (playPage) playPage.classList.remove("active");
  if (aboutLanding) aboutLanding.classList.remove("active");

  // Page classes on <body> drive the layout in style.css
  document.body.classList.toggle("project-open", page === "project");
  document.body.classList.toggle("thumbs-open", page === "work" || page === "play");
  document.body.classList.toggle("work-open", page === "work");

  // Header: the current page is black, the others gray.
  // A project counts as part of Work.
  if (workButton) workButton.classList.toggle("active", page === "work" || page === "project");
  if (playButton) playButton.classList.toggle("active", page === "play");
  if (aboutButton) aboutButton.classList.toggle("active", page === "about");

  scrollAllToTop();
}

function showThumbnails() {
  setPage("work");
  if (thumbnailGrid) thumbnailGrid.classList.add("active");
  playVideos(thumbnailGrid);
}

function showPlay() {
  setPage("play");
  if (playPage) playPage.classList.add("active");
  playVideos(playPage);
}

function showAboutLanding() {
  setPage("about");
  if (aboutLanding) aboutLanding.classList.add("active");
}

function showProject(projectId) {
  const selectedProject = document.getElementById(projectId);

  if (!selectedProject || !selectedProject.classList.contains("project")) {
    console.error("Project container not found:", projectId);
    return;
  }

  setPage("project");

  // Remember which project is open, so CSS can color the sun for it
  document.body.dataset.project = projectId;

  selectedProject.classList.add("active");
  const selectedDescription = document.getElementById("desc-" + projectId);
  if (selectedDescription) selectedDescription.classList.add("active");

  playVideos(selectedProject);
  playVideos(selectedDescription);
}


// =================================================================
// 4. CLICKS
// =================================================================

// Thumbnails open their project
thumbnails.forEach(thumb => {
  thumb.addEventListener("click", () => showProject(thumb.dataset.project));

  // Thumbnails that aren't real <button>s (like the one with a slider)
  // still open with Enter or Space on the keyboard
  if (thumb.tagName !== "BUTTON") {
    thumb.addEventListener("keydown", e => {
      if (e.target !== thumb) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showProject(thumb.dataset.project);
      }
    });
  }
});

// Header
if (nameButton) nameButton.addEventListener("click", showThumbnails);
if (workButton) workButton.addEventListener("click", showThumbnails);
if (playButton) playButton.addEventListener("click", showPlay);
if (aboutButton) aboutButton.addEventListener("click", showAboutLanding);

// Project top bar: "← All work" and the caret (jumps straight to the top)
if (backButton) backButton.addEventListener("click", showThumbnails);
if (toTopButton) toTopButton.addEventListener("click", scrollAllToTop);


// =================================================================
// 5. LIGHT / DARK MODE
// =================================================================

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    document.body.classList.toggle("light-mode");

    // Tells screen readers whether dark mode is on
    const isDark = document.body.classList.contains("dark-mode");
    themeToggle.setAttribute("aria-checked", isDark ? "true" : "false");
  });
}


// =================================================================
// 6. SMOOTH SCROLLING + HIDE HEADER ON SCROLL
// =================================================================

// Mouse-wheel scrolling glides instead of jumping.
// SMOOTH_EASE: higher = snappier, lower = floatier.
// 0.12 settles in a bit under half a second.
const SMOOTH_EASE = 0.12;

// The header slides away when you scroll down.
// It comes back when you reach the top, and on the Work page
// also as soon as you scroll up.
const HIDE_AFTER = 40; // pixels from the top before the header can hide
const SHOW_ON_UP = 6;  // pixels of scrolling up that bring the header back (Work page)

function addSmoothScroll(el) {
  let target = el.scrollTop;
  let current = el.scrollTop;
  let frame = null;

  function step() {
    // If something else moved the scroll (page switch, keyboard), stop
    if (Math.abs(el.scrollTop - Math.round(current)) > 2) {
      frame = null;
      return;
    }

    current += (target - current) * SMOOTH_EASE;

    if (Math.abs(target - current) < 0.5) {
      current = target;
      el.scrollTop = current;
      frame = null;
      return;
    }

    el.scrollTop = current;
    frame = requestAnimationFrame(step);
  }

  el.addEventListener("wheel", event => {
    // Leave pinch-zoom and sideways scrolling alone
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;

    event.preventDefault();

    // Convert line/page scroll units to pixels
    let delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 16;
    if (event.deltaMode === 2) delta *= el.clientHeight;

    // Start from the real position if no glide is running
    if (!frame) {
      target = el.scrollTop;
      current = el.scrollTop;
    }

    target = Math.max(0, Math.min(max, target + delta));
    if (!frame) frame = requestAnimationFrame(step);
  }, { passive: false });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

scrollAreas.forEach(el => {
  // Skip smooth scrolling for people who've turned on "reduce motion"
  if (!reduceMotion) addSmoothScroll(el);

  let lastTop = el.scrollTop;

  el.addEventListener("scroll", () => {
    const top = el.scrollTop;
    const moved = top - lastTop;

    // Only the Work page brings the header back when scrolling up
    const onWorkPage = thumbnailGrid && thumbnailGrid.classList.contains("active");
    const scrollingUp = moved < -SHOW_ON_UP;

    if (top <= HIDE_AFTER || (onWorkPage && scrollingUp)) {
      // Near the top (any page), or scrolling up on the Work page: show the header
      document.body.classList.remove("header-hidden");
    } else if (moved > 0) {
      // Scrolling down: hide it
      document.body.classList.add("header-hidden");
    }

    // Only remember the position once it has moved enough to count,
    // so slow scrolling up still adds up
    if (Math.abs(moved) > SHOW_ON_UP || top <= HIDE_AFTER) lastTop = top;
  }, { passive: true });
});


// =================================================================
// 7. IMAGE SLIDERS
// =================================================================
// Every .slider (in projects) and .thumb-slider (in thumbnails) gets
// working arrows and swipe on phones. The loop is seamless: after the
// last image it slides forward to the first, and the same backwards.

document.querySelectorAll(".slider, .thumb-slider").forEach(slider => {
  const track = slider.querySelector(".slider-track");
  const win = slider.querySelector(".slider-window");
  const prevBtn = slider.querySelector(".slider-prev");
  const nextBtn = slider.querySelector(".slider-next");
  const isThumb = slider.classList.contains("thumb-slider");

  const realSlides = Array.from(track.children);
  const count = realSlides.length;
  if (count === 0) return;

  // Hidden copies: last image at the start, first image at the end
  if (count > 1) {
    const firstCopy = realSlides[0].cloneNode(true);
    const lastCopy = realSlides[count - 1].cloneNode(true);
    firstCopy.setAttribute("aria-hidden", "true");
    lastCopy.setAttribute("aria-hidden", "true");
    track.appendChild(firstCopy);
    track.insertBefore(lastCopy, realSlides[0]);
  }

  const allSlides = track.children;
  let pos = count > 1 ? 1 : 0; // position in allSlides (1 = first real image)
  let moving = false;

  // The frame takes the height of the image showing, so shorter images
  // don't leave a gap underneath. Thumbnails keep their fixed shape.
  function fitHeight() {
    if (isThumb) return;
    const h = allSlides[pos].offsetHeight;
    win.style.height = h > 0 ? h + "px" : "";
  }

  function show(animate) {
    if (!animate) track.style.transition = "none";
    track.style.transform = "translateX(" + (-100 * pos) + "%)";
    if (!animate) {
      track.offsetHeight; // apply the jump instantly
      track.style.transition = "";
    }
    fitHeight();
  }

  function move(step) {
    if (count < 2 || moving) return;
    moving = true;
    pos += step;
    show(true);
  }

  // After sliding onto a copy, jump silently to the real image
  track.addEventListener("transitionend", e => {
    if (e.target !== track || e.propertyName !== "transform") return;
    if (pos === count + 1) { pos = 1; show(false); }
    if (pos === 0) { pos = count; show(false); }
    moving = false;
  });

  // Re-fit when images load, the window resizes, or the project opens
  const watcher = new ResizeObserver(fitHeight);
  Array.from(allSlides).forEach(slide => watcher.observe(slide));

  // stopPropagation: in a thumbnail, the arrows change the image
  // without also opening the project
  if (prevBtn) prevBtn.addEventListener("click", e => { e.stopPropagation(); move(-1); });
  if (nextBtn) nextBtn.addEventListener("click", e => { e.stopPropagation(); move(1); });

  // Swipe left/right on phones
  let startX = null;
  track.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
    startX = null;
  });

  show(false);
});


// =================================================================
// 8. WIGGLY TEXT ON HOVER
// =================================================================
// Splits any .wiggle-text into single letters, each with its own
// random wiggle. WIGGLE_AMOUNT: higher = wilder.

const WIGGLE_AMOUNT = 1;

document.querySelectorAll(".wiggle-text").forEach(el => {
  const text = el.textContent.trim().replace(/\s+/g, " ");
  const random = (min, max) => (min + Math.random() * (max - min)).toFixed(2);

  el.textContent = "";

  // Hidden copy of the sentence for screen readers
  const readable = document.createElement("span");
  readable.className = "sr-only";
  readable.textContent = text;
  el.appendChild(readable);

  const words = text.split(" ");
  words.forEach((word, i) => {
    const wordSpan = document.createElement("span");
    wordSpan.className = "wiggle-word";
    wordSpan.setAttribute("aria-hidden", "true");

    for (const char of word) {
      const letter = document.createElement("span");
      letter.className = "wiggle-letter";
      letter.textContent = char;
      letter.style.setProperty("--x", random(-2, 2) * WIGGLE_AMOUNT + "px");
      letter.style.setProperty("--y", random(-3, 3) * WIGGLE_AMOUNT + "px");
      letter.style.setProperty("--r", random(-14, 14) * WIGGLE_AMOUNT + "deg");
      letter.style.setProperty("--t", random(0.25, 0.5) + "s");
      letter.style.setProperty("--d", random(-0.5, 0) + "s");
      wordSpan.appendChild(letter);
    }

    el.appendChild(wordSpan);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
});


// =================================================================
// 9. TWO IMAGES SIDE BY SIDE: SAME HEIGHT, FULL WIDTH
// =================================================================
// Each image in a .project-row.two-col gets a share of the width
// that matches its shape, so both end up the same height.

document.querySelectorAll(".project-row.two-col img").forEach(img => {
  function balance() {
    if (img.naturalWidth && img.naturalHeight) {
      img.style.flexGrow = img.naturalWidth / img.naturalHeight;
    }
  }
  if (img.complete) balance();
  img.addEventListener("load", balance);
});


// =================================================================
// 10. OFF-THE-CLOCK GALLERY + POP-UP (LIGHTBOX)
// =================================================================
// Each gallery image tells the CSS its shape (width ÷ height), so
// horizontal and vertical images share one height within a row.
//
// Clicking an image opens it large, with its data-title above.
// Arrows, the keyboard's left/right keys, or a swipe on phones move
// through the same gallery. Click outside the image or press Esc to close.

// Build the pop-up
const lightbox = document.createElement("div");
lightbox.className = "lightbox";
lightbox.setAttribute("role", "dialog");
lightbox.setAttribute("aria-modal", "true");
lightbox.setAttribute("aria-label", "Enlarged image");

const lightboxFigure = document.createElement("figure");
lightboxFigure.className = "lightbox-figure";

const lightboxTitle = document.createElement("figcaption");
lightboxTitle.className = "lightbox-title";

const lightboxImg = document.createElement("img");
lightboxImg.alt = "";

lightboxFigure.append(lightboxTitle, lightboxImg);

const lightboxPrev = document.createElement("button");
lightboxPrev.className = "lightbox-btn lightbox-prev";
lightboxPrev.type = "button";
lightboxPrev.setAttribute("aria-label", "Previous image");
lightboxPrev.textContent = "←";

const lightboxNext = document.createElement("button");
lightboxNext.className = "lightbox-btn lightbox-next";
lightboxNext.type = "button";
lightboxNext.setAttribute("aria-label", "Next image");
lightboxNext.textContent = "→";

lightbox.append(lightboxPrev, lightboxFigure, lightboxNext);
document.body.appendChild(lightbox);

let lightboxImages = []; // the images in the gallery that was clicked
let lightboxIndex = 0;

function showLightboxImage(index) {
  const count = lightboxImages.length;
  lightboxIndex = (index + count) % count; // loops around
  const img = lightboxImages[lightboxIndex];

  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  lightboxTitle.textContent = img.dataset.title || "";

  // Hide the arrows if the gallery has only one image
  const many = count > 1;
  lightboxPrev.style.display = many ? "" : "none";
  lightboxNext.style.display = many ? "" : "none";
}

function openLightbox(img) {
  lightboxImages = Array.from(img.closest(".play-gallery").querySelectorAll("img"));
  showLightboxImage(lightboxImages.indexOf(img));
  lightbox.classList.add("open");
}

function closeLightbox() {
  lightbox.classList.remove("open");
}

// Gallery images: set their shape and open the pop-up on click
document.querySelectorAll(".play-gallery img").forEach(img => {
  function setShape() {
    if (img.naturalWidth && img.naturalHeight) {
      img.style.setProperty("--ar", img.naturalWidth / img.naturalHeight);
    }
  }
  if (img.complete) setShape();
  img.addEventListener("load", setShape);

  img.addEventListener("click", () => openLightbox(img));
});

lightboxPrev.addEventListener("click", () => showLightboxImage(lightboxIndex - 1));
lightboxNext.addEventListener("click", () => showLightboxImage(lightboxIndex + 1));

// Clicking the dark area (not the image, title or arrows) closes it
lightbox.addEventListener("click", e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showLightboxImage(lightboxIndex - 1);
  if (e.key === "ArrowRight") showLightboxImage(lightboxIndex + 1);
});

// Swipe left/right on phones
let lightboxStartX = null;
lightbox.addEventListener("touchstart", e => { lightboxStartX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", e => {
  if (lightboxStartX === null) return;
  const dx = e.changedTouches[0].clientX - lightboxStartX;
  if (Math.abs(dx) > 40) showLightboxImage(lightboxIndex + (dx < 0 ? 1 : -1));
  lightboxStartX = null;
});


// =================================================================
// 11. START ON THE WORK PAGE
// =================================================================

showThumbnails();