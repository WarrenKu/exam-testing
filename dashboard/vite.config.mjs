import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const pdfName = 'Surat Undangan Natal SMA N 18 & SMK N 15 BATAM.pdf';
const scrollRevealStyles = `
<style>
  .scroll-reveal { opacity: 0; transform: translateY(18px); transition: opacity 500ms ease, transform 500ms ease; }
  .scroll-reveal.is-visible { opacity: 1; transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) {
    .scroll-reveal { opacity: 1; transform: none; transition: none; }
  }
</style>`;
const scrollRevealScript = `
<script>
  (() => {
    const targets = document.querySelectorAll('.hero, .letterhead, .meta, .recipient, .greeting, .body-copy > p, .theme-panel, .event-card, .closing, .signatures, .credit');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    targets.forEach((target) => {
      target.classList.add('scroll-reveal');
      observer.observe(target);
    });
  })();
</script>`;

const copyStaticSuratPages = {
  name: 'copy-static-surat-pages',
  closeBundle() {
    const source = resolve('public/surat');
    const output = resolve('dist/surat');
    if (!existsSync(source)) return;

    cpSync(source, output, { recursive: true });

    // Also serve the official PDF at the short public URL /surat/<filename>.
    const nestedPdf = resolve(output, 'undangan-natalsman18batam', pdfName);
    if (existsSync(nestedPdf)) {
      cpSync(nestedPdf, resolve(output, pdfName));
    }

    // Add a 500ms fade-up as each invitation section and body paragraph enters the viewport.
    const invitationHtml = resolve(output, 'undangan-natalsman18batam', 'index.html');
    if (existsSync(invitationHtml)) {
      let html = readFileSync(invitationHtml, 'utf8');
      html = html.replace('</head>', `${scrollRevealStyles}\n</head>`);
      html = html.replace('</body>', `${scrollRevealScript}\n</body>`);
      writeFileSync(invitationHtml, html);
    }
  },
};

export default defineConfig({
  plugins: [react(), copyStaticSuratPages],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
