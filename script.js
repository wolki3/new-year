document.addEventListener("DOMContentLoaded", () => {
  const intro = document.getElementById("intro");
  const openButton = document.getElementById("openGift");
  const site = document.getElementById("site");
  const magic = document.getElementById("magic");

  const music = document.getElementById("music");
  const musicButton = document.getElementById("musicButton");

  const modal = document.getElementById("letterModal");
  const letterButton = document.getElementById("letterButton");
  const closeLetter = document.getElementById("closeLetter");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let opened = false;

  /* Гирлянда */

  const garland = document.querySelector(".garland");
  const colors = ["#ffc17b", "#ffdf9f", "#e58b50", "#ffe4b8"];

  for (let i = 0; i < 22; i++) {
    const bulb = document.createElement("i");
    bulb.className = "bulb";

    bulb.style.setProperty("--bulb", colors[i % colors.length]);
    bulb.style.setProperty("--delay", `${-Math.random() * 3}s`);
    bulb.style.top = `${13 + Math.sin(i / 21 * Math.PI) * 13}px`;

    garland.appendChild(bulb);
  }

  /* Музыка */

  music.volume = 0.65;

  function updateMusicButton() {
    const playing = !music.paused;

    musicButton.classList.toggle("playing", playing);
    musicButton.setAttribute("aria-pressed", String(playing));
    musicButton.setAttribute(
      "aria-label",
      playing ? "Выключить музыку" : "Включить музыку"
    );
  }

  function playMusic() {
    try {
      const result = music.play();

      if (result && typeof result.catch === "function") {
        result.catch(() => updateMusicButton());
      }
    } catch (error) {
      updateMusicButton();
    }
  }

  music.addEventListener("play", updateMusicButton);
  music.addEventListener("pause", updateMusicButton);
  music.addEventListener("error", updateMusicButton);

  musicButton.addEventListener("click", () => {
    if (music.paused) {
      playMusic();
    } else {
      music.pause();
    }
  });

  /* Золотой взрыв */

  function createMagic() {
    if (reducedMotion) return;

    magic.replaceChildren();

    const flash = document.createElement("div");
    flash.className = "flash";
    magic.appendChild(flash);

    for (let i = 0; i < 75; i++) {
      const spark = document.createElement("i");
      spark.className = "spark";

      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 300;

      spark.style.setProperty(
        "--dx", `${Math.cos(angle) * distance}px`
      );

      spark.style.setProperty(
        "--dy", `${Math.sin(angle) * distance}px`
      );

      spark.style.setProperty(
        "--spark", colors[i % colors.length]
      );

      const size = 3 + Math.random() * 7;

      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      spark.style.animationDelay = `${Math.random() * 0.18}s`;

      magic.appendChild(spark);
    }

    setTimeout(() => magic.replaceChildren(), 1900);
  }

  /* Появление элементов при прокрутке */

  function initReveals() {
    const elements = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window) || reducedMotion) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("waiting");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px 25px 0px"
    });

    elements.forEach((element) => {
      const rect = element.getBoundingClientRect();

      if (rect.top > window.innerHeight * 0.95) {
        element.classList.add("waiting");
        observer.observe(element);
      }
    });
  }

  /* Полное открытие сайта */

  function revealSite() {
    document.body.classList.remove("locked");
    document.body.classList.add("opened");

    site.removeAttribute("inert");

    window.scrollTo(0, 0);

    musicButton.hidden = false;
    intro.classList.add("exit");

    initReveals();

    setTimeout(() => {
      intro.hidden = true;
      intro.style.display = "none";
      intro.setAttribute("aria-hidden", "true");
    }, 1100);
  }

  openButton.addEventListener("click", () => {
    if (opened) return;

    opened = true;
    openButton.disabled = true;

    /* Запуск аудио непосредственно по нажатию */
    playMusic();

    intro.classList.add("opening");

    if (navigator.vibrate) {
      navigator.vibrate(35);
    }

    if (reducedMotion) {
      revealSite();
      return;
    }

    setTimeout(createMagic, 450);
    setTimeout(revealSite, 750);
  });

  /* Письмо */

  function openLetter() {
    modal.hidden = false;
    document.body.classList.add("modal-open");
    closeLetter.focus({ preventScroll: true });
  }

  function hideLetter() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    letterButton.focus({ preventScroll: true });
  }

  letterButton.addEventListener("click", openLetter);
  closeLetter.addEventListener("click", hideLetter);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      hideLetter();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      hideLetter();
    }
  });

  /* Многослойный снег */

  const canvas = document.getElementById("snow");
  const ctx = canvas.getContext("2d");

  if (!ctx || reducedMotion) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let lastTime = 0;
  let frameId = 0;

  function resizeSnow() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(95, Math.floor(width / 5));

    flakes = Array.from({ length: count }, () => {
      const depth = Math.random();

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + depth * 2.4,
        speed: 10 + depth * 35,
        opacity: 0.2 + depth * 0.55,
        phase: Math.random() * Math.PI * 2,
        drift: 4 + Math.random() * 13
      };
    });
  }

  function drawSnow(time) {
    const dt = lastTime
      ? Math.min((time - lastTime) / 1000, 0.05)
      : 0;

    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    flakes.forEach((flake) => {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(time / 1800 + flake.phase)
        * flake.drift * dt;

      if (flake.y > height + 5) {
        flake.y = -5;
        flake.x = Math.random() * width;
      }

      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 246, 230, ${flake.opacity})`;
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    });

    frameId = requestAnimationFrame(drawSnow);
  }

  window.addEventListener("resize", resizeSnow);

  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(frameId);
    lastTime = 0;

    if (!document.hidden) {
      frameId = requestAnimationFrame(drawSnow);
    }
  });

  resizeSnow();
  frameId = requestAnimationFrame(drawSnow);
});
