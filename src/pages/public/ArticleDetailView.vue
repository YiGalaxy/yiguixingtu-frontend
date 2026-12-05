<template>
  <div class="migrated-page">


        <!-- mouse-cursor-start -->
        <div class="mouse-cursor-invisible visible">
        </div>
        <!-- mouse-cursor-end -->

        <!-- bz-sidebar-informations-area-start -->
        <div class="pl-sidebar-informations side-info">
            <div class="pl-sidebar-logo-wrapper mb-25">
                <div class="row align-items-center">
                    <div class="col-xl-6 col-8">
                        <div class="pl-sidebar-logo">
                            <a href="/"><span class="cn-brand">字间日常</span></a>
                        </div>
                    </div>
                    <div class="col-xl-6 col-4">
                        <div class="pl-sidebar-close-wrapper text-end">
                            <button class="pl-sidebar-close side-info-close"><i class="fal fa-times"></i></button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="pl-sidebar-menu-wrapper fix">
                <div class="pl-mobile-menu"></div>
            </div>

            <PublicSidebarContact />
        </div>
        <div class="offcanvas-overlay"></div>
        <!-- bz-sidebar-informations-area-end -->

        <!-- search-form-area-start -->
        <div class="body-overlay" id="body-overlay"></div>
        <div class="td-search-popup" id="td-search-popup">
            <form action="/" class="search-form">
                <div class="form-group">
                    <input type="text" class="form-control" placeholder="Search...">
                </div>
                <button type="submit" class="submit-btn"><i class="fal fa-search"></i></button>
            </form>
        </div>
        <!-- search-form-area-end -->

        <!-- header area start -->

        <header class="transparent-header">
            <div class="pl-header-area">
                <div class="container container-full-1">
                    <div class="row align-items-center">
                        <div class="col-xl-2 col-lg-2 col-6 ">
                            <div class="pl-header-logo">
                                <a class="site-wordmark-link" href="/">
                            <span class="site-wordmark-bursts" aria-hidden="true"></span>
                            <img class="site-wordmark" src="/assets/img/brand/yiguixingtu-manga.png" alt="亿轨星途">
                        </a>
                            </div>
                        </div>
                        <div class="col-xl-8 col-lg-8 d-none d-lg-block">
                            <div class="pl-header-nav-menu text-center">
                                <nav class="pl-mobile-menu" id="pl-mobile-menu">
                                    <ul>
                                        <li><a href="/"><img class="nav-comic-word" src="/assets/img/nav-comic/home.png" alt="首页"></a></li>
                                        <li class="active"><a href="/blog"><img class="nav-comic-word" src="/assets/img/nav-comic/article.png" alt="文章"></a></li>
                                        <li><a href="/about"><img class="nav-comic-word" src="/assets/img/nav-comic/about.png" alt="关于我"></a></li>
                                        <li><a href="/contact"><img class="nav-comic-word" src="/assets/img/nav-comic/message.png" alt="留言"></a></li>
                                    </ul>
                                </nav>
                            </div>
                        </div>
                        <div class="col-xl-2 col-lg-2 col-6">
                            <div class="pl-header-action text-end">
                                <a href="#" class="pl-header-action-search"><i class="fal fa-search"></i></a>
                                <button class="pl-header-action-bar side-toggle"><i class="fal fa-bars"></i></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- header area end -->

        <main>
            <!-- banner area start -->

            <section class="pl-banner-area breadcrumb-height pl-breadcrumb-banner d-flex align-items-center" data-background="/assets/img/services/services-bg.jpg">
                <div class="container">
                    <div class="row">
                        <div class="col-12">
                            <div class="pl-breadcrumb-wrap text-center">
                                <h2 class="pl-breadcrumb-title wow fadeInUp" data-wow-delay="0.1s">文章详情</h2>
                                <div class="pl-breadcrumb-list wow fadeInUp" data-wow-delay="0.3s">
                                    <a href="/">首页</a>
                                    <a href="/blog">文章</a>
                                    <span>文章详情</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- banner area end -->

            <!-- blog details area start -->

            <section class="pl-blog-details-area pt-120 pb-50 article-detail-shell">
                <div class="container">
                    <div class="article-detail-layout" :class="{ 'is-sidebar-collapsed': !sidebarOpen }">
                        <article class="article-reading-main">
                            <p v-if="loading" class="article-loading" role="status">正在载入文章…</p>
                            <p v-else-if="loadError" class="article-loading" role="alert">{{ loadError }}</p>
                            <template v-else-if="post">
                                <div v-if="post.coverUrl" class="pl-blog-details-img article-detail-cover">
                                    <img :src="post.coverUrl" :alt="post.title" fetchpriority="high">
                                </div>
                                <div class="pl-blog-details-wrapper mb-65">
                                    <div class="pl-blog-details-content">
                                        <div class="pl-blog-details-content-meta article-detail-meta">
                                            <span><i class="fal fa-calendar-alt" aria-hidden="true"></i>{{ formatDate(post.publishedAt) }}</span>
                                            <a :href="`/blog?category=${encodeURIComponent(post.categorySlug || '')}`">{{ post.category }}</a>
                                        </div>
                                        <h1 class="pl-blog-details-content-title article-detail-title">{{ post.title }}</h1>
                                        <div ref="markdownRoot" class="article-markdown"><MarkdownContent :markdown="post.bodyMarkdown" /></div>
                                        <blockquote v-if="post.quote" class="pl-blog-quote article-detail-quote">
                                            <p class="pl-blog-quote-text">{{ post.quote }}</p>
                                        </blockquote>
                                        <div v-if="post.tags.length" class="pl-blog-details-tag article-detail-tags">
                                            <h2 class="pl-blog-details-tag-title">文章标签</h2>
                                            <div class="pl-blog-details-tag-list">
                                                <a v-for="tag in post.tags" :key="tag" :href="`/blog?q=${encodeURIComponent(tag)}`">{{ tag }}</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <section class="blog-details-comments-wrap mb-65 article-comments">
                                    <h2 class="blog-details-comments-title">评论 <span>{{ comments.length }}</span></h2>
                                    <p v-if="commentsLoading" class="article-muted">正在载入评论…</p>
                                    <p v-else-if="commentsError" class="article-muted">{{ commentsError }}</p>
                                    <p v-else-if="!comments.length" class="article-muted">还没有评论，欢迎写下第一条。</p>
                                    <article v-for="comment in comments" :key="comment.id" class="article-comment">
                                        <div class="article-comment-meta"><strong>{{ comment.name }}</strong><time>{{ formatDate(comment.createdAt) }}</time></div>
                                        <p>{{ comment.body }}</p>
                                    </article>
                                </section>
                                <section class="blog-replay-form mb-70 article-comment-form">
                                    <h2 class="blog-details-comments-title">留下评论</h2>
                                    <form @submit.prevent="sendComment">
                                        <label>你的称呼<input v-model="commentName" type="text" maxlength="40" required></label>
                                        <label>邮箱（选填）<input v-model="commentEmail" type="email" maxlength="200"></label>
                                        <label>写下你的评论<textarea v-model="commentBody" rows="5" maxlength="1200" required></textarea></label>
                                        <p v-if="commentStatus" class="article-muted" role="status">{{ commentStatus }}</p>
                                        <button type="submit" class="pl-theme-btn" :disabled="commentSubmitting">{{ commentSubmitting ? '正在发送…' : '发表评论' }}</button>
                                    </form>
                                </section>
                            </template>
                        </article>

                        <aside class="article-side-drawer" :class="{ 'is-open': sidebarOpen }" aria-label="文章侧栏">
                            <button v-if="!sidebarOpen" type="button" class="article-drawer-rail" aria-label="展开文章侧栏" @click="sidebarOpen = true">
                                <span class="article-drawer-rail-title">文章目录</span>
                                <span class="article-drawer-rail-hint" aria-hidden="true">点击展开</span>
                            </button>
                            <template v-if="sidebarOpen">
                                <header class="article-drawer-header">
                                    <div class="article-drawer-intro">
                                        <h2>{{ sidebarTab === 'toc' ? '文章导航' : '更多内容' }}</h2>
                                        <p v-if="sidebarTab === 'toc'">按章节快速定位到正文内容。</p>
                                        <p v-else>搜索文章、查看相关文章或按分类继续阅读。</p>
                                    </div>
                                    <div class="article-drawer-controls">
                                        <div class="article-drawer-tabs" role="tablist" aria-label="侧栏内容">
                                            <button type="button" role="tab" :aria-selected="sidebarTab === 'toc'" @click="sidebarTab = 'toc'">文章目录</button>
                                            <button type="button" role="tab" :aria-selected="sidebarTab === 'more'" @click="sidebarTab = 'more'">更多内容</button>
                                        </div>
                                        <button type="button" class="article-drawer-close" aria-label="收起文章侧栏" title="收起侧栏，展开阅读区域" @click="sidebarOpen = false">收起</button>
                                    </div>
                                </header>
                                <nav v-if="sidebarTab === 'toc'" class="article-toc" aria-label="文章目录">
                                    <p v-if="tocItems.length" class="article-toc-summary">《{{ post?.title }}》共 {{ tocItems.length }} 个章节，点击标题可跳转。</p>
                                    <p v-else class="article-muted">这篇文章没有小标题。</p>
                                    <a v-for="item in tocItems" :key="item.id" :href="`#${item.id}`" :class="[`level-${item.level}`, { 'is-current': activeHeading === item.id }]" @click.prevent="jumpToHeading(item.id)">{{ item.text }}</a>
                                </nav>
                                <div v-else class="article-side-content">
                                    <p class="article-side-description">用关键词查找站内文章，或从最近文章和分类继续阅读。</p>
                                    <form class="article-side-search" role="search" @submit.prevent="searchArticles">
                                        <input v-model="searchText" type="search" placeholder="搜索文章" aria-label="搜索文章">
                                        <button type="submit" aria-label="开始搜索"><i class="fal fa-search" aria-hidden="true"></i></button>
                                    </form>
                                    <section class="article-side-section">
                                        <h2>最近文章</h2>
                                        <a v-for="related in relatedPosts" :key="related.slug" class="article-related-post" :href="`/blog/${related.slug}`">
                                            <img v-if="related.coverUrl" :src="related.coverUrl" :alt="''" loading="lazy">
                                            <span>{{ related.title }}</span>
                                        </a>
                                    </section>
                                    <section class="article-side-section">
                                        <h2>文章分类</h2>
                                        <a v-for="category in categories" :key="category.id" :href="`/blog?category=${encodeURIComponent(category.slug)}`">{{ category.name }}</a>
                                    </section>
                                </div>
                            </template>
                        </aside>
                    </div>
                </div>
            </section>

            <!-- blog details area end -->


        </main>
        <!-- footer area start -->
        <footer class="pl-footer-area">
            <div class="pl-footer-top pt-235 pb-80">
                <div class="container">
                    <div class="row">
                        <div class="col-xl-3 col-lg-3 col-md-4 col-sm-4 mb-40 d-flex justify-content-lg-end">
                            <div class="pl-footer-widget wow fadeInUp" data-wow-delay="0.3s">
                                <h5 class="pl-footer-widget-title mb-40">快速导航</h5>
                                <div class="pl-footer-widget-menu">
                                    <ul>
                                        <li><a href="/">首页</a></li>
                                        <li><a href="/blog">文章</a></li>
                                        <li><a href="/about">关于我</a></li>
                                        <li><a href="/contact">留言</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-6 col-lg-6 col-md-8 col-sm-8 mb-40 d-flex justify-content-lg-center">
                            <div class="pl-footer-widget wow fadeInUp" data-wow-delay="0.5s">
                                <h5 class="pl-footer-widget-title mb-40">最新文章</h5>
                                <div class="pl-footer-widget-blog-list" data-footer-posts></div>
                            </div>
                        </div>
                        <div class="col-xl-3 col-lg-3 col-md-4 col-sm-4 mb-40">
                            <div class="pl-footer-widget wow fadeInUp" data-wow-delay="0.7s">
                                <h5 class="pl-footer-widget-title mb-40">留言</h5>
                                <div class="pl-footer-widget-contact mb-15 pl-location">
                                    <span>常住：</span>
                                    <p>四川</p>
                                </div>
                                <div class="pl-footer-widget-contact mb-15 pl-phone">
                                    <span>联系：</span>
                                    <a href="/contact">可以通过留言与我联系</a>
                                    <a href="mailto:2175548220@qq.com">推荐使用邮箱联系</a>
                                </div>
                                <div class="pl-footer-widget-contact pl-email">
                                    <span>邮筱：</span>
                                    <a href="mailto:2175548220@qq.com">2175548220@qq.com</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="pl-footer-copyright pt-35 pb-25">
                <div class="container">
                    <div class="row">
                        <div class="col-xl-6 col-md-6 mb-10">
                            <div class="pl-footer-copyright-text wow fadeInUp" data-wow-delay="0.1s">
                                <p>© 2025 亿轨星途</p>
                            </div>
                        </div>
                        <div class="col-xl-6 col-md-6 mb-10">
                            <div class="pl-footer-copyright-menu wow fadeInUp" data-wow-delay="0.3s">
                                <ul>
                                    <li>
                                        <a href="#">站点地图</a>
                                        <a class="admin-login-link" href="/admin"><i class="fal fa-lock" aria-hidden="true"></i>管理员登录</a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div class="col-12 site-filing-info" aria-label="备案信息">
                            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">蜀ICP备2026025657号-1</a>
                            <a href="https://beian.mps.gov.cn/#/query/webSearch?code=510900" target="_blank" rel="noopener noreferrer"><img class="site-filing-police-icon" src="/assets/img/beian.png" alt="公安网安备案">川公网安备 51090002000169号</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
        <!-- footer area end -->

        <!-- back to top start -->
        <div class="progress-wrap">
            <svg class="progress-circle svg-content" width="100%" height="100%" viewBox="-1 -1 102 102">
            <path d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" />
            </svg>
        </div>
        <!-- back to top end -->

		<!-- JS here -->
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MarkdownContent from '@/components/MarkdownContent.vue'
import PublicSidebarContact from '@/components/PublicSidebarContact.vue'
import { getCategories, getComments, getPost, getPosts, submitComment, type Category, type PostDetail, type PublicComment, type PublicPost } from '@/services/api/publicApi'
import { mountLegacyPage } from '@/legacy/mountLegacyPage'

