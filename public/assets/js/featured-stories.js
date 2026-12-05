(() => {
  let mountedRoot = null;
  let mountSequence = 0;
  let revealObserver = null;
  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function formatArticleDate(value) {
    const date = new Date(value || '');
    if (Number.isNaN(date.getTime())) return String(value || '');
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(date).replaceAll('/', '-').replace(',', '');
  }

  function articleHref(post) {
    return `blog-details.html?slug=${encodeURIComponent(post.slug || '')}`;
  }

  function renderCard(post, index) {
    const href = articleHref(post);
    const date = formatArticleDate(post.date);
    const image = post.image || '';
    const panelNumber = String(index + 1).padStart(2, '0');
    return `<article class="featured-story-card panel-${index + 1}" data-reveal style="--reveal-index: ${index}">
      <a class="featured-story-image-link${image ? '' : ' is-empty'}" href="${href}" tabindex="-1" aria-hidden="true">${image ? `<img class="featured-story-image" src="${escapeHTML(image)}" alt="" loading="lazy">` : '<span class="featured-story-image-placeholder"></span>'}</a>
      <div class="featured-story-body">
        <div class="featured-story-meta"><span class="featured-story-category">${escapeHTML(post.category || '随笔')}</span><span>${escapeHTML(date)}</span></div>
        <h3 class="featured-story-title"><a href="${href}">${escapeHTML(post.title)}</a></h3>
        <p class="featured-story-excerpt">${escapeHTML(post.excerpt || post.summary || '')}</p>
        <div class="featured-story-footer"><span>精选文章</span><a href="${href}" aria-label="阅读文章：${escapeHTML(post.title)}">↗</a></div>
      </div>
      <svg class="featured-story-panel-mark" viewBox="0 0 60 60" aria-hidden="true" focusable="false"><path d="M2 2h56v56H2z"/><text x="30" y="39">${panelNumber}</text></svg>
    </article>`;
  }

  function mountFeaturedStories() {
    const root = document.querySelector('[data-featured-stories]');
    if (!root || root === mountedRoot) return;
    mountedRoot = root;
    const sequence = ++mountSequence;
    const grid = root.querySelector('#featured-stories-grid');
    if (!grid) return;

    revealObserver?.disconnect();
    revealObserver = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
      : null;

    function showPosts(posts) {
      if (sequence !== mountSequence || !root.isConnected) return;
      if (!posts.length) {
        grid.innerHTML = '<p class="featured-stories-empty" role="status">还没有精选文章，稍后再来看看。</p>';
        return;
      }
      grid.innerHTML = posts.slice(0, 6).map(renderCard).join('');
      grid.querySelectorAll('[data-reveal]').forEach((card) => {
        if (revealObserver) revealObserver.observe(card);
        else card.classList.add('is-visible');
      });
    }

    const readJson = (url) => fetch(url, { cache: 'no-store' }).then((response) => response.ok ? response.json() : Promise.reject(new Error('文章接口不可用'))).then((envelope) => envelope.data || envelope);
    readJson('/api/site')
      .then((site) => {
        if (!Array.isArray(site.featuredPostSlugs)) return readJson('/api/posts?featured=true&size=6').then((page) => page.items || []);
        if (!site.featuredPostSlugs.length) return [];
        return Promise.all(site.featuredPostSlugs.map((slug) => readJson('/api/posts/' + encodeURIComponent(slug)).catch(() => null)))
          .then((posts) => posts.filter(Boolean));
      })
      .then((posts) => showPosts(posts.map((post) => ({ ...post, date: post.publishedAt, image: post.coverUrl }))))
      .catch(() => showPosts([]));
  }

  window.addEventListener('legacy-page-mounted', (event) => {
    if (event.detail?.bodyClass === 'homepage-comic-bg') mountFeaturedStories();
  });
  mountFeaturedStories();
})();
