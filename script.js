(() => {
  "use strict";

  const scene = document.querySelector("#scene");
  const snowCanvas = document.querySelector("#snow");
  const magicCanvas = document.querySelector("#magic");
  const snowContext = snowCanvas.getContext("2d");
  const magicContext = magicCanvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stars = document.querySelector("#stars");
  const ornaments = document.querySelector("#tree-lights");
  const makeWishButton = document.querySelector("#make-wish");
  const wishReveal = document.querySelector("#wish-reveal");
  const wishMessage = document.querySelector("#wish-message");
  const giftMessage = document.querySelector("#gift-message");
  const toast = document.querySelector("#toast");
  const backgroundMusic = document.querySelector("#background-music");

  let snowflakes = [];
  let particles = [];
  let animationFrame = 0;
  let toastTimer;

  function startBackgroundMusic() {
    backgroundMusic.volume = 0.35;
    backgroundMusic.play().catch(() => {});
  }

  startBackgroundMusic();

  const random = (min, max) => Math.random() * (max - min) + min;

  function resizeCanvases() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    [snowCanvas, magicCanvas].forEach((canvas) => {
      canvas.width = Math.round(scene.clientWidth * ratio);
      canvas.height = Math.round(scene.scrollHeight * ratio);
      canvas.style.width = `${scene.clientWidth}px`;
      canvas.style.height = `${scene.scrollHeight}px`;
      canvas.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
    });
    const area = scene.clientWidth * scene.scrollHeight;
    snowflakes = Array.from({ length: Math.min(175, Math.max(55, Math.round(area / 11500))) }, () => ({
      x: random(0, scene.clientWidth),
      y: random(0, scene.scrollHeight),
      radius: random(.7, 2.7),
      speed: random(.35, 1.8),
      drift: random(-.42, .42),
      opacity: random(.25, .85)
    }));
    drawSnow();
  }

  function drawSnow() {
    const width = scene.clientWidth;
    const height = scene.scrollHeight;
    snowContext.clearRect(0, 0, width, height);
    snowContext.fillStyle = "#fff";
    for (const flake of snowflakes) {
      snowContext.globalAlpha = flake.opacity;
      snowContext.beginPath();
      snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowContext.fill();
      if (!reducedMotion.matches) {
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(flake.y * .006) * .22;
        if (flake.y > height + 5) { flake.y = -5; flake.x = random(0, width); }
        if (flake.x < -5) flake.x = width + 5;
        if (flake.x > width + 5) flake.x = -5;
      }
    }
    snowContext.globalAlpha = 1;
  }

  function animateMagic(time = 0) {
    const width = scene.clientWidth;
    const height = scene.scrollHeight;
    magicContext.clearRect(0, 0, width, height);
    particles = particles.filter((particle) => particle.life > 0);
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += particle.gravity;
      particle.life -= particle.decay;
      magicContext.globalAlpha = Math.max(0, particle.life);
      magicContext.fillStyle = particle.color;
      magicContext.beginPath();
      magicContext.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      magicContext.fill();
    });
    magicContext.globalAlpha = 1;
    drawSnow();
    animationFrame = window.requestAnimationFrame(animateMagic);
  }

  function addStarsAndOrnaments() {
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 85; index += 1) {
      const star = document.createElement("span");
      star.className = "star-dot";
      star.style.left = `${random(1, 99)}%`;
      star.style.top = `${random(2, 77)}%`;
      star.style.setProperty("--duration", `${random(1.8, 4.8)}s`);
      star.style.setProperty("--delay", `${random(-4, 0)}s`);
      if (index % 9 === 0) {
        star.style.width = "3px";
        star.style.height = "3px";
      }
      fragment.append(star);
    }
    stars.append(fragment);

    const ornamentPositions = [
      [50, 15, "gold"], [40, 25, "red"], [60, 29, "blue"], [49, 38, "red"],
      [32, 48, "gold"], [68, 51, "red"], [41, 59, "blue"], [58, 64, "gold"],
      [24, 73, "red"], [76, 72, "blue"], [48, 78, "red"], [35, 84, "gold"],
      [65, 84, "red"], [53, 48, "blue"]
    ];
    const surprises = [
      "A little wonder is finding its way to you.",
      "May the warmth you give return to you tenfold.",
      "Your season is brighter because you are in it.",
      "A quiet wish for laughter, love, and cozy moments."
    ];
    ornamentPositions.forEach(([left, top, color], index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `ornament ${color}`;
      button.style.left = `${left}%`;
      button.style.top = `${top}%`;
      button.style.animationDelay = `${index * -.17}s`;
      button.setAttribute("aria-label", `Reveal a Christmas surprise with the ${color} ornament ${index + 1}`);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        const lit = button.classList.toggle("lit");
        button.setAttribute("aria-pressed", String(lit));
        button.style.transform = "scale(1.65)";
        setTimeout(() => { button.style.transform = ""; }, 450);
        const rect = button.getBoundingClientRect();
        burst(rect.left + rect.width / 2, rect.top + window.scrollY + rect.height / 2, 26);
        showToast(surprises[index % surprises.length]);
      });
      ornaments.append(button);
    });
  }

  function burst(x, y, amount = 65) {
    for (let index = 0; index < amount; index += 1) {
      const angle = random(0, Math.PI * 2);
      const velocity = random(1.1, 5.4);
      particles.push({
        x, y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        gravity: random(.012, .04),
        life: random(.72, 1),
        decay: random(.007, .016),
        size: random(1, 3.2),
        color: ["#ffe4a0", "#fff4d2", "#eac46d", "#e76d74", "#9ad5b2"][Math.floor(random(0, 5))]
      });
    }
  }

  function launchWishFireworks() {
    if (reducedMotion.matches) {
      const rect = document.querySelector(".tree-scene").getBoundingClientRect();
      burst(rect.left + rect.width * .55, rect.top + rect.height * .28 + window.scrollY, 20);
      return;
    }
    for (let index = 0; index < 4; index += 1) {
      window.setTimeout(() => {
        const x = random(scene.clientWidth * .28, scene.clientWidth * .78);
        const y = random(130, Math.max(220, scene.clientHeight * .58));
        burst(x, y, 52);
      }, index * 260);
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  makeWishButton.addEventListener("click", () => {
    wishMessage.textContent = "May your Christmas be wrapped in love, warmed by laughter, and sprinkled with little wonders. Wishing you peace, joy, and a bright new year.";
    wishReveal.hidden = false;
    launchWishFireworks();
    wishReveal.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "nearest" });
  });

  document.querySelectorAll(".gift").forEach((gift, index) => {
    gift.addEventListener("click", () => {
      const wasOpen = gift.classList.contains("open");
      document.querySelectorAll(".gift").forEach((item) => item.classList.remove("open"));
      if (wasOpen) {
        giftMessage.textContent = "Tap a present to unwrap a little joy.";
        return;
      }
      gift.classList.add("open");
      giftMessage.textContent = gift.dataset.gift;
      burst(gift.getBoundingClientRect().left + 24, gift.getBoundingClientRect().top + window.scrollY + 25, 18);
    });
  });

  document.querySelector("#tree-star").addEventListener("click", (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + window.scrollY + rect.height / 2, 46);
    showToast("A little extra starlight, just for you.");
  });

  reducedMotion.addEventListener?.("change", () => drawSnow());
  window.addEventListener("resize", resizeCanvases, { passive: true });
  window.addEventListener("load", resizeCanvases, { once: true });
  addStarsAndOrnaments();
  resizeCanvases();
  animationFrame = window.requestAnimationFrame(animateMagic);
  window.addEventListener("pagehide", () => window.cancelAnimationFrame(animationFrame), { once: true });
})();