interface TocItem { id: string; text: string; level: number }

const route = useRoute()
const router = useRouter()
const slug = computed(() => String(route.params.slug || route.query.slug || ''))
const post = ref<PostDetail | null>(null)
const categories = ref<Category[]>([])
const relatedPosts = ref<PublicPost[]>([])
const comments = ref<PublicComment[]>([])
const commentsError = ref('')
const tocItems = ref<TocItem[]>([])
const activeHeading = ref('')
const markdownRoot = ref<HTMLElement | null>(null)
const loading = ref(true)
const loadError = ref('')
const commentsLoading = ref(false)
const sidebarOpen = ref(true)
const sidebarTab = ref<'toc' | 'more'>('toc')
const searchText = ref('')
const commentName = ref('')
const commentEmail = ref('')
const commentBody = ref('')
const commentStatus = ref('')
const commentSubmitting = ref(false)
let headingObserver: IntersectionObserver | undefined

function formatDate(value?: string) {
  if (!value) return '尚未发布'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(date).replaceAll('/', '-').replace(',', '')
}

function makeHeadingId(text: string) {
  return text.toLocaleLowerCase().trim().replace(/[^\w\u3400-\u9fff]+/g, '-').replace(/^-|-$/g, '') || 'section'
}

async function buildToc() {
  await nextTick()
  headingObserver?.disconnect()
  const headings = Array.from(markdownRoot.value?.querySelectorAll<HTMLElement>('h2, h3, h4') || [])
  const used = new Map<string, number>()
  tocItems.value = headings.map((heading) => {
    const base = makeHeadingId(heading.textContent || '')
    const count = used.get(base) || 0
    used.set(base, count + 1)
    const id = count ? `${base}-${count + 1}` : base
    heading.id = id
    return { id, text: heading.textContent?.trim() || '未命名章节', level: Number(heading.tagName.slice(1)) }
  })
  activeHeading.value = tocItems.value[0]?.id || ''
  if ('IntersectionObserver' in window && headings.length) {
    headingObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (visible?.target instanceof HTMLElement) activeHeading.value = visible.target.id
    }, { rootMargin: '-12% 0px -76% 0px' })
    headings.forEach((heading) => headingObserver?.observe(heading))
  }
}

