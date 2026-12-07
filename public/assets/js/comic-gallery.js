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
    const lightbox = document.querySelector('[data-gallery-lightbox]');
    const lightboxImage = lightbox?.querySelector('[data-gallery-lightbox-image]');
    const lightboxTitle = lightbox?.querySelector('[data-gallery-lightbox-title]');
    const lightboxDescription = lightbox?.querySelector('[data-gallery-lightbox-description]');
    const lightboxClose = lightbox?.querySelector('[data-gallery-lightbox-close]');
    const playlist = [...slides];
    const images = playlist.map((slide) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = slide.src;
      image.addEventListener('load', requestRender, { once: true });
      image.addEventListener('error', requestRender, { once: true });
      return image;
    });

    const anglePerSlot = Math.PI / 3;
    const transitionDuration = 1050;
    const autoplayInterval = 10000;
    let rotation = 0;
    let rotationTransition = null;
    let animationFrame = 0;
    let autoplayTimer = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pressPosition = null;
    let captionedIndex = -1;
    let activeIndex = 0;
    let hitTargets = [];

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
      canvas.setAttribute('aria-label', `当前图片：${slide.title}。点击放大，使用下方按钮切换`);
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
      rotation = playlist.length === 1 ? 0 : rotationAt(now);
      if (playlist.length === 1) rotationTransition = null;
      if (rotationTransition && now - rotationTransition.startedAt >= transitionDuration) {
        rotation = rotationTransition.to;
        rotationTransition = null;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height * 0.47;
      const radius = Math.min(width * 0.36, 470);
      const cardWidth = Math.min(width * 0.40, 440);
      const cardHeight = Math.min(height * 0.72, 470);
      const activeSlot = Math.round(-rotation);
      const indexAt = (slot) => ((slot % playlist.length) + playlist.length) % playlist.length;
      activeIndex = indexAt(activeSlot);
      const neighbors = playlist.length > 1 ? [-2, -1, 0, 1, 2] : [0];
      const faces = neighbors.map((neighbor) => {
        const slot = activeSlot + neighbor;
        const offset = slot + rotation;
        const angle = offset * anglePerSlot;
        return { index: indexAt(slot), angle, distance: Math.abs(offset) };
      }).filter(({ distance }) => distance < 1.5).sort((a, b) => b.distance - a.distance);

      hitTargets = [];
      faces.forEach(({ index, angle, distance }) => {
        const image = images[index];
        if (!image.complete || !image.naturalWidth) return;

        const depth = Math.cos(angle);
        const perspective = 0.48 + depth * 0.60;
        const cardW = cardWidth * perspective;
        const cardH = cardHeight * perspective;
        const x = centerX + Math.sin(angle) * radius * 0.9 - cardW / 2;
        const y = centerY - cardH / 2 + (1 - perspective) * 34;
        const depthFade = Math.min(1, (1.5 - distance) * 2);
        const smoothDepthFade = depthFade * depthFade * (3 - 2 * depthFade);
        const edgeDistance = Math.min(x + cardW, width - x);
        const edgeProgress = Math.max(0, Math.min(1, edgeDistance / Math.max(cardW * 0.42, 1)));
        const smoothEdgeFade = edgeProgress * edgeProgress * (3 - 2 * edgeProgress);
        const sideOpacity = 1 - Math.min(1, distance) * 0.26;
        const alpha = smoothDepthFade * smoothEdgeFade * sideOpacity;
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
        context.filter = `blur(${((1 - depth) * 3).toFixed(2)}px)`;
        drawCover(image, x, y, cardW, cardH);
        context.filter = 'none';
        context.restore();
        context.strokeStyle = 'rgba(255,255,255,0.8)';
        context.lineWidth = 1;
        context.strokeRect(x - 4, y - 4, cardW + 8, cardH + 8);
        context.restore();
        hitTargets.push({ x, y, width: cardW, height: cardH, index });
      });
      updateCaption(activeIndex);
      if (rotationTransition) requestRender();
    }

    function requestRender() {
      if (!animationFrame) animationFrame = requestAnimationFrame(render);
    }

    function turn(direction) {
      if (playlist.length < 2) return;
      const now = performance.now();
      const from = rotationAt(now);
      rotation = from;
      const target = rotationTransition?.to ?? rotation;
      rotationTransition = { from, to: target + direction, startedAt: now };
      requestRender();
    }

    function scheduleAutoplay() {
      window.clearTimeout(autoplayTimer);
      if (playlist.length < 2 || lightbox?.open) return;
      autoplayTimer = window.setTimeout(() => {
        turn(-1);
        scheduleAutoplay();
      }, autoplayInterval);
    }

    function onKeydown(event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(activeIndex);
      }
    }

    function onPointerDown(event) {
      pressPosition = { x: event.clientX, y: event.clientY };
    }

    function openLightbox(index) {
      const slide = playlist[index];
      if (!slide || !lightbox || !lightboxImage || lightbox.open) return;
      window.clearTimeout(autoplayTimer);
      lightboxImage.src = slide.src;
      lightboxImage.alt = slide.title;
      if (lightboxTitle) lightboxTitle.textContent = slide.title;
      if (lightboxDescription) {
        const description = slide.description?.trim() || '';
        lightboxDescription.textContent = description;
        lightboxDescription.hidden = !description;
      }
      lightbox.showModal();
    }

    function onCanvasClick(event) {
      const start = pressPosition;
      pressPosition = null;
      if (event.detail === 0) {
        openLightbox(activeIndex);
        return;
      }
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
      const bounds = canvas.getBoundingClientRect();
      const scaleX = width / bounds.width;
      const scaleY = height / bounds.height;
      const x = (event.clientX - bounds.left) * scaleX;
      const y = (event.clientY - bounds.top) * scaleY;
      const target = [...hitTargets].reverse().find((item) =>
        x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height);
      if (target) openLightbox(target.index);
    }

    function onLightboxCloseClick(event) {
      event.stopPropagation();
      lightbox?.close();
    }

    function onLightboxClick(event) {
      if (event.target === lightbox) lightbox?.close();
    }

    function onLightboxClosed() {
      lightboxImage?.removeAttribute('src');
      canvas.focus({ preventScroll: true });
      scheduleAutoplay();
    }

    const onPrevious = () => { turn(1); scheduleAutoplay(); };
    const onNext = () => { turn(-1); scheduleAutoplay(); };
    if (previousButton) previousButton.hidden = playlist.length < 2;
    if (nextButton) nextButton.hidden = playlist.length < 2;
    previousButton?.addEventListener('click', onPrevious);
    nextButton?.addEventListener('click', onNext);
    canvas.addEventListener('keydown', onKeydown);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('click', onCanvasClick);
    lightboxClose?.addEventListener('click', onLightboxCloseClick);
    lightbox?.addEventListener('click', onLightboxClick);
    lightbox?.addEventListener('close', onLightboxClosed);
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
      canvas.removeEventListener('click', onCanvasClick);
      lightboxClose?.removeEventListener('click', onLightboxCloseClick);
      lightbox?.removeEventListener('click', onLightboxClick);
      lightbox?.removeEventListener('close', onLightboxClosed);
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
