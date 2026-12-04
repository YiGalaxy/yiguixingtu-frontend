(() => {
  const defaultSlides = [
    { src: '/assets/img/comic/gpt-image_20261203_132631_1.png', title: '灯下的一页', description: '在安静的咖啡馆里，把时间留给阅读。' },
    { src: '/assets/img/comic/gpt-image_20261203_130641_1.png', title: '雨夜街巷', description: '雨停以后，沿着熟悉的街道慢慢回家。' },
    { src: '/assets/img/comic/gpt-image_20261203_123823_1.png', title: '旧城一角', description: '转过街角，遇见一段被时光留下的风景。' },
    { src: '/assets/img/comic/gpt-image_20261203_122752_1.png', title: '树影与街道', description: '阳光落在街边，日常也有值得收藏的瞬间。' },
    { src: '/assets/img/comic/gpt-image_20261203_130608_1.png', title: '方向与远方', description: '记下走过的路，也记下仍想前往的地方。' },
    { src: '/assets/img/qualific/2.jpg', title: '读书的午后', description: '翻开书页，让一个普通的下午慢下来。' },
  ];
  let cleanupCurrent;

  function renderComicGallery(slides) {
    const wall = document.querySelector('#comic-gallery');
    const canvas = wall?.querySelector('#comic-gallery-canvas');
    if (!wall || !canvas) return undefined;

    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const previousButton = wall.querySelector('[data-gallery-previous]');
    const nextButton = wall.querySelector('[data-gallery-next]');
    const caption = wall.querySelector('[data-gallery-caption]');
    const captionIndex = wall.querySelector('[data-gallery-caption-index]');
    const captionTitle = wall.querySelector('[data-gallery-caption-title]');
    const captionDescription = wall.querySelector('[data-gallery-caption-description]');
    const playlist = [...slides];
    const images = playlist.map((slide) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = slide.src;
      image.addEventListener('load', requestRender, { once: true });
      image.addEventListener('error', requestRender, { once: true });
      return image;
    });

    const anglePerSlide = Math.PI * 2 / slides.length;
    const transitionDuration = 1050;
    let rotation = 0;
    let rotationTransition = null;
    let animationFrame = 0;
    let autoplayTimer = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerStart = null;
    let captionedIndex = -1;

    function rotationAt(time) {
      if (!rotationTransition) return rotation;
      const progress = Math.min(1, Math.max(0, (time - rotationTransition.startedAt) / transitionDuration));
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      return rotationTransition.from + (rotationTransition.to - rotationTransition.from) * eased;
    }

    function resize() {
      const bounds = wall.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      requestRender();
    }

    function updateCaption(activeIndex) {
      if (!caption || activeIndex === captionedIndex) return;
      const slide = playlist[activeIndex];
      if (captionIndex) captionIndex.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(playlist.length).padStart(2, '0')}`;
      if (captionTitle) captionTitle.textContent = slide.title;
      if (captionDescription) captionDescription.textContent = slide.description;
      caption.hidden = false;
      captionedIndex = activeIndex;
    }

    function drawCover(image, x, y, w, h) {
      const sourceWidth = image.naturalWidth;
      const sourceHeight = image.naturalHeight;
      if (!sourceWidth || !sourceHeight) return;
      const sourceRatio = sourceWidth / sourceHeight;
      const targetRatio = w / h;
      let sx = 0;
      let sy = 0;
      let sw = sourceWidth;
      let sh = sourceHeight;
      if (sourceRatio > targetRatio) {
        sw = sourceHeight * targetRatio;
        sx = (sourceWidth - sw) / 2;
      } else {
        sh = sourceWidth / targetRatio;
        sy = (sourceHeight - sh) / 2;
      }
      context.drawImage(image, sx, sy, sw, sh, x, y, w, h);
    }

    function render() {
      animationFrame = 0;
      if (!canvas.isConnected || !width || !height) return;
      const now = performance.now();
      rotation = rotationAt(now);
      if (rotationTransition && now - rotationTransition.startedAt >= transitionDuration) {
        rotation = rotationTransition.to;
        rotationTransition = null;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height * 0.47;
      const radius = Math.min(width * 0.43, 490);
      const cardWidth = Math.min(width * 0.32, 370);
      const cardHeight = Math.min(height * 0.68, 440);
      const faces = playlist.map((slide, index) => {
        const angle = (index * anglePerSlide) + rotation;
        const depth = Math.cos(angle);
        return { slide, image: images[index], index, angle, depth };
      }).sort((a, b) => a.depth - b.depth);

      let activeIndex = 0;
      let greatestDepth = -Infinity;
      faces.forEach(({ slide, image, index, angle, depth }) => {
        if (depth > greatestDepth) {
          greatestDepth = depth;
          activeIndex = index;
        }
        if (!image.complete || !image.naturalWidth) return;

        const perspective = 0.48 + ((depth + 1) / 2) * 0.52;
        const cardW = cardWidth * perspective;
        const cardH = cardHeight * perspective;
        const x = centerX + Math.sin(angle) * radius * 0.9 - cardW / 2;
        const y = centerY - cardH / 2 + (1 - perspective) * 34;
        const depthFade = Math.max(0, Math.min(1, (depth + 0.62) / 0.88));
        const smoothDepthFade = depthFade * depthFade * (3 - 2 * depthFade);
        const edgeDistance = Math.min(x + cardW, width - x);
        const edgeProgress = Math.max(0, Math.min(1, edgeDistance / Math.max(cardW * 0.42, 1)));
        const smoothEdgeFade = edgeProgress * edgeProgress * (3 - 2 * edgeProgress);
        const alpha = Math.min(1, 0.38 + (depth + 1) * 0.42) * smoothDepthFade * smoothEdgeFade;
        if (alpha <= 0.005) return;

        context.save();
        context.globalAlpha = alpha;
        context.shadowColor = 'rgba(0,0,0,0.72)';
        context.shadowBlur = 22 * perspective;
        context.shadowOffsetY = 12 * perspective;
        context.fillStyle = '#101112';
        context.fillRect(x - 7, y - 7, cardW + 14, cardH + 14);
        context.shadowColor = 'transparent';
        context.fillStyle = '#f0efeb';
        context.fillRect(x - 4, y - 4, cardW + 8, cardH + 8);
        context.fillStyle = '#141414';
        context.fillRect(x, y, cardW, cardH);
        context.save();
        context.beginPath();
        context.rect(x, y, cardW, cardH);
        context.clip();
        drawCover(image, x, y, cardW, cardH);
        context.restore();
        context.strokeStyle = 'rgba(255,255,255,0.8)';
        context.lineWidth = 1;
        context.strokeRect(x - 4, y - 4, cardW + 8, cardH + 8);
        context.restore();
      });
      updateCaption(activeIndex);
      if (rotationTransition) requestRender();
    }

    function requestRender() {
      if (!animationFrame) animationFrame = requestAnimationFrame(render);
    }

    function turn(direction) {
      const now = performance.now();
      const from = rotationAt(now);
      rotation = from;
      rotationTransition = { from, to: from + direction * anglePerSlide, startedAt: now };
      requestRender();
    }

    function scheduleAutoplay() {
      window.clearTimeout(autoplayTimer);
      autoplayTimer = window.setTimeout(() => {
        if (!document.hidden) turn(-1);
        scheduleAutoplay();
      }, 5200);
    }

    function onKeydown(event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        turn(-1);
        scheduleAutoplay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        turn(1);
        scheduleAutoplay();
      }
    }

    function onPointerDown(event) {
      pointerStart = { x: event.clientX, id: event.pointerId };
      canvas.setPointerCapture(event.pointerId);
    }

    function onPointerUp(event) {
      if (!pointerStart || pointerStart.id !== event.pointerId) return;
      const delta = event.clientX - pointerStart.x;
      if (Math.abs(delta) > 24) {
        turn(delta > 0 ? -1 : 1);
        scheduleAutoplay();
      }
      pointerStart = null;
    }

    const onPrevious = () => { turn(-1); scheduleAutoplay(); };
    const onNext = () => { turn(1); scheduleAutoplay(); };
    previousButton?.addEventListener('click', onPrevious);
    nextButton?.addEventListener('click', onNext);
    canvas.addEventListener('keydown', onKeydown);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', resize);
    resize();
    scheduleAutoplay();

    const cleanup = () => {
      cancelAnimationFrame(animationFrame);
      window.clearTimeout(autoplayTimer);
      window.removeEventListener('resize', resize);
      previousButton?.removeEventListener('click', onPrevious);
      nextButton?.removeEventListener('click', onNext);
      canvas.removeEventListener('keydown', onKeydown);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      images.forEach((image) => { image.onload = null; image.onerror = null; });

    };
    return cleanup;
  }

  function initComicGallery() {
    cleanupCurrent?.();
    const wall = document.querySelector('#comic-gallery');
    if (!wall) return;
    const controller = new AbortController();
    let stopped = false;
    let cleanupRender;
    const start = (slides) => {
      if (stopped || !wall.isConnected) return;
      if (!slides.length) {
        wall.querySelector('canvas')?.setAttribute('hidden', '');
        wall.querySelector('.comic-gallery-controls')?.setAttribute('hidden', '');
        const caption = wall.querySelector('[data-gallery-caption]');
        if (caption) {
          caption.hidden = false;
          caption.querySelector('[data-gallery-caption-title]').textContent = '暂无展示图片';
          caption.querySelector('[data-gallery-caption-description]').textContent = '管理员可以在后台“首页图片墙”添加图片。';
        }
        return;
      }
      cleanupRender = renderComicGallery(slides);
    };
    fetch('/api/site', { signal: controller.signal, credentials: 'same-origin' })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('图库配置读取失败')))
      .then((envelope) => {
        const config = envelope.data || {};
        const slides = Array.isArray(config.gallery)
          ? config.gallery.filter((item) => item.enabled && item.url).sort((a, b) => a.sortOrder - b.sortOrder)
            .map((item) => ({ src: item.url, title: item.title, description: item.description }))
          : defaultSlides;
        start(slides);
      })
      .catch((error) => { if (error.name !== 'AbortError') start(defaultSlides); });
    cleanupCurrent = () => { stopped = true; controller.abort(); cleanupRender?.(); };
    return cleanupCurrent;
  }
  window.initComicGallery = initComicGallery;
})();
