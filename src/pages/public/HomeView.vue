<template>
  <HomeIntro v-if="introVisible" @complete="finishIntro" />
  <div class="migrated-page" :inert="introVisible || undefined" :aria-hidden="introVisible || undefined">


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

            <div class="contact-infos mt-40">
                <div class="contact-list mobile_contact mb-40">
                    <h4>联系林屿</h4>
                    <span class="sidebar-address"><i class="fal fa-map-marker-alt"></i><span>常住杭州，偶尔去旅行</span> </span>

                    <a href="/contact"><i class="fal fa-phone"></i><span>欢迎通过留言联系我</span></a>
                    <a href="mailto:hello@zijiandaily.cn" class="theme-3"><i class="fal fa-envelope"></i><span><span>hello@zijiandaily.cn</span></span></a>

                </div>

                <div class="top_social footer_social offset_social mt-40 mb-30">
                    <a href="#"  class="facebook"><i class="fab fa-facebook-f"></i></a>

                    <a href="#"  class="linkedin"><i class="fab fa-linkedin-in"></i></a>
                    <a href="#"  class="youtube"><i class="fab fa-dribbble"></i></a>

                </div>
            </div>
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
                                        <li class="active"><a href="/"><img class="nav-comic-word" src="/assets/img/nav-comic/home.png" alt="首页"></a></li>
                                        <li><a href="/blog"><img class="nav-comic-word" src="/assets/img/nav-comic/article.png" alt="文章"></a></li>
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
            <section class="pl-banner-area banner-height d-flex align-items-lg-end align-items-center fix">
                <div class="container">
                    <div class="row align-items-center">
                        <div class="col-xl-7 col-lg-6 col-md-9">
                            <div class="pl-banner-content comic-hero-panel">
                                <h2 class="pl-banner-content-title mb-20 wow fadeInUp" data-wow-delay="0.3s" data-tilt>欢迎来到亿轨星途</h2>
                                <p class="pl-banner-intro mb-30 wow fadeInUp" data-wow-delay="0.4s">无论你热爱游戏、计算机，还是动漫，都希望你能在这里找到感兴趣的内容。</p>
                                <div class="pl-banner-content-action mb-40 wow fadeInUp" data-wow-delay="0.5s">
                                    <a href="/about" class="pl-theme-btn">关于我</a>
                                </div>
                                <div class="pl-banner-social wow fadeInUp" data-wow-delay="0.3s">
                                    <span>关注我</span>
                                    <div class="pl-banner-social-icon">
                                        <a href="#" aria-label="QQ"><i class="fab fa-qq" aria-hidden="true"></i></a>
                                        <a href="#" aria-label="微信"><i class="fab fa-weixin" aria-hidden="true"></i></a>
                                        <a href="#" aria-label="哔哩哔哩"><span aria-hidden="true">哔</span></a>
                                        <a href="#" aria-label="X"><span aria-hidden="true">X</span></a>
                                        <a href="#" aria-label="GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>
                                        <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f" aria-hidden="true"></i></a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-5 col-lg-6 col-md-5 d-none d-lg-block">
                            <div class="pl-banner-img p-rel wow fadeInUp" data-wow-delay="0.3s" role="button" tabindex="0" aria-label="切换人物动作">
                                <div class="pl-banner-stands" aria-hidden="true">
                                    <img class="pl-banner-stand is-active stand-deepseek" src="/assets/img/banner/deepseek-stand.png" alt="">
                                    <img class="pl-banner-stand stand-gpt" src="/assets/img/banner/gpt-stand.png" alt="">
                                    <img class="pl-banner-stand stand-claude" src="/assets/img/banner/claude-stand.png" alt="">
                                    <img class="pl-banner-stand stand-jev" src="/assets/img/banner/jev-stand.png" alt="">
                                    <img class="pl-banner-stand stand-llama" src="/assets/img/banner/llama-stand.png" alt="">
                                    <img class="pl-banner-stand stand-minimax" src="/assets/img/banner/minimax-stand.png" alt="">
                                    <img class="pl-banner-stand stand-seed" src="/assets/img/banner/seed-stand.png" alt="">
                                    <img class="pl-banner-stand stand-gemini" src="/assets/img/banner/gemini-stand.png" alt="">
                                    <img class="pl-banner-stand stand-grok" src="/assets/img/banner/grok-stand.png" alt="">
                                    <img class="pl-banner-stand stand-wenxin" src="/assets/img/banner/wenxin-stand.png" alt="">
                                    <img class="pl-banner-stand stand-perplexity" src="/assets/img/banner/perplexity-stand.png" alt="">
                                    <img class="pl-banner-stand stand-mistral" src="/assets/img/banner/mistral-stand.png" alt="">
                                    <img class="pl-banner-stand stand-qwen" src="/assets/img/banner/qwen-stand.png" alt="">
                                    <img class="pl-banner-stand stand-glm" src="/assets/img/banner/glm-stand.png" alt="">
                                    <img class="pl-banner-stand stand-kimi" src="/assets/img/banner/kimi-stand.png" alt="">
                                </div>
                                <div class="pl-banner-dialogue" aria-live="polite" aria-atomic="true" aria-hidden="true">
                                    <img src="/assets/img/banner/stand-speech-balloon.png" alt="">
                                    <p class="pl-banner-dialogue-text">
                                        <span class="pl-banner-dialogue-name"></span>
                                        <span class="pl-banner-dialogue-line"></span>
                                    </p>
                                </div>
                                <img class="pl-img" src="/assets/img/banner/hero-manga-portrait.webp" alt="林屿身穿格子衫的黑白漫画肖像">
                            </div>
                        </div>
                    </div>
                </div>
                <a class="hero-scroll-cue" href="#featured-stories" aria-label="向下浏览精选文章">
                    <i class="fal fa-angle-down" aria-hidden="true"></i>
                </a>
            </section>
            <!-- banner area end -->

            <!-- services area start -->
            <section class="featured-stories" id="featured-stories" aria-label="推荐文章" data-featured-stories>
                <div class="featured-stories-container">
                    <header class="featured-stories-heading">
                        <a href="/blog">全部文章 <span aria-hidden="true">↗</span></a>
                    </header>
                    <div class="featured-stories-grid" id="featured-stories-grid" aria-live="polite">
                        <p class="featured-stories-loading">文章正在整理中……</p>
                    </div>
                </div>
            </section>
            <!-- services area end -->

            <!-- portfolio area start -->
            <section class="pl-portfolio-area comic-gallery-area" aria-label="旋转影像集">
                <div class="container">
                    <div class="comic-gallery-wall" id="comic-gallery">
                        <canvas id="comic-gallery-canvas" role="img" aria-label="六张彩色照片组成的旋转影像墙，使用方向键或下方按钮旋转" tabindex="0"></canvas>
                        <div class="comic-gallery-caption" data-gallery-caption hidden aria-live="polite">
                            <span data-gallery-caption-index></span>
                            <strong data-gallery-caption-title></strong>
                            <p data-gallery-caption-description></p>
                        </div>
                        <div class="comic-gallery-controls" aria-label="图片墙控制">
                            <button type="button" data-gallery-previous aria-label="向左旋转图片墙"><i class="fal fa-angle-left" aria-hidden="true"></i></button>
                            <button type="button" data-gallery-next aria-label="向右旋转图片墙"><i class="fal fa-angle-right" aria-hidden="true"></i></button>
                        </div>
                    </div>
                </div>
            </section>
            <!-- portfolio area end -->

            <!-- testimonial area start -->
            <section class="pl-testimonial-area guestbook-comments">
                <div class="container">
                    <div class="row align-items-center">
                        <div class="col-lg-7">
                            <div class="pl-section guestbook-comments-heading pb-35 wow fadeInUp" data-wow-delay="0.1s">
                                <h2 class="pl-section-title mb-20">留言</h2>
                            </div>
                            <div class="pl-testimonial-active swiper-container wow fadeInUp" data-wow-delay="0.3s">
                                <div class="swiper-wrapper">
                                    <div class="swiper-slide">
                                        <div class="pl-testimonial-box" data-tilt>
                                            <div class="pl-testimonial-author-info-title">林间来信</div>
                                            <p class="pl-testimonial-text mb-35">
                                                喜欢你的文字里那种不着急的感觉，读完以后也想把回家的路走慢一点。
                                            </p>
                                        </div>
                                    </div>
                                    <div class="swiper-slide">
                                        <div class="pl-testimonial-box" data-tilt>
                                            <div class="pl-testimonial-author-info-title">周末散步者</div>
                                            <p class="pl-testimonial-text mb-35">
                                                喜欢你的文字里那种不着急的感觉，读完以后也想把回家的路走慢一点。
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div class="swiper-pagination bz-testimonial-pagination"></div>
                            </div>
                        </div>
                        <div class="col-lg-5">
                            <aside class="guestbook-assistant" data-guestbook-assistant data-state="idle" aria-label="访客留言秘书">
                                <div class="guestbook-assistant-bubble" data-assistant-bubble aria-live="polite">
                                    <img src="/assets/img/guestbook-generated/bubble/guestbook-bubble.png" alt="">
                                    <p data-assistant-message>路过的话，留一句再走吧。</p>
                                </div>
                                <button class="guestbook-assistant-trigger" type="button" data-assistant-trigger aria-label="给林屿留言">
                                    <svg class="guestbook-character-svg" viewBox="0 0 320 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="guestbook-character-title">
                                        <title id="guestbook-character-title">戴眼镜、拿着羽毛笔的魔法秘书</title>
                                        <g class="guestbook-pose guestbook-pose-idle"><image href="/assets/img/guestbook-generated/idle/guestbook-idle.png" width="320" height="480" /></g>
                                        <g class="guestbook-pose guestbook-pose-writing"><image href="/assets/img/guestbook-generated/writing/guestbook-writing.png" width="320" height="480" /></g>
                                        <g class="guestbook-pose guestbook-pose-success"><image href="/assets/img/guestbook-generated/success/guestbook-success.png" width="320" height="480" /></g>
                                        <g class="guestbook-pose guestbook-pose-error"><image href="/assets/img/guestbook-generated/error/guestbook-error.png" width="320" height="480" /></g>
                                        <g class="guestbook-ink-trails" aria-hidden="true">
                                            <path d="M144 254c11 2 21 1 31-3M142 262c14 1 26-1 37-4M146 269c10 0 19-1 28-4" />
                                            <path d="M192 249l4-5m-1 9 6-4" />
                                        </g>
                                        <g class="guestbook-stars" aria-hidden="true">
                                            <path d="M48 83v16m-8-8h16M274 140v12m-6-6h12M55 302v10m-5-5h10" />
                                            <circle cx="272" cy="84" r="2.5" /><circle cx="35" cy="193" r="2" />
                                        </g>
                                        <g class="guestbook-success-rays" aria-hidden="true">
                                            <path d="M65 112l-10-13M77 97l-2-17M245 91l7-15M255 110l12-11" />
                                        </g>
                                        <g class="guestbook-error-marks" aria-hidden="true">
                                            <path d="M260 108l5-12m6 17 9-9M71 124l-9-11" />
                                        </g>
                                    </svg>
                                </button>
                                <span class="guestbook-assistant-label">访客留言</span>
                            </aside>
                        </div>
                    </div>
                </div>
            </section>
            <!-- testimonial area end -->

            <!-- counter area start -->
            <div class="pl-counter-area guestbook-counter-area pt-115 pb-80">
                <div class="container">
                    <div class="row">
                        <div class="col-xl-3 col-lg-3 col-md-6 col-sm-6 mb-35">
                            <div class="pl-counter-item wow fadeInUp" data-wow-delay="0.1s" data-tilt>
                                <div class="pl-counter-item-icon">
                                      <i class="fal fa-user-friends"></i>
                                </div>
                                <div class="pl-counter-item-content">
                                    <h5 class="pl-counter-item-count"><span class="odometer" data-count="14">00</span>+</h5>
                                    <span class="pl-counter-item-label">文章</span>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-3 col-lg-3 col-md-6 col-sm-6 mb-35">
                            <div class="pl-counter-item justify-content-center wow fadeInUp"  data-wow-delay="0.3s" data-tilt>
                                <div class="pl-counter-item-icon">
                                    <i class="fal fa-comment-smile"></i>
                                </div>
                                <div class="pl-counter-item-content">
                                    <h5 class="pl-counter-item-count"><span class="odometer" data-count="221">00</span>+</h5>
                                    <span class="pl-counter-item-label">分类</span>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-3 col-lg-3 col-md-6 col-sm-6 mb-35">
                            <div class="pl-counter-item justify-content-center wow fadeInUp"  data-wow-delay="0.5s" data-tilt>
                                <div class="pl-counter-item-icon">
                                    <i class="fal fa-file-alt"></i>
                                </div>
                                <div class="pl-counter-item-content">
                                    <h5 class="pl-counter-item-count"><span class="odometer" data-count="24">00</span>+</h5>
                                    <span class="pl-counter-item-label">随笔</span>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-3 col-lg-3 col-md-6 col-sm-6 mb-35">
                            <div class="pl-counter-item justify-content-end wow fadeInUp"  data-wow-delay="0.7s" data-tilt>
                                <div class="pl-counter-item-icon">
                                    <i class="fal fa-medal"></i>
                                </div>
                                <div class="pl-counter-item-content">
                                    <h5 class="pl-counter-item-count"><span class="odometer" data-count="15">00</span></h5>
                                    <span class="pl-counter-item-label">浏览量</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- counter area end -->

        </main>

        <dialog class="guestbook-dialog" data-guestbook-dialog aria-label="留言表单">
            <form class="guestbook-form" data-guestbook-form>
                <button class="guestbook-close" type="button" data-guestbook-close aria-label="关闭留言表单"><i class="fal fa-times" aria-hidden="true"></i></button>
                <label>怎么称呼你
                    <input name="name" type="text" maxlength="60" autocomplete="name" placeholder="你的名字" required>
                </label>
                <label>联系邮箱 <span>选填</span>
                    <input name="email" type="email" maxlength="200" autocomplete="email" placeholder="name@example.com">
                </label>
                <label>留言主题
                    <select name="subject">
                        <option value="访客留言">访客留言</option>
                        <option value="阅读分享">阅读分享</option>
                        <option value="日常片段">日常片段</option>
                        <option value="其他话题">其他话题</option>
                    </select>
                </label>
                <label>写下你想说的话
                    <textarea name="body" rows="4" maxlength="2000" placeholder="此刻的想法、路上的见闻，或一句问候……" required></textarea>
                </label>
                <p class="guestbook-status" data-guestbook-status role="status" aria-live="polite"></p>
                <button class="guestbook-submit" type="submit"><span>封存留言</span><i class="fal fa-long-arrow-right" aria-hidden="true"></i></button>
            </form>
        </dialog>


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
                                    <p>中国·杭州</p>
                                </div>
                                <div class="pl-footer-widget-contact mb-15 pl-phone">
                                    <span>联系：</span>
                                    <a href="/contact">请通过留言联系</a>
                                    <a href="/contact">欢迎来信交流</a>
                                </div>
                                <div class="pl-footer-widget-contact pl-email">
                                    <span>邮箱：</span>
                                    <a href="mailto:hello@zijiandaily.cn">hello@zijiandaily.cn</a>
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
                                        <a class="admin-login-link" href="/admin/login"><i class="fal fa-lock" aria-hidden="true"></i>管理员登录</a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div class="col-12 site-filing-info" aria-label="备案信息">
                            <span>工信部备案：备案号待补充</span>
                            <span>网安备案：备案号待补充</span>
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
import { onMounted, ref } from 'vue'
import HomeIntro from '@/components/intro/HomeIntro.vue'
import { rememberHomeIntro, shouldPlayHomeIntro } from '@/components/intro/homeIntroVisit'
import { mountLegacyPage } from '@/legacy/mountLegacyPage'

