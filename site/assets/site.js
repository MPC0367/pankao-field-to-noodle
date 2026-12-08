(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const wrap = (value, count) => ((value % count) + count) % count;
  const number = (value) => String(value + 1).padStart(2, "0");

  function navigation() {
    const mast = $(".mast");
    const toggle = $(".menu-toggle", mast);
    const nav = $("nav", mast);
    mast.classList.add("menu-ready");
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation",
      );
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", () =>
      setOpen(toggle.getAttribute("aria-expanded") !== "true"),
    );
    nav.addEventListener("click", () => setOpen(false));
    document.addEventListener("click", (event) => {
      if (!mast.contains(event.target)) setOpen(false);
    });
    mast.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !mast.contains(event.relatedTarget))
        setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        setOpen(false);
        toggle.focus();
      }
    });
    matchMedia("(max-width: 490px)").addEventListener("change", () =>
      setOpen(false),
    );
    if (!$("#products")) return;
    const locations = [
      [$(".hero"), "home"],
      [$("#products"), "products"],
      [$("#kitchen"), "products"],
      [$("#about"), "about"],
      [$("#contact"), "contact"],
    ];
    const links = $$("[data-nav]", nav);
    function mark() {
      let active = "home";
      for (const [section, id] of locations) {
        if (
          section.getBoundingClientRect().top <=
          mast.offsetHeight + innerHeight * 0.25
        )
          active = id;
      }
      links.forEach((link) => {
        if (link.dataset.nav === active)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    let frame = 0;
    addEventListener(
      "scroll",
      () => {
        if (!frame)
          frame = requestAnimationFrame(() => {
            mark();
            frame = 0;
          });
      },
      { passive: true },
    );
    mark();
  }

  function openingMark() {
    const root = document.documentElement;
    if (!root.classList.contains("with-intro")) return;
    const started = performance.now();
    const listeners = new AbortController();
    let timer = 0;
    function reveal() {
      root.classList.remove("with-intro");
      listeners.abort();
      clearTimeout(timer);
    }
    for (const event of [
      "pointerdown",
      "wheel",
      "touchstart",
      "keydown",
      "pagehide",
    ]) {
      window.addEventListener(event, reveal, {
        passive: true,
        signal: listeners.signal,
      });
    }
    motion.addEventListener("change", reveal, { signal: listeners.signal });
    const firstPhoto = document.querySelector(".hero-shot picture img");
    // Let the seal finish drawing on a fast connection. A stalled image cannot hold the page.
    timer = setTimeout(reveal, 2100);
    firstPhoto
      .decode()
      .catch(() => {})
      .then(() => {
        if (listeners.signal.aborted) return;
        clearTimeout(timer);
        timer = setTimeout(
          reveal,
          Math.max(0, 1340 - (performance.now() - started)),
        );
      });
  }

  function landscapeMotion(hero) {
    const field = hero.querySelector(".hero-shot");
    const image = field.querySelector("img");
    const canvas = field.querySelector("canvas");
    const passage = hero.parentElement;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      document.documentElement.classList.remove("scroll-art");
      return;
    }
    let frame = 0;
    let visible = true;
    let active = true;
    let geometry;
    let lastProgress = -1;
    const sourcePhoto = new Image();
    sourcePhoto.addEventListener("load", resize);

    // Regions follow the actual horizon, hill country and paddies in the source photo.
    // Blend between planes so the tree canopy and the shelter stay continuous.
    function blend(value, start, end) {
      const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
      return t * t * (3 - 2 * t);
    }
    function measure() {
      if (!image.complete || !image.naturalWidth) return;
      // Canvas crops use physical source pixels; srcset intrinsic sizes are density-corrected.
      if (sourcePhoto.src !== image.currentSrc)
        sourcePhoto.src = image.currentSrc;
      if (!sourcePhoto.complete || !sourcePhoto.naturalWidth) return;
      const width = field.clientWidth,
        height = field.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 1.5, 2160 / width);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      const iw = sourcePhoto.naturalWidth,
        ih = sourcePhoto.naturalHeight;
      const cover = Math.max(canvas.width / iw, canvas.height / ih);
      const sw = canvas.width / cover,
        sh = canvas.height / cover;
      const narrow = matchMedia("(max-width: 700px)").matches;
      const sx = (iw - sw) * (narrow ? 0.64 : 0.55);
      const sy = (ih - sh) * (narrow ? 0.5 : 0.53);
      const bands = Math.ceil(Math.min(height, 1080) / 4);
      const rows = [];
      for (let i = 0; i <= bands; i++) {
        const y = i / bands,
          sourceY = sy + y * sh,
          terrainY = sourceY / ih;
        const ridges = blend(terrainY, 0.14, 0.36);
        const paddies = blend(terrainY, 0.36, 0.68);
        const zoom = 0.025 + 0.105 * ridges + 0.21 * paddies;
        const lift = 0.003 + 0.047 * ridges + 0.057 * paddies;
        rows.push({ y, sourceY, zoom, travel: (y - 0.53) * zoom - lift });
      }
      geometry = { sx, sy, sw, sh, rows, axis: narrow ? 0.64 : 0.72 };
      lastProgress = -1;
    }
    function paint() {
      frame = 0;
      if (!visible || motion.matches) return;
      if (!geometry || sourcePhoto.src !== image.currentSrc) measure();
      if (!geometry) return;
      passage.classList.add("has-depth");
      const distance = hero.offsetHeight;
      const top =
        document.querySelector(".mast").offsetHeight -
        passage.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, top / (distance * 0.85)));
      if (Math.abs(progress - lastProgress) < 0.0004) return;
      lastProgress = progress;
      hero.style.setProperty(
        "--story-travel",
        (-36 * progress).toFixed(2) + "px",
      );
      hero.style.setProperty("--scene-zoom", (1 + 0.09 * progress).toFixed(5));
      if (!active) return;
      const { sx, sy, sw, sh, rows, axis } = geometry;
      const width = canvas.width,
        height = canvas.height;
      if (!progress) {
        context.drawImage(sourcePhoto, sx, sy, sw, sh, 0, 0, width, height);
      } else {
        // Adjacent strips share rounded destination edges: no transparent seams or double horizons.
        for (let i = 0; i < rows.length - 1; i++) {
          const row = rows[i],
            next = rows[i + 1];
          const top = Math.round((row.y + row.travel * progress) * height);
          const bottom = Math.round((next.y + next.travel * progress) * height);
          if (bottom <= 0 || top >= height || bottom <= top) continue;
          const extra = width * (row.zoom + next.zoom) * 0.5 * progress;
          context.drawImage(
            sourcePhoto,
            sx,
            row.sourceY,
            sw,
            next.sourceY - row.sourceY,
            -extra * axis,
            top,
            width + extra,
            bottom - top,
          );
        }
      }
      field.classList.add("depth-painted");
    }
    function queue() {
      if (!frame && visible && !motion.matches)
        frame = requestAnimationFrame(paint);
    }
    function resize() {
      geometry = null;
      queue();
    }
    function preference() {
      document.documentElement.classList.toggle("scroll-art", !motion.matches);
      if (motion.matches) {
        passage.classList.remove("has-depth");
        field.classList.remove("depth-painted");
      }
      resize();
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      queue();
    }).observe(passage);
    new ResizeObserver(resize).observe(field);
    image.addEventListener("load", resize);
    motion.addEventListener("change", preference);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("pageshow", resize);
    queue();
    return (index) => {
      active = index === 0;
      lastProgress = -1;
      queue();
    };
  }

  function scenicHero() {
    const hero = $(".hero");
    if (!hero) return;
    const scenes = JSON.parse($("#scene-data").textContent);
    const shots = $$(".hero-shot", hero);
    const cache = new Map();
    const showDepth = landscapeMotion(hero);
    let requested = 0,
      displayed = 0,
      token = 0;
    function getImage(scene) {
      const portrait = matchMedia(
        "(max-width: 700px) and (orientation: portrait)",
      ).matches;
      const key = scene.image + (portrait ? "-portrait" : "");
      if (!cache.has(key)) {
        const image = new Image();
        image.alt = "";
        image.sizes = "100vw";
        if (!portrait)
          image.srcset =
            "assets/images/" +
            scene.image +
            "-sm.webp 740w, assets/images/" +
            scene.image +
            ".webp 1600w";
        image.src = "assets/images/" + key + ".webp";
        cache.set(key, image);
      }
      return cache.get(key);
    }
    async function step(delta) {
      requested = wrap(requested + delta, scenes.length);
      const index = requested,
        revision = ++token,
        scene = scenes[index];
      if (index === displayed) return;
      const image =
        index === 0 ? shots[0].querySelector("picture img") : getImage(scene);
      try {
        await image.decode();
      } catch {
        if (!image.naturalWidth) {
          if (revision === token) requested = displayed;
          return;
        }
      }
      if (revision !== token) return;
      if (index !== 0) shots[index].replaceChildren(image.cloneNode());
      shots[index].classList.add("is-current");
      shots[displayed].classList.remove("is-current");
      showDepth?.(index);
      displayed = index;
      $("[data-first]", hero).textContent = scene.first;
      $("[data-second]", hero).textContent = scene.second;
      $("[data-intro]", hero).textContent = scene.intro;
      $("[data-scene-num]", hero).textContent = number(index);
      $("[data-scene-label]", hero).textContent = scene.label;
      const link = $("[data-hero-link]", hero);
      link.href = scene.target;
      $("span", link).textContent = scene.cta;
      $("[data-scene-live]", hero).textContent =
        "Scene " + (index + 1) + " of " + scenes.length + ". " + scene.label;
    }
    $(".scene-controls", hero).hidden = false;
    $$("[data-scene-step]", hero).forEach((button) =>
      button.addEventListener("click", () =>
        step(Number(button.dataset.sceneStep)),
      ),
    );
    hero.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }
    });
    let touch = null;
    hero.addEventListener(
      "touchstart",
      (event) => {
        const point = event.touches[0];
        touch =
          event.touches.length === 1 ? [point.clientX, point.clientY] : null;
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchend",
      (event) => {
        if (!touch) return;
        const point = event.changedTouches[0],
          dx = point.clientX - touch[0],
          dy = point.clientY - touch[1];
        touch = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
          step(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchcancel",
      () => {
        touch = null;
      },
      { passive: true },
    );
    const art = $(".hero-art", hero);
    hero.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse" || motion.matches) return;
        const bounds = hero.getBoundingClientRect();
        art.style.setProperty(
          "--pan-x",
          ((event.clientX - bounds.left) / bounds.width - 0.5) * -15 + "px",
        );
        art.style.setProperty(
          "--pan-y",
          ((event.clientY - bounds.top) / bounds.height - 0.5) * -9 + "px",
        );
      },
      { passive: true },
    );
    hero.addEventListener("pointerleave", () => {
      art.style.removeProperty("--pan-x");
      art.style.removeProperty("--pan-y");
    });
  }

  function collection() {
    const rail = $("#noodle-gallery");
    if (!rail) return;
    const cards = $$(".noodle-card", rail);
    const previous = $('[data-noodle-step="-1"]');
    const next = $('[data-noodle-step="1"]');
    const position = $(".noodle-position");
    const status = $("[data-noodle-status]");
    const last = cards.length - 1;
    let stops = [];
    let current = 0;
    let destination = null;
    let settledTimer = 0;

    function nearest() {
      return stops.reduce(
        (best, x, i) =>
          Math.abs(x - rail.scrollLeft) <
          Math.abs(stops[best] - rail.scrollLeft)
            ? i
            : best,
        0,
      );
    }
    function show(index) {
      current = index;
      position.textContent = number(index) + " / " + number(last);
      previous.setAttribute("aria-disabled", String(index === 0));
      next.setAttribute("aria-disabled", String(index === last));
    }
    function go(index) {
      if (index < 0 || index > last) return;
      destination = index;
      show(index);
      rail.scrollTo({
        left: stops[index],
        behavior: motion.matches ? "instant" : "smooth",
      });
    }
    function measure() {
      const max = rail.scrollWidth - rail.clientWidth;
      const start = cards[0].offsetLeft;
      stops = cards.map((card) => Math.min(max, card.offsetLeft - start));
      destination = null;
      show(nearest());
    }
    function settle() {
      destination = null;
      show(nearest());
      status.textContent =
        cards[current].querySelector("h3").textContent +
        ", noodle " +
        (current + 1) +
        " of " +
        cards.length;
    }
    function nativeScroll() {
      if (destination === null) show(nearest());
      clearTimeout(settledTimer);
      settledTimer = setTimeout(settle, 160);
    }
    previous.addEventListener("click", () => go(current - 1));
    next.addEventListener("click", () => go(current + 1));
    rail.addEventListener("scroll", nativeScroll, { passive: true });
    rail.addEventListener(
      "pointerdown",
      () => {
        destination = null;
      },
      { passive: true },
    );
    rail.addEventListener("keydown", (event) => {
      const focused = event.target.closest(".noodle-card");
      const from = focused ? cards.indexOf(focused) : current;
      const keys = {
        ArrowRight: from + 1,
        ArrowLeft: from - 1,
        Home: 0,
        End: last,
      };
      if (
        !(event.key in keys) ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      event.preventDefault();
      const index = Math.max(0, Math.min(last, keys[event.key]));
      if (focused) cards[index].focus({ preventScroll: true });
      go(index);
    });

    // A vertical mouse wheel can page across a fully visible gallery.
    // At either end native page scrolling resumes; touch and horizontal gestures stay native.
    let lastWheelStep = -Infinity;
    rail.addEventListener(
      "wheel",
      (event) => {
        if (
          event.ctrlKey ||
          event.shiftKey ||
          !matchMedia("(hover: hover) and (pointer: fine)").matches
        )
          return;
        if (
          !event.deltaY ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY) * 0.25
        ) {
          destination = null;
          return;
        }
        const rect = rail.getBoundingClientRect();
        const midpoint = innerHeight * 0.5;
        if (rect.top > midpoint || rect.bottom < midpoint) return;
        const step = Math.sign(event.deltaY);
        if (current + step < 0 || current + step > last) return;
        if (!event.cancelable) return;
        event.preventDefault();
        if (performance.now() - lastWheelStep < 420) return;
        lastWheelStep = performance.now();
        go(current + step);
      },
      { passive: false },
    );
    measure();
    $(".noodle-controls").hidden = false;
    new ResizeObserver(measure).observe(rail);
    addEventListener("pageshow", measure);
  }

  function dishWheel() {
    const wheel = $(".dish-wheel");
    if (!wheel) return;
    const track = $(".wheel-track", wheel),
      originals = $$(".dish", track),
      count = originals.length;
    originals.forEach((card, i) => {
      card.dataset.index = i;
    });
    function copy(card) {
      const clone = card.cloneNode(true);
      clone.dataset.copy = "true";
      clone.tabIndex = -1;
      clone.setAttribute("aria-hidden", "true");
      return clone;
    }
    track.prepend(...originals.slice(-2).map(copy));
    track.append(...originals.slice(0, 2).map(copy));
    const cards = $$(".dish", track);
    $(".wheel-line span").style.width = 100 / count + "%";
    const pos = (card) =>
      card.offsetLeft + (card.offsetWidth - wheel.clientWidth) / 2;
    const section = wheel.closest(".kitchen");
    const playback = $("[data-wheel-playback]", section);
    const live = $("[data-dish-live]", section);
    const dwell = 4000;
    let playing = !motion.matches;
    let visible = false;
    let hovering = false;
    let touching = false;
    let rotationTimer = 0;

    function scheduleRotation() {
      clearTimeout(rotationTimer);
      const focus = document.activeElement;
      const reading = section.contains(focus) && focus !== playback;
      const active = playing && visible && !document.hidden && !hovering && !touching && !reading;
      live.setAttribute("aria-live", active ? "off" : "polite");
      if (active) rotationTimer = setTimeout(() => step(1), dwell);
    }
    function setPlaying(value) {
      playing = value;
      playback.dataset.playing = String(value);
      playback.setAttribute("aria-label", value ? "Pause automatic dish scrolling" : "Play automatic dish scrolling");
      scheduleRotation();
    }

    let nearest = originals[0],
      timer = 0,
      frame = 0,
      pending = null;
    function go(card, smooth = true) {
      wheel.scrollTo({
        left: pos(card),
        behavior: smooth && !motion.matches ? "smooth" : "instant",
      });
    }
    function paint() {
      frame = 0;
      let distance = Infinity;
      cards.forEach((card) => {
        const offset = pos(card) - wheel.scrollLeft;
        if (Math.abs(offset) < distance) {
          distance = Math.abs(offset);
          nearest = card;
        }
        const relative = Math.max(
          -1.3,
          Math.min(1.3, offset / (card.offsetWidth + 24)),
        );
        card.style.setProperty("--tilt", relative * 3 + "deg");
        card.style.setProperty("--lift", Math.abs(relative) * 7 + "px");
      });
      const index = Number(nearest.dataset.index);
      $(".wheel-index").textContent =
        number(index) + " / " + String(count).padStart(2, "0");
      $(".wheel-line").style.setProperty("--progress", index * 100 + "%");
    }
    function settle() {
      paint();
      if (nearest.dataset.copy) {
        nearest = originals[Number(nearest.dataset.index)];
        go(nearest, false);
      }
      pending = null;
      live.textContent =
        $("h3", nearest).textContent +
        ", dish " +
        (Number(nearest.dataset.index) + 1) +
        " of " +
        count;
      scheduleRotation();
    }
    function step(delta) {
      const index = cards.indexOf(pending || nearest);
      let next = cards[index + delta];
      if (!next)
        next =
          originals[
            wrap(Number((pending || nearest).dataset.index) + delta, count)
          ];
      pending = next;
      go(next);
    }
    wheel.addEventListener(
      "scroll",
      () => {
        clearTimeout(rotationTimer);
        if (!frame) frame = requestAnimationFrame(paint);
        clearTimeout(timer);
        timer = setTimeout(settle, 160);
      },
      { passive: true },
    );
    $$("[data-wheel-step]").forEach((button) =>
      button.addEventListener("click", () =>
        step(Number(button.dataset.wheelStep)),
      ),
    );
    wheel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }
    });
    playback.addEventListener("click", () => setPlaying(!playing));
    section.addEventListener("focusin", scheduleRotation);
    section.addEventListener("focusout", () => queueMicrotask(scheduleRotation));
    wheel.addEventListener("pointerenter", (event) => {
      hovering = event.pointerType === "mouse";
      scheduleRotation();
    });
    wheel.addEventListener("pointerleave", () => {
      hovering = false;
      scheduleRotation();
    });
    wheel.addEventListener("pointerdown", () => {
      touching = true;
      scheduleRotation();
    });
    function releasePointer() {
      if (!touching) return;
      touching = false;
      scheduleRotation();
    }
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    document.addEventListener("visibilitychange", scheduleRotation);
    motion.addEventListener("change", () => setPlaying(!motion.matches));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      scheduleRotation();
    }, { threshold: 0.25 }).observe(wheel);
    setPlaying(playing);
    $(".wheel-controls").hidden = false;
    go(nearest, false);
    paint();
    let width = wheel.clientWidth;
    new ResizeObserver(() => {
      if (width !== wheel.clientWidth) {
        width = wheel.clientWidth;
        go(originals[Number(nearest.dataset.index)], false);
        paint();
      }
    }).observe(wheel);
  }
  openingMark();
  navigation();
  scenicHero();
  collection();
  dishWheel();
})();
