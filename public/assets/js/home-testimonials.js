(() => {
  let mountedRoot = null;
  let mountSequence = 0;

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[char]);
  }

  function mountHomeTestimonials() {
    const slider = document.querySelector('[data-home-testimonials]');
    if (!slider || slider === mountedRoot) return;
    mountedRoot = slider;
    const sequence = ++mountSequence;
    const section = slider.closest('.guestbook-comments');
    const wrapper = slider.querySelector('.swiper-wrapper');

    fetch('/api/site', { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('站点设置读取失败')))
      .then((envelope) => envelope.data || envelope)
      .then((site) => {
        if (sequence !== mountSequence || !slider.isConnected) return;
        const items = Array.isArray(site.homeTestimonials) ? site.homeTestimonials : [];
        if (!items.length) {
          slider.swiper?.destroy(true, true);
          return;
        }

        if (!wrapper) return;
        wrapper.innerHTML = items.map((item) => `<div class="swiper-slide"><div class="pl-testimonial-box" data-tilt><div class="pl-testimonial-author-info-title">${escapeHTML(item.name)}</div><p class="pl-testimonial-text mb-35">${escapeHTML(item.text)}</p></div></div>`).join('');
        if (section) section.hidden = false;
        if (slider.swiper) {
          slider.swiper.update();
          slider.swiper.slideTo(0, 0);
          slider.swiper.autoplay?.start();
        }
      })
      .catch(() => {
        if (sequence !== mountSequence || !slider.isConnected) return;
        slider.swiper?.destroy(true, true);
      });
  }

  window.addEventListener('legacy-page-mounted', (event) => {
    if (event.detail?.bodyClass === 'homepage-comic-bg') mountHomeTestimonials();
  });
  mountHomeTestimonials();
})();