const introPreview = new URLSearchParams(window.location.search).get('intro') === 'preview'
const introVisible = ref(introPreview || shouldPlayHomeIntro())

function finishIntro() {
  if (!introPreview) rememberHomeIntro()
  introVisible.value = false
}

onMounted(() => mountLegacyPage({ bodyClass: "homepage-comic-bg", title: "亿轨星途", scripts: ["/assets/js/jquery.min.js", "/assets/js/bootstrap.bundle.min.js", "/assets/js/swipper-bundle.min.js", "/assets/js/jquery.meanmenu.min.js", "/assets/js/wow.min.js", "/assets/js/jquery.nice-select.min.js", "/assets/js/jquery.scrollUp.min.js", "/assets/js/jquery.magnific-popup.min.js", "/assets/js/imagesloaded.pkgd.min.js", "/assets/js/isotope.pkgd.min.js", "/assets/js/odometer.min.js", "/assets/js/appear.min.js", "/assets/js/animated-headline.js", "/assets/js/back-to-top.min.js", "/assets/js/vanilla-tilt.min.js", "/assets/js/main.js", "/assets/js/blog-api.js", "/assets/js/featured-stories.js", "/assets/js/banner-character.js", "/assets/js/guestbook.js", "/assets/js/wordmark-effects.js", "/assets/js/comic-gallery.js"] }))
</script>
