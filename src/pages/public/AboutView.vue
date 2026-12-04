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

                <div class="top_social footer_social offset_social mt-40 mb-30 about-sidebar-social" aria-label="社交媒体">
                    <a href="#" aria-label="QQ"><i class="fab fa-qq" aria-hidden="true"></i></a>
                    <a href="#" aria-label="微信"><i class="fab fa-weixin" aria-hidden="true"></i></a>
                    <a href="#" aria-label="哔哩哔哩"><span aria-hidden="true">哔</span></a>
                    <a href="#" aria-label="X"><span aria-hidden="true">X</span></a>
                    <a href="#" aria-label="GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>
                    <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f" aria-hidden="true"></i></a>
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
                                        <li class="active"><a href="/about"><img class="nav-comic-word" src="/assets/img/nav-comic/about.png" alt="关于我"></a></li>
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

            <section class="pl-banner-area breadcrumb-height pl-breadcrumb-banner d-flex align-items-center" data-background="/assets/img/about/about-bg.jpg">
                <div class="container">
                    <div class="row">
                        <div class="col-12">
                            <div class="pl-breadcrumb-wrap text-center">
                                <h2 class="pl-breadcrumb-title wow fadeInUp" data-wow-delay="0.1s">关于我</h2>
                                <div class="pl-breadcrumb-list wow fadeInUp" data-wow-delay="0.3s">
                                    <a href="/">首页</a>
                                    <span>关于我</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- banner area end -->

            <!-- about area start -->

            <section class="pl-about-area pl-about-section pt-224 pb-65">
                <div class="container">
                    <div class="row">
                        <div class="col-xl-6 col-lg-6 mb-50">
                            <div class="pl-about-img-content wow fadeInUp" data-wow-delay="0.1s" >
                                <div class="pl-about-img w_img about-img-border">
                                    <img src="/assets/img/about/about-thumb-2.jpg" alt="img">
                                </div>
                                <div class="pl-about-personal-content">
                                    <div class="pl-about-personal-name mb-35">
                                        <h3 class="pl-about-personal-name-title">林屿</h3>
                                        <span>读者留言</span>
                                    </div>
                                    <div class="pl-about-personal-social mb-40" aria-label="社交媒体">
                                        <a href="#" aria-label="QQ"><i class="fab fa-qq" aria-hidden="true"></i></a>
                                        <a href="#" aria-label="微信"><i class="fab fa-weixin" aria-hidden="true"></i></a>
                                        <a href="#" aria-label="哔哩哔哩"><span aria-hidden="true">哔</span></a>
                                        <a href="#" aria-label="X"><span aria-hidden="true">X</span></a>
                                        <a href="#" aria-label="GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>
                                        <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f" aria-hidden="true"></i></a>
                                    </div>
                                    <div class="pl-about-personal-info">
                                        <h3 class="pl-about-personal-info-title">个人信息</h3>
                                        <table class="pl-about-personal-info-table">
                                            <tr>
                                                <th>名字</th>
                                                <th class="table-space">:</th>
                                                <td>林屿</td>
                                            </tr>
                                            <tr>
                                                <th>年龄</th>
                                                <th class="table-space">:</th>
                                                <td>自由记录者</td>
                                            </tr>
                                            <tr>
                                                <th>语言</th>
                                                <th class="table-space">:</th>
                                                <td>中文</td>
                                            </tr>
                                            <tr>
                                                <th>兴趣</th>
                                                <th class="table-space">:</th>
                                                <td>阅读与写作</td>
                                            </tr>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-6 col-lg-6 mb-50">
                            <div class="pl-about-content ml-50 wow fadeInUp" data-wow-delay="0.3s">
                                <div class="pl-section pb-40">
                                    <span class="pl-section-subtitle">关于我</span>
                                    <h2 class="pl-section-title mb-20">
                                        你好，我是林屿
                                    </h2>
                                    <p class="pl-section-text mb-25">
                                        我喜欢读书，也喜欢在城市里散步。这个博客用来收集读过的句子、生活里细小的发现，还有那些想慢慢讲清楚的念头。希望你在这里读得自在。
                                    </p>
                                    <p class="pl-section-text mb-25">
                                        这里没有太多结论，只是一些真实的阅读记录和日常片段。谢谢你愿意读到这里。
                                    </p>
                                </div>

                                <div class="pl-section about-cat-block mb-45 wow fadeInUp" data-wow-delay="0.2s">
                                    <h3 class="pl-about-block-title mb-25">我在写什么</h3>
                                    <div class="row">
                                        <div class="col-sm-6 mb-20">
                                            <a href="/blog?category=city" class="about-cat-card" data-tilt>
                                                <span class="about-cat-icon"><i class="fal fa-city"></i></span>
                                                <h4>城市漫游</h4>
                                                <p>散步路线、街角观察，和城市里安静的地方。</p>
                                            </a>
                                        </div>
                                        <div class="col-sm-6 mb-20">
                                            <a href="/blog?category=reading" class="about-cat-card" data-tilt>
                                                <span class="about-cat-icon"><i class="fal fa-book-open"></i></span>
                                                <h4>阅读手记</h4>
                                                <p>读过的书、划线的句子，和读完之后的想法。</p>
                                            </a>
                                        </div>
                                        <div class="col-sm-6 mb-20">
                                            <a href="/blog?category=daily" class="about-cat-card" data-tilt>
                                                <span class="about-cat-icon"><i class="fal fa-mug-hot"></i></span>
                                                <h4>日常片段</h4>
                                                <p>生活里值得记住的小事，写给未来的自己。</p>
                                            </a>
                                        </div>
                                        <div class="col-sm-6 mb-20">
                                            <a href="/blog?category=essay" class="about-cat-card" data-tilt>
                                                <span class="about-cat-icon"><i class="fal fa-pen-nib"></i></span>
                                                <h4>随笔</h4>
                                                <p>想慢慢讲清楚的念头，写作练习也在这里。</p>
                                            </a>
                                        </div>
                                    </div>
                                </div>

                                <div class="pl-section about-reading-block mb-45 wow fadeInUp" data-wow-delay="0.3s">
                                    <h3 class="pl-about-block-title mb-25">现在在读</h3>
                                    <div class="about-reading-card">
                                        <div class="about-reading-cover">
                                            <img src="/assets/img/blog/blog-3.jpg" alt="正在读的书">
                                        </div>
                                        <div class="about-reading-info">
                                            <h4>《散步去》</h4>
                                            <p class="about-reading-author">谷口治郎 · 漫画</p>
                                            <p>一个普通人在日常里散步的漫画。节奏很慢，适合在晚上读几页再睡。</p>
                                        </div>
                                    </div>
                                </div>

                                <div class="pl-section about-contact-block wow fadeInUp" data-wow-delay="0.4s">
                                    <h3 class="pl-about-block-title mb-25">找到我</h3>
                                    <p class="pl-section-text mb-15">
                                        常住杭州。如果你也喜欢慢一点的生活，欢迎来信聊聊读过的书、走过的路。
                                    </p>
                                    <div class="about-contact-actions">
                                        <a href="mailto:hello@zijiandaily.cn" class="pl-theme-btn">hello@zijiandaily.cn</a>
                                        <a href="/contact" class="pl-theme-btn about-contact-alt">给我留言</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- about area end -->


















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
import { onMounted } from 'vue'
import { mountLegacyPage } from '@/legacy/mountLegacyPage'

onMounted(() => mountLegacyPage({ bodyClass: "interior-comic about-page", title: "亿轨星途", scripts: ["/assets/js/jquery.min.js", "/assets/js/bootstrap.bundle.min.js", "/assets/js/swipper-bundle.min.js", "/assets/js/jquery.meanmenu.min.js", "/assets/js/wow.min.js", "/assets/js/jquery.nice-select.min.js", "/assets/js/jquery.scrollUp.min.js", "/assets/js/jquery.magnific-popup.min.js", "/assets/js/imagesloaded.pkgd.min.js", "/assets/js/isotope.pkgd.min.js", "/assets/js/odometer.min.js", "/assets/js/appear.min.js", "/assets/js/animated-headline.js", "/assets/js/back-to-top.min.js", "/assets/js/vanilla-tilt.min.js", "/assets/js/main.js", "/assets/js/blog-api.js"] }))
</script>