async function loadPost(postSlug: string) {
  loading.value = true
  loadError.value = ''
  post.value = null
  comments.value = []
  commentsError.value = ''
  if (!postSlug) {
    loadError.value = '文章链接无效。'
    loading.value = false
    return
  }
  try {
    const detail = await getPost(postSlug)
    post.value = detail
    document.title = `${detail.title} · 亿轨星途`
    loading.value = false
    await buildToc()
    commentsLoading.value = true
    try {
      const page = await getComments(postSlug)
      comments.value = page.items
    } catch {
      commentsError.value = '评论暂时无法载入，请稍后重试。'
    } finally {
      commentsLoading.value = false
    }
    const [categoryList, postPage] = await Promise.all([
      getCategories().catch(() => []),
      getPosts({ page: 1, size: 8, sort: 'newest' }).catch(() => null),
    ])
    categories.value = categoryList
    relatedPosts.value = postPage?.items.filter((item) => item.slug !== detail.slug).slice(0, 5) || []
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : '文章暂时无法读取，请稍后重试。'
  } finally {
    loading.value = false
  }
}

function jumpToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  activeHeading.value = id
  history.replaceState(null, '', `${location.pathname}${location.search}#${encodeURIComponent(id)}`)
}

function searchArticles() {
  const query = searchText.value.trim()
  void router.push({ path: '/blog', query: query ? { q: query } : {} })
}

