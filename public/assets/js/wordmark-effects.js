(() => {
  const link = document.querySelector(".site-wordmark-link");
  const layer = link?.querySelector(".site-wordmark-bursts");
  const canAnimate = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  ).matches;

  if (!link || !layer || !canAnimate) return;

  const sounds = [
    "/assets/img/brand/sound-effect-ora.png",
    "/assets/img/brand/sound-effect-muda.png",
  ];
  let active = false;
  let timer;

  const emit = () => {
    if (!active || document.hidden) return;

    const image = document.createElement("img");
    const burst = document.createElement("span");
    const exclamation = document.createElement("span");
    const distance = 100 + Math.random() * 60;
    const angle = 0.12 + Math.random() * 0.58;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    image.src = sounds[Math.random() < 0.5 ? 0 : 1];
    image.alt = "";
    burst.className = "site-wordmark-burst";
    burst.style.left = `${30 + Math.random() * 40}%`;
    burst.style.top = `${78 + Math.random() * 14}%`;
    burst.style.setProperty("--burst-x", `${dx.toFixed(1)}px`);
    burst.style.setProperty("--burst-y", `${dy.toFixed(1)}px`);
    burst.style.setProperty("--burst-mid-x", `${(dx * 0.62).toFixed(1)}px`);
    burst.style.setProperty("--burst-mid-y", `${(dy * 0.62).toFixed(1)}px`);
    burst.style.setProperty("--burst-tilt", `${(Math.random() * 24 - 12).toFixed(1)}deg`);
    exclamation.className = "site-wordmark-burst-mark";
    exclamation.textContent = "！";

    burst.append(image, exclamation);
    layer.append(burst);
    burst.addEventListener("animationend", () => burst.remove(), { once: true });

    timer = window.setTimeout(emit, 180 + Math.random() * 240);
  };

  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    active = true;
    emit();
  });

  link.addEventListener("pointerleave", () => {
    active = false;
    window.clearTimeout(timer);
  });
})();
