(() => {
  const API = '/api';
  let params = new URLSearchParams(window.location.search);
  let allBlogPosts;
  let filterTimer;

  let csrfToken;
  async function getCsrfToken() {
    if (csrfToken) return csrfToken;
    const response = await fetch(`${API}/admin/auth/csrf`, { credentials: 'same-origin' });
    const envelope = await response.json();
    if (!response.ok || !envelope.data?.token) throw new Error(envelope.message || '安全令牌初始化失败');
    csrfToken = envelope.data.token;
    return csrfToken;
  }

  function normalizePost(post) {
    return { ...post, image: post.coverUrl || post.image || '', date: post.publishedAt || post.date || '',
      read_minutes: post.readMinutes ?? post.read_minutes ?? 1, category_slug: post.categorySlug || post.category_slug || '',
      author: post.authorName || post.author || '林屿' };
  }

  async function request(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers['X-XSRF-TOKEN'] = await getCsrfToken();
    const requestUrl = new URL(path, window.location.origin);
    if (requestUrl.searchParams.has('limit')) {
      requestUrl.searchParams.set('size', requestUrl.searchParams.get('limit'));
      requestUrl.searchParams.delete('limit');
    }
    if (requestUrl.pathname === '/comments' && options.body) {
      const write = JSON.parse(options.body);
      requestUrl.pathname = `/posts/${encodeURIComponent(write.post_slug)}/comments`;
    }
    const response = await fetch(`${API}${requestUrl.pathname}${requestUrl.search}`, {
      ...options,
      method,
      headers,
      credentials: 'same-origin',
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || payload.error || '请求失败，请稍后重试。');
    const data = payload.data ?? payload;
    if (requestUrl.pathname.startsWith('/posts/') && requestUrl.pathname.endsWith('/comments')) {
      const items = Array.isArray(data) ? data : (data.items || []);
      return items.map((comment) => ({ ...comment, date: comment.createdAt || comment.date || '' }));
    }
    if (/^\/posts\/[^/]+$/.test(requestUrl.pathname)) {
      const post = normalizePost(data);
      post.paragraphs = String(post.bodyMarkdown || post.body || '').split(/\n\s*\n/).map((part) => part.replace(/^#+\s*/, '').replace(/[*_`>]/g, '').trim()).filter(Boolean);
      return post;
    }
    if (requestUrl.pathname === '/posts') {
      const posts = Array.isArray(data) ? data : (data.items || data.posts || []);
      return { posts: posts.map(normalizePost), total: data.total ?? posts.length };
    }
    return data;
  }

  function statusNode(form) {
    let node = form.querySelector('[data-form-status]');
    if (!node) {
      node = document.createElement('p');
      node.dataset.formStatus = '';
      node.setAttribute('role', 'status');
      node.style.marginTop = '12px';
      form.append(node);
    }
    return node;
  }

  function setStatus(form, message, isError = false) {
    const node = statusNode(form);
    node.textContent = message;
    node.style.color = isError ? '#d34f4f' : '#5f41ff';
  }

  function articleHref(post) {
    return `blog-details.html?slug=${encodeURIComponent(post.slug)}`;
  }

  function makeImageLink(post, extraClass) {
    const link = document.createElement('a');
    link.href = articleHref(post);
    if (extraClass) link.className = extraClass;
    if (post.image) {
      const image = document.createElement('img');
      image.src = post.image;
      image.alt = post.title;
      image.loading = 'lazy';
      link.append(image);
    } else {
      link.classList.add('is-empty');
      link.setAttribute('aria-label', `阅读文章：${post.title}`);
    }
    return link;
  }

  function makeGridCard(post, index) {
    const column = document.createElement('div');
    column.className = 'col-xl-4 col-lg-6 col-md-6 mb-40';
    const card = document.createElement('div');
    card.className = 'pl-blog-item mb-40 wow fadeInUp';
    card.dataset.wowDelay = `${0.1 + index * 0.08}s`;
    card.append(makeImageLink(post, 'pl-blog-item-img w_img'));

    const content = document.createElement('div');
    content.className = 'pl-blog-item-content';
    const meta = document.createElement('div');
    meta.className = 'pl-blog-item-content-meta mb-10';
    const date = document.createElement('span');
    date.textContent = `${post.date} · ${post.category}`;
    const reading = document.createElement('p');
    reading.textContent = `${post.read_minutes} 分钟阅读`;
    meta.append(date, reading);

    const heading = document.createElement('h4');
    heading.className = 'pl-blog-item-content-title mb-25';
    const title = document.createElement('a');
    title.href = articleHref(post);
    title.textContent = post.title;
    heading.append(title);

    const footer = document.createElement('div');
    footer.className = 'pl-blog-item-content-author';
    const author = document.createElement('div');
    author.className = 'pl-admin';
    const authorImage = document.createElement('img');
    authorImage.src = 'assets/img/blog/author.jpg';
    authorImage.alt = '';
    const authorName = document.createElement('a');
    authorName.href = 'about.html';
    authorName.textContent = '林屿';
    author.append(authorImage, authorName);
    const read = document.createElement('a');
    read.href = articleHref(post);
    read.className = 'pl-read-btn';
    read.textContent = '继续阅读 →';
    footer.append(author, read);
    content.append(meta, heading, footer);
    card.append(content);
    column.append(card);
    return column;
  }

  function makeArchiveCard(post, index) {
    const card = document.createElement('article');
    card.className = 'pl-blog-box mb-70 wow fadeInUp';
    card.dataset.wowDelay = `${0.1 + index * 0.1}s`;
    card.append(makeImageLink(post, 'pl-blog-box-img w_img'));
    const content = document.createElement('div');
    content.className = 'pl-blog-box-content';
    const meta = document.createElement('div');
    meta.className = 'pl-blog-box-content-meta mb-10';
    const author = document.createElement('a');
    author.href = 'about.html';
    author.textContent = '林屿';
    const date = document.createElement('span');
    date.textContent = post.date;
    const category = document.createElement('span');
    category.textContent = `${post.category} · ${post.read_minutes} 分钟阅读`;
    meta.append(author, date, category);
    const inner = document.createElement('div');
    inner.className = 'pl-blog-box-content-inner';
    const heading = document.createElement('h3');
    heading.className = 'pl-blog-box-content-title mb-20';
    const title = document.createElement('a');
    title.href = articleHref(post);
    title.textContent = post.title;
    heading.append(title);
    const excerpt = document.createElement('p');
    excerpt.className = 'pl-blog-box-content-text mb-35';
    excerpt.textContent = post.excerpt;
    const read = document.createElement('a');
    read.href = articleHref(post);
    read.className = 'pl-theme-btn';
    read.textContent = '继续阅读';
    inner.append(heading, excerpt, read);
    content.append(meta, inner);
    card.append(content);
    return card;
  }

  function highlightCategoryTab() {
    const currentCat = params.get('category') || '';
    document.querySelectorAll('.blog-cat-tab').forEach((tab) => {
      const url = new URL(tab.href, location.href);
      const tabCat = url.searchParams.get('category') || '';
      tab.classList.toggle('active', tabCat === currentCat);
    });
  }

  function renderPagination(total, page, limit) {
    const container = document.getElementById('blog-pagination');
    if (!container) return;
    const totalPages = Math.ceil(total / limit);
    container.hidden = totalPages <= 1;
    container.replaceChildren();

    const addControl = (label, targetPage, ariaLabel, { active = false, disabled = false } = {}) => {
      const control = document.createElement(disabled || active ? 'span' : 'a');
      control.className = `pl-pagination-btn${active ? ' active' : ''}${disabled ? ' disabled' : ''}`;
      control.textContent = label;
      control.setAttribute('aria-label', ariaLabel);
      if (active) control.setAttribute('aria-current', 'page');
      if (!disabled && !active) {
        const query = new URLSearchParams(params);
        query.set('page', targetPage);
        control.href = `/blog?${query.toString()}`;
      }
      container.append(control);
    };

    if (totalPages <= 1) return;
    addControl('‹', page - 1, '上一页', { disabled: page <= 1 });

    let pages;
    if (totalPages <= 5) {
      pages = Array.from({ length: totalPages }, (_, index) => index + 1);
    } else if (page <= 3) {
      pages = [1, 2, 3, 4, 'ellipsis', totalPages];
    } else if (page >= totalPages - 2) {
      pages = [1, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else {
      pages = [1, 'ellipsis', page - 1, page, page + 1, 'ellipsis', totalPages];
    }

    pages.forEach((item) => {
      if (item === 'ellipsis') {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'pagination-ellipsis';
        ellipsis.setAttribute('aria-hidden', 'true');
        ellipsis.textContent = '…';
        container.append(ellipsis);
        return;
      }
      addControl(String(item), item, `第 ${item} 页`, { active: item === page });
    });

    addControl('›', page + 1, '下一页', { disabled: page >= totalPages });
  }

  function dateValue(value) {
    const parsed = Date.parse(value || '');
    if (!Number.isNaN(parsed)) return parsed;
    const match = String(value || '').match(/(\d{4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/);
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3] || 1)).getTime() : 0;
  }

  function postCategorySlug(post) {
    if (post.category_slug) return post.category_slug;
    const categorySlugs = {
      '城市漫游': 'city',
      '阅读手记': 'reading',
      '日常片段': 'daily',
      '随笔': 'essay',
      '影像记录': 'photo',
    };
    return categorySlugs[post.category] || '';
  }

  function filteredBlogPosts(posts, filters) {
    const category = params.get('category') || '';
    const keyword = filters.query.trim().toLocaleLowerCase();
    return posts.filter((post) => {
      if (category && postCategorySlug(post) !== category) return false;
      const minutes = Number(post.read_minutes) || 0;
      if (filters.duration === 'short' && (!minutes || minutes > 5)) return false;
      if (filters.duration === 'medium' && (minutes < 6 || minutes > 10)) return false;
      if (filters.duration === 'long' && minutes <= 10) return false;
      if (!keyword) return true;
      return [post.title, post.excerpt, post.category, post.author, ...(post.tags || [])]
        .some((value) => String(value || '').toLocaleLowerCase().includes(keyword));
    }).sort((a, b) => {
      switch (filters.sort) {
        case 'oldest': return dateValue(a.date) - dateValue(b.date);
        case 'shortest': return (Number(a.read_minutes) || 0) - (Number(b.read_minutes) || 0);
        case 'longest': return (Number(b.read_minutes) || 0) - (Number(a.read_minutes) || 0);
        case 'title': return String(a.title || '').localeCompare(String(b.title || ''), 'zh-CN');
        default: return dateValue(b.date) - dateValue(a.date);
      }
    });
  }

  function syncBlogFilterParams(filters) {
    params = new URLSearchParams(window.location.search);
    if (filters.query) params.set('q', filters.query);
    else params.delete('q');
    if (filters.duration !== 'all') params.set('duration', filters.duration);
    else params.delete('duration');
    if (filters.sort !== 'newest') params.set('sort', filters.sort);
    else params.delete('sort');
    params.delete('page');
    const query = params.toString();
    window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
  }

  function bindBlogFilters() {
    const form = document.getElementById('blog-filter-form');
    if (!form) return;
    const queryInput = form.elements.namedItem('q');
    const durationInput = form.elements.namedItem('duration');
    const sortInput = form.elements.namedItem('sort');
    queryInput.value = params.get('q') || '';
    durationInput.value = params.get('duration') || 'all';
    sortInput.value = params.get('sort') || 'newest';

    const apply = () => {
      const filters = {
        query: queryInput.value,
        duration: durationInput.value,
        sort: sortInput.value,
      };
      syncBlogFilterParams(filters);
      void populateBlogGrid(filters);
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      window.clearTimeout(filterTimer);
      apply();
    });
    queryInput.addEventListener('input', () => {
      window.clearTimeout(filterTimer);
      filterTimer = window.setTimeout(apply, 250);
    });
    durationInput.addEventListener('change', apply);
    sortInput.addEventListener('change', apply);
  }

  async function populateBlogGrid(filters) {
    const container = document.getElementById('api-grid-posts');
    if (!container) return;
    const queryInput = document.getElementById('blog-search-input');
    const durationInput = document.getElementById('blog-duration-filter');
    const sortInput = document.getElementById('blog-sort-select');
    const activeFilters = filters || {
      query: queryInput?.value || '',
      duration: durationInput?.value || 'all',
      sort: sortInput?.value || 'newest',
    };
    const status = document.getElementById('blog-results-count');
    try {
      allBlogPosts ||= await request('/posts');
      const posts = Array.isArray(allBlogPosts) ? allBlogPosts : (allBlogPosts.posts || []);
      const filtered = filteredBlogPosts(posts, activeFilters);
      const limit = 9;
      const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
      const page = Math.min(Math.max(1, parseInt(params.get('page') || '1', 10)), totalPages);
      if (page !== Number(params.get('page') || 1)) {
        params.set('page', page);
        const query = params.toString();
        window.history.replaceState({}, '', `${window.location.pathname}?${query}${window.location.hash}`);
      }
      const pagePosts = filtered.slice((page - 1) * limit, page * limit);
      if (status) status.textContent = `${filtered.length} 篇文章`;
      if (!pagePosts.length) {
        container.innerHTML = `<div class="col-12"><p class="blog-list-status" role="status">${activeFilters.query ? '没有找到符合条件的文章，试试更换关键词或筛选条件。' : '这个分类还没有文章。'}</p></div>`;
        renderPagination(0, 1, limit);
        return;
      }
      container.replaceChildren(...pagePosts.map(makeGridCard));
      renderPagination(filtered.length, page, limit);
    } catch (error) {
      const col = document.createElement('div');
      col.className = 'col-12';
      const message = document.createElement('p');
      message.className = 'blog-list-status';
      message.setAttribute('role', 'status');
      message.textContent = `文章暂时无法加载：${error.message}`;
      col.replaceChildren(message);
      container.replaceChildren(col);
      if (status) status.textContent = '';
    }
  }

  async function populateLists() {
    highlightCategoryTab();
    bindBlogFilters();
    void populateBlogGrid();
    const grids = [
      ['api-home-posts', '/posts?limit=3', makeGridCard],
      ['api-archive-posts', '/posts', makeArchiveCard],
    ];
    await Promise.all(grids.map(async ([id, route, render]) => {
      const container = document.getElementById(id);
      if (!container) return;
      try {
        const data = await request(route);
        const posts = Array.isArray(data) ? data : (data.posts || data);
        const total = data.total || posts.length;
        if (!posts.length) {
          container.innerHTML = '<div class="col-12"><p class="blog-list-status" role="status">这个分类还没有文章。</p></div>';
          return;
        }
        container.replaceChildren(...posts.map(render));
      } catch (error) {
        const col = document.createElement('div');
        col.className = 'col-12';
        const message = document.createElement('p');
        message.className = 'blog-list-status';
        message.setAttribute('role', 'status');
        message.textContent = `文章暂时无法加载：${error.message}`;
        col.append(message);
        container.replaceChildren(col);
      }
    }));
  }

  function renderComment(comment) {
    const item = document.createElement('div');
    item.className = 'pl-comments-box-single mb-30';
    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'pl-comments-box-author-img';
    const avatar = document.createElement('span');
    avatar.className = 'pl-comment-avatar-placeholder';
    avatar.textContent = String(comment.name || '访').slice(0, 1);
    avatarWrap.append(avatar);
    const content = document.createElement('div');
    content.className = 'pl-comments-box-author-content';
    const name = document.createElement('h5');
    name.className = 'title';
    name.textContent = comment.name;
    const date = document.createElement('span');
    date.className = 'date';
    date.textContent = comment.date;
    const body = document.createElement('p');
    body.textContent = comment.body;
    content.append(name, date, body);
    item.append(avatarWrap, content);
    return item;
  }

  async function populateDetail() {
    const titleNode = document.getElementById('api-post-title');
    if (!titleNode) return;
    const slug = params.get('slug') || decodeURIComponent(window.location.pathname.match(/^\/blog\/([^/]+)/)?.[1] || '');
    if (!slug) {
      titleNode.textContent = '没有找到这篇文章';
      return;
    }
    try {
      const post = await request(`/posts/${encodeURIComponent(slug)}`);
      titleNode.textContent = post.title;
      document.title = `亿轨星途`;
      const imageWrap = document.getElementById('api-post-image');
      if (post.image && imageWrap) {
        let image = imageWrap.querySelector('img');
        if (!image) {
          image = document.createElement('img');
          imageWrap.append(image);
        }
        image.src = post.image;
        image.alt = post.title;
      } else {
        imageWrap?.setAttribute('hidden', '');
      }
      const meta = document.getElementById('api-post-meta');
      if (meta) meta.lastElementChild.textContent = `${post.read_minutes} 分钟阅读 · ${post.category}`;
      const paragraphs = document.getElementById('api-post-paragraphs');
      paragraphs.replaceChildren(...post.paragraphs.map((text) => {
        const paragraph = document.createElement('p');
        paragraph.className = 'pl-blog-details-content-text mb-25';
        paragraph.textContent = text;
        return paragraph;
      }));
      const quote = document.getElementById('api-post-quote');
      if (quote) quote.textContent = post.quote;
      const tags = document.querySelector('.pl-blog-details-tag-list');
      if (tags) tags.replaceChildren(...post.tags.map((tag) => {
        const link = document.createElement('a');
        link.href = `blog-grid.html?category=${encodeURIComponent(post.category_slug)}`;
        link.textContent = tag;
        return link;
      }));
      const categoryList = document.querySelector('[data-post-categories]');
      if (categoryList && post.category) {
        const link = document.createElement('a');
        link.href = `/blog?category=${encodeURIComponent(post.category_slug || '')}`;
        link.innerHTML = '<i class="fal fa-angle-right"></i> ';
        link.append(document.createTextNode(post.category));
        categoryList.replaceChildren(link);
      }
      const tagList = document.querySelector('[data-post-tags]');
      if (tagList) {
        tagList.replaceChildren(...(post.tags || []).map((tag) => {
          const link = document.createElement('a');
          link.href = `/blog?q=${encodeURIComponent(tag)}`;
          link.textContent = tag;
          return link;
        }));
      }
      await populateRelatedPosts(slug);
      await populateComments(slug);
      const form = document.getElementById('api-comment-form');
      form?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        try {
          await request(`/posts/${encodeURIComponent(slug)}/comments`, {
            method: 'POST',
            body: JSON.stringify({ name: formData.get('name'), body: formData.get('comments') }),
          });
          form.reset();
          setStatus(form, '留言已保存。');
          await populateComments(slug);
        } catch (error) {
          setStatus(form, error.message, true);
        }
      });
    } catch (error) {
      titleNode.textContent = '没有找到这篇文章';
      document.title = '亿轨星途';
      document.getElementById('api-post-image')?.setAttribute('hidden', '');
      document.getElementById('api-post-meta')?.setAttribute('hidden', '');
      document.getElementById('api-post-paragraphs')?.replaceChildren();
      document.getElementById('api-post-quote')?.closest('.pl-blog-quote')?.setAttribute('hidden', '');
      document.querySelector('.pl-blog-details-tag')?.setAttribute('hidden', '');
      const comments = document.getElementById('api-post-comments');
      comments?.replaceChildren(document.createTextNode('这篇文章暂时无法读取留言。'));
      document.getElementById('api-comment-form')?.closest('.blog-replay-form')?.setAttribute('hidden', '');
    }
  }

  async function populateComments(slug) {
    const container = document.getElementById('api-post-comments');
    if (!container) return;
    const comments = await request(`/posts/${encodeURIComponent(slug)}/comments`);
    container.replaceChildren(...comments.map(renderComment));
    if (!comments.length) container.textContent = '还没有留言，欢迎写下第一条。';
  }

  function bindMessageForm() {
    const form = document.getElementById('api-contact-form');
    if (!form) return;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const values = new FormData(form);
      try {
        const result = await request('/messages', {
          method: 'POST',
          body: JSON.stringify({
            source: 'contact',
            name: values.get('name'),
            email: values.get('email'),
            subject: values.get('subject'),
            body: values.get('body'),
          }),
        });
        form.reset();
        setStatus(form, result.message);
      } catch (error) {
        setStatus(form, error.message, true);
      }
    });
  }

  function bindSubscriptions() {
    document.querySelectorAll('.pl-footer-widget-form form').forEach((form) => {
      const input = form.querySelector('input[type="email"]');
      if (!input) return;
      input.name = 'email';
      input.placeholder = '输入邮箱地址';
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        try {
          const result = await request('/subscriptions', {
            method: 'POST',
            body: JSON.stringify({ email: input.value }),
          });
          form.reset();
          setStatus(form, result.message);
        } catch (error) {
          setStatus(form, error.message, true);
        }
      });
    });
  }

  async function populateFooterPosts() {
    const container = document.querySelector('[data-footer-posts]');
    if (!container) return;
    try {
      const page = await request('/posts?size=3');
      const posts = (page.posts || []).slice(0, 3);
      if (!posts.length) {
        container.textContent = '还没有已发布文章。';
        return;
      }
      container.replaceChildren(...posts.map((post) => {
        const item = document.createElement('div');
        item.className = 'pl-footer-widget-blog mb-25';
        if (post.image) {
          const imageWrap = document.createElement('div');
          imageWrap.className = 'pl-footer-widget-blog-img';
          const link = document.createElement('a');
          link.href = articleHref(post);
          const image = document.createElement('img');
          image.src = post.image;
          image.alt = post.title;
          image.loading = 'lazy';
          link.append(image);
          imageWrap.append(link);
          item.append(imageWrap);
        }
        const info = document.createElement('div');
        info.className = 'pl-footer-widget-blog-info';
        const title = document.createElement('h6');
        title.className = 'pl-blog-info-title';
        const titleLink = document.createElement('a');
        titleLink.href = articleHref(post);
        titleLink.textContent = post.title;
        title.append(titleLink);
        const date = document.createElement('span');
        date.className = 'pl-blog-info-date';
        date.textContent = post.date ? new Date(post.date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' }) : '';
        const author = document.createElement('span');
        author.className = 'pl-blog-info-admin';
        author.textContent = post.author;
        info.append(title, date, author);
        item.append(info);
        return item;
      }));
    } catch {
      container.textContent = '文章暂时无法加载。';
    }
  }

  async function populateRelatedPosts(currentSlug) {
    const container = document.querySelector('[data-related-posts]');
    if (!container) return;
    try {
      const page = await request('/posts?size=4');
      const posts = (page.posts || []).filter((post) => post.slug !== currentSlug).slice(0, 3);
      if (!posts.length) {
        container.textContent = '还没有其他已发布文章。';
        return;
      }
      container.replaceChildren(...posts.map((post) => {
        const item = document.createElement('div');
        item.className = 'pl-blog-widget-post mb-25';
        if (post.image) {
          const imageWrap = document.createElement('div');
          imageWrap.className = 'pl-blog-widget-post-img';
          const link = document.createElement('a');
          link.href = articleHref(post);
          const image = document.createElement('img');
          image.src = post.image;
          image.alt = post.title;
          image.loading = 'lazy';
          link.append(image);
          imageWrap.append(link);
          item.append(imageWrap);
        }
        const info = document.createElement('div');
        info.className = 'pl-blog-widget-post-info';
        const heading = document.createElement('h6');
        heading.className = 'pl-blog-widget-post-info-title';
        const link = document.createElement('a');
        link.href = articleHref(post);
        link.textContent = post.title;
        heading.append(link);
        const date = document.createElement('span');
        date.textContent = post.date ? new Date(post.date).toLocaleDateString('zh-CN') : '';
        info.append(heading, date);
        item.append(info);
        return item;
      }));
    } catch {
      container.textContent = '文章暂时无法加载。';
    }
  }

  populateLists();
  populateDetail();
  bindMessageForm();
  bindSubscriptions();
  populateFooterPosts();
})();