async function sendComment() {
  if (!post.value || commentSubmitting.value) return
  commentSubmitting.value = true
  commentStatus.value = ''
  try {
    await submitComment(post.value.slug, { name: commentName.value.trim(), email: commentEmail.value.trim() || undefined, body: commentBody.value.trim() })
    commentName.value = ''
    commentEmail.value = ''
    commentBody.value = ''
    commentStatus.value = '评论已提交，审核通过后会显示。'
  } catch (error) {
    commentStatus.value = error instanceof Error ? error.message : '评论发送失败，请稍后重试。'
  } finally {
    commentSubmitting.value = false
  }
}

watch(slug, (value) => { void loadPost(value) }, { immediate: true })
onMounted(() => mountLegacyPage({ bodyClass: 'interior-comic blog-detail-page', title: '亿轨星途', scripts: ['/assets/js/jquery.min.js', '/assets/js/bootstrap.bundle.min.js', '/assets/js/swipper-bundle.min.js', '/assets/js/jquery.meanmenu.min.js', '/assets/js/wow.min.js', '/assets/js/jquery.nice-select.min.js', '/assets/js/jquery.scrollUp.min.js', '/assets/js/jquery.magnific-popup.min.js', '/assets/js/imagesloaded.pkgd.min.js', '/assets/js/isotope.pkgd.min.js', '/assets/js/odometer.min.js', '/assets/js/appear.min.js', '/assets/js/animated-headline.js', '/assets/js/back-to-top.min.js', '/assets/js/vanilla-tilt.min.js', '/assets/js/main.js'] }))
onBeforeUnmount(() => headingObserver?.disconnect())
</script>
