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
                                        <li><a href="/blog"><img class="nav-comic-word" src="/assets/img/nav-comic/article.png" alt="文章"></a></li>
                                        <li><a href="/about"><img class="nav-comic-word" src="/assets/img/nav-comic/about.png" alt="关于我"></a></li>
                                        <li class="active"><a href="/contact"><img class="nav-comic-word" src="/assets/img/nav-comic/message.png" alt="留言"></a></li>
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
                                <h2 class="pl-breadcrumb-title wow fadeInUp" data-wow-delay="0.1s">留言</h2>
                                <div class="pl-breadcrumb-list wow fadeInUp" data-wow-delay="0.3s">
                                    <a href="/">首页</a>
                                    <span>留言</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- banner area end -->


            <!-- contact area start -->

            <section class="pl-contact-section pt-120 pb-50">
                <div class="container">
                    <div class="contact-info-2 mb-30">
                        <div class="row">
                            <div class="col-xl-4 col-lg-4 col-md-6 mb-40">
                                <div class="contact-info-item-2 wow fadeInUp" data-wow-delay="0.1s" data-tilt>
                                    <div class="contact-info-item-icon">
                                        <i class="fal fa-map-marker-alt"></i>
                                    </div>
                                    <div class="contact-info-content-2">
                                        <h4 class="title">写信给我</h4>
                                        <p>常住杭州 <br> 偶尔去旅行</p>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-4 col-lg-4 col-md-6 mb-40">
                                <div class="contact-info-item-2 wow fadeInUp" data-wow-delay="0.3s" data-tilt>
                                    <div class="contact-info-item-icon">
                                        <i class="fal fa-phone-alt"></i>
                                    </div>
                                    <div class="contact-info-content-2">
                                        <h4 class="title">联系方式</h4>
                                            <a href="/contact#api-contact-form">欢迎通过留言联系我</a>
                                            <a href="mailto:hello@zijiandaily.cn">也可以直接发邮件</a>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-4 col-lg-4 col-md-6 mb-40">
                                <div class="contact-info-item-2 wow fadeInUp" data-wow-delay="0.5s" data-tilt>
                                    <div class="contact-info-item-icon">
                                        <i class="fal fa-envelope-open-text"></i>
                                    </div>
                                    <div class="contact-info-content-2">
                                        <h4 class="title">电子邮箱</h4>
                                            <a href="mailto:hello@zijiandaily.cn">hello@zijiandaily.cn</a>
                                            <p>来信通常一两天内回复</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-xl-7">
                            <div class="contact-form-2 mb-70 wow fadeInUp" data-wow-delay="0.1s">
                                <h2 class="contact-form-title">给林屿留句话</h2>
                                <form action="/" id="api-contact-form">
                                    <div class="row">
                                        <div class="col-xl-6 col-lg-6 col-md-6">
                                            <input type="text" name="name" placeholder="你的称呼" required maxlength="60">
                                        </div>
                                        <div class="col-xl-6 col-lg-6 col-md-6">
                                            <input type="email" name="email" placeholder="你的邮箱" required maxlength="200">
                                        </div>
                                        <div class="col-xl-6 col-lg-6 col-md-6">
                                            <select name="subject" class="has-nice-select pl-contact-subject-2">
                                                <option value="留言" selected>留言主题</option>
                                                <option value="阅读分享">阅读分享</option>
                                                <option value="日常片段">日常片段</option>
                                                <option value="其他话题">其他话题</option>
                                            </select>
                                        </div>
                                        <div class="col-12">
                                            <textarea name="body" cols="30" rows="10" placeholder="写下你想说的话……" required maxlength="2000"></textarea>
                                        </div>
                                        <div class="col-12">
                                            <button type="submit" class="pl-theme-btn full-width">发送留言 <i class="fal fa-long-arrow-right"></i></button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                        <div class="col-xl-5">
                            <div class="contact-aside mb-70 wow fadeInUp" data-wow-delay="0.3s">
                                <div class="contact-aside-card" data-tilt>
                                    <h3 class="contact-aside-title">关于这个留言板</h3>
                                    <p class="contact-aside-text">
                                        这里的每一条留言我都会看。不用写得正式，想到什么就说什么：一本书、一条散步路线、一个最近的念头，都可以。
                                    </p>
                                    <p class="contact-aside-text">
                                        如果是比较长的内容，也欢迎直接发邮件给我，回复会更快一些。
                                    </p>
                                    <div class="contact-aside-actions">
                                        <a href="mailto:hello@zijiandaily.cn" class="pl-theme-btn">发邮件</a>
                                        <a href="/about" class="pl-theme-btn contact-aside-alt">先了解我</a>
                                    </div>
                                </div>
                                <aside class="guestbook-assistant contact-guestbook-assistant" data-state="idle" aria-label="访客留言秘书">
                                    <div class="guestbook-assistant-bubble" aria-hidden="true">
                                        <img src="/assets/img/guestbook-generated/bubble/guestbook-bubble.png" alt="">
                                        <p>路过的话，留一句再走吧。</p>
                                    </div>
                                    <div class="guestbook-assistant-trigger" aria-hidden="true">
                                        <svg class="guestbook-character-svg" viewBox="0 0 320 480" xmlns="http://www.w3.org/2000/svg">
                                            <g class="guestbook-pose guestbook-pose-idle"><image href="/assets/img/guestbook-generated/idle/guestbook-idle.png" width="320" height="480" /></g>
                                            <g class="guestbook-stars" aria-hidden="true">
                                                <path d="M48 83v16m-8-8h16M274 140v12m-6-6h12M55 302v10m-5-5h10" />
                                                <circle cx="272" cy="84" r="2.5" /><circle cx="35" cy="193" r="2" />
                                            </g>
                                        </svg>
                                    </div>
                                </aside>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- contact area end -->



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
import { mountLegacyPage } from '@/legacy/mountLegacyPage'

onMounted(() => mountLegacyPage({ bodyClass: "interior-comic contact-page", title: "亿轨星途", scripts: ["/assets/js/jquery.min.js", "/assets/js/bootstrap.bundle.min.js", "/assets/js/swipper-bundle.min.js", "/assets/js/jquery.meanmenu.min.js", "/assets/js/wow.min.js", "/assets/js/jquery.nice-select.min.js", "/assets/js/jquery.scrollUp.min.js", "/assets/js/jquery.magnific-popup.min.js", "/assets/js/imagesloaded.pkgd.min.js", "/assets/js/isotope.pkgd.min.js", "/assets/js/odometer.min.js", "/assets/js/appear.min.js", "/assets/js/animated-headline.js", "/assets/js/back-to-top.min.js", "/assets/js/vanilla-tilt.min.js", "/assets/js/main.js", "/assets/js/blog-api.js"] }))
</script>
