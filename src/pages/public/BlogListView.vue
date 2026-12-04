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
                                <h2 class="pl-breadcrumb-title wow fadeInUp" data-wow-delay="0.1s">文章</h2>
                                <div class="pl-breadcrumb-list wow fadeInUp" data-wow-delay="0.3s">
                                    <a href="/">首页</a>
                                    <span>文章</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- banner area end -->

            <!-- blog area start -->

            <section class="pl-blog-area pt-80 pb-50">
                <div class="container">
                    <!-- category filter tabs -->
                    <BlogCategoryScroller class="mb-60" />
                    <form id="blog-filter-form" class="blog-filter-bar mb-35" role="search">
                        <label class="blog-search-field">
                            <span class="visually-hidden">搜索文章</span>
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="6.8" />
                                <path d="m16 16 5 5" />
                            </svg>
                            <input id="blog-search-input" name="q" type="search" placeholder="搜索文章标题、摘要或分类…" autocomplete="off">
                        </label>
                        <label class="blog-filter-select">
                            <span class="visually-hidden">筛选阅读时长</span>
                            <select id="blog-duration-filter" name="duration" aria-label="筛选阅读时长">
                                <option value="all">全部时长</option>
                                <option value="short">5 分钟以内</option>
                                <option value="medium">6–10 分钟</option>
                                <option value="long">10 分钟以上</option>
                            </select>
                        </label>
                        <label class="blog-filter-select">
                            <span class="visually-hidden">文章排序方式</span>
                            <select id="blog-sort-select" name="sort" aria-label="文章排序方式">
                                <option value="newest">最新发布</option>
                                <option value="oldest">最早发布</option>
                                <option value="shortest">阅读时间从短到长</option>
                                <option value="longest">阅读时间从长到短</option>
                                <option value="title">标题顺序</option>
                            </select>
                        </label>
                        <button class="blog-search-submit" type="submit" aria-label="搜索文章">
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="6.8" />
                                <path d="m16 16 5 5" />
                            </svg>
                        </button>
                    </form>
                    <p id="blog-results-count" class="blog-results-count" aria-live="polite"></p>
                    <div class="row" id="api-grid-posts">
                        <!-- posts injected by blog-api.js -->
                        <div class="col-12">
                            <p class="blog-list-status blog-loading-placeholder" role="status">正在加载文章…</p>
                        </div>
                    </div>
                    <div class="row" id="blog-pagination-row">
                        <div class="col-12">
                            <nav class="pl-pagination mt-10 mb-70" id="blog-pagination" aria-label="文章分页">
                                <!-- pagination injected by blog-api.js -->
                            </nav>
                        </div>
                    </div>
                </div>
            </section>

            <!-- blog area end -->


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
                                    <p>中国·杭州</p>
                                </div>
                                <div class="pl-footer-widget-contact mb-15 pl-phone">
                                    <span>联系：</span>
                                    <a href="/contact">请通过留言联系</a>
                                    <a href="/contact">欢迎来信交流</a>
                                </div>
                                <div class="pl-footer-widget-contact pl-email">
                                    <span>邮筱：</span>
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
import { onMounted } from 'vue'
import BlogCategoryScroller from '@/components/BlogCategoryScroller.vue'
import { mountLegacyPage } from '@/legacy/mountLegacyPage'

onMounted(() => mountLegacyPage({ bodyClass: "interior-comic blog-grid-page", title: "亿轨星途", scripts: ["/assets/js/jquery.min.js", "/assets/js/bootstrap.bundle.min.js", "/assets/js/swipper-bundle.min.js", "/assets/js/jquery.meanmenu.min.js", "/assets/js/wow.min.js", "/assets/js/jquery.nice-select.min.js", "/assets/js/jquery.scrollUp.min.js", "/assets/js/jquery.magnific-popup.min.js", "/assets/js/imagesloaded.pkgd.min.js", "/assets/js/isotope.pkgd.min.js", "/assets/js/odometer.min.js", "/assets/js/appear.min.js", "/assets/js/animated-headline.js", "/assets/js/back-to-top.min.js", "/assets/js/vanilla-tilt.min.js", "/assets/js/main.js", "/assets/js/blog-api.js"] }))
</script>
