<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="site-shell">
    <header class="site-header">
      <RouterLink class="wordmark" to="/" aria-label="亿轨星途首页">亿轨星途</RouterLink>
      <nav aria-label="主导航">
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/blog">文章</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
        <RouterLink to="/contact">留言</RouterLink>
      </nav>
    </header>

    <section class="hero" aria-labelledby="hero-title">
      <p class="eyebrow">阅读 · 城市漫游 · 日常片段</p>
      <h1 id="hero-title">把时间放慢，<br />记下路上的微光。</h1>
      <p class="hero-copy">在亿轨星途，收藏读过的句子、走过的街道，以及那些值得反复回想的小事。</p>
      <RouterLink class="primary-link" to="/blog">从最新文章开始 <span aria-hidden="true">↗</span></RouterLink>
      <div class="hero-mark" aria-hidden="true">轨</div>
    </section>

    <footer class="site-footer">
      <span>© 2026 亿轨星途</span>
      <RouterLink to="/admin/login">管理员登录</RouterLink>
    </footer>
  </main>
</template>
