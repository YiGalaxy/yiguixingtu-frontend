(function () {
  const stands = Array.from(document.querySelectorAll(".pl-banner-stand"));
  let currentStand = Math.max(0, stands.findIndex((stand) => stand.classList.contains("is-active")));
  const dialogue = document.querySelector(".pl-banner-dialogue");
  const dialogueName = dialogue && dialogue.querySelector(".pl-banner-dialogue-name");
  const dialogueLine = dialogue && dialogue.querySelector(".pl-banner-dialogue-line");
  const standVoices = [
    { name: "此替身「DeepSeek」", line: "潜入逻辑深海，拆解万象，直抵答案！" },
    { name: "此替身「GPT」", line: "言语即权能，万念皆可化作篇章！" },
    { name: "此替身「Claude」", line: "洞察万卷脉络，以静思裁定纷乱！" },
    { name: "此替身「JEV」", line: "羽刃裁开迷雾，静默之中一击制胜！" },
    { name: "此替身「Llama」", line: "万千开源支流，皆归吾掌中洪流！" },
    { name: "此替身「MiniMax」", line: "声形文意，万象极速连环显现！" },
    { name: "此替身「Seed」", line: "灵感落子成局，万物由此生根！" },
    { name: "此替身「Gemini」", line: "双瞳贯通诸界，万象皆在感知之内！" },
    { name: "此替身「Grok」", line: "撕开常理的幕布，笑看混沌现形！" },
    { name: "此替身「文心」", line: "挥毫纳万象，一念生万境！" },
    { name: "此替身「Perplexity」", line: "循迹追问，令真相无所遁形！" },
    { name: "此替身「Mistral」", line: "驭风穿越边界，以迅捷斩断迟滞！" },
    { name: "此替身「通义千问」", line: "千问齐发，万般答案尽归此卷！" },
    { name: "此替身「智谱 GLM」", line: "推演万象之形，以智识镇定全局！" },
    { name: "此替身「Kimi」", line: "月轨绵延万里，再深的长卷也到尽头！" },
  ];

  const character = document.querySelector(".pl-banner-img[role='button']");
  if (!character) return;

  const image = character.querySelector(".pl-img");
  if (!image) return;

  const poses = [
    {
      src: "/assets/img/banner/hero-manga-portrait.webp",
      alt: "林屿身穿格子衫的黑白漫画肖像",
    },
    {
      src: "/assets/img/banner/hero-manga-action.webp",
      alt: "林屿身穿格子衫摆出前指动作的黑白漫画肖像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-pocket.webp",
      alt: "林屿双手插袋站立的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-hip-lean.webp",
      alt: "林屿侧身倾斜并单手叉腰的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-chest-hand.webp",
      alt: "林屿一手按在胸前并侧身挺胸的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-face-frame.webp",
      alt: "林屿抬起双臂框住脸部的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-guard-sign.webp",
      alt: "林屿一手护脸另一手向前比出手势的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-raised-arms.webp",
      alt: "林屿双手举过头顶摆姿势的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-hero-fists.webp",
      alt: "林屿一手握拳贴胸另一手收在腰侧的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-dual-sign.webp",
      alt: "林屿一手在肩侧比出手势另一手放在腰间的黑白漫画半身像",
    },
    {
      src: "/assets/img/banner/hero-manga-pose-collar-gesture.webp",
      alt: "林屿一手整理衣领另一手在腰间伸展手指的黑白漫画半身像",
    },
  ];

  let currentPose = Math.max(0, poses.findIndex((pose) => pose.src === image.getAttribute("src")));
  let isAnimating = false;
  const preloadedPoses = new Map();

  function preload(pose) {
    if (!preloadedPoses.has(pose.src)) {
      const nextImage = new Image();
      const loaded = new Promise((resolve) => {
        nextImage.onload = () => resolve(true);
        nextImage.onerror = () => resolve(false);
      });
      nextImage.src = pose.src;
      preloadedPoses.set(pose.src, loaded);
    }
    return preloadedPoses.get(pose.src);
  }

  poses.forEach((pose) => preload(pose));

  function switchPose(nextIndex) {
    const pose = poses[nextIndex];
    image.src = pose.src;
    image.alt = pose.alt;
    currentPose = nextIndex;
  }

  function switchStand(nextIndex) {
    if (stands.length < 2) return;
    stands[currentStand].classList.remove("is-active");
    window.setTimeout(() => {
      stands[nextIndex].classList.add("is-active");
      currentStand = nextIndex;
    }, 430);
  }

  function showDialogue(standIndex, animate) {
    if (!dialogue || !dialogueName || !dialogueLine) return;
    const voice = standVoices[standIndex] || standVoices[0];
    dialogueName.textContent = voice.name;
    dialogueLine.textContent = voice.line;
    dialogue.setAttribute("aria-hidden", "false");
    dialogue.classList.add("is-visible");
    dialogue.classList.remove("is-bouncing");
    if (animate) {
      void dialogue.offsetWidth;
      dialogue.classList.add("is-bouncing");
      window.setTimeout(() => dialogue.classList.remove("is-bouncing"), 540);
    }
  }

  function activate() {
    if (isAnimating || poses.length < 2) return;

    let nextPose = Math.floor(Math.random() * (poses.length - 1));
    if (nextPose >= currentPose) nextPose += 1;

    let nextStand = Math.floor(Math.random() * (stands.length - 1));
    if (nextStand >= currentStand) nextStand += 1;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      switchPose(nextPose);
      if (stands.length > 1) {
        stands[currentStand].classList.remove("is-active");
        currentStand = nextStand;
        stands[currentStand].classList.add("is-active");
      }
      showDialogue(currentStand, false);
      return;
    }

    isAnimating = true;
    character.classList.add("is-bouncing");
    switchStand(nextStand);
    showDialogue(nextStand, true);

    preload(poses[nextPose]).then((loaded) => {
      if (loaded && isAnimating) {
        window.setTimeout(() => switchPose(nextPose), 210);
      }
    });

    window.setTimeout(() => {
      character.classList.remove("is-bouncing");
      isAnimating = false;
    }, 500);
  }

  character.addEventListener("click", activate);
  character.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  });
})();
