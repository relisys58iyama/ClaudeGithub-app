import './style.css'
import '@fontsource/anton'
import '@fontsource/archivo/400.css'
import '@fontsource/archivo/600.css'
import '@fontsource/archivo/700.css'

import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FrameScrubber } from './frameScrubber'

gsap.registerPlugin(ScrollTrigger)

const yearEl = document.getElementById('year')
if (yearEl) yearEl.textContent = String(new Date().getFullYear())

// ---------------------------------------------------------------------------
// Lenis smooth scroll <-> GSAP ScrollTrigger
// ---------------------------------------------------------------------------
const lenis = new Lenis({
  duration: 1.15,
  smoothWheel: true,
})

lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})
gsap.ticker.lagSmoothing(0)

// ---------------------------------------------------------------------------
// Preloader
// ---------------------------------------------------------------------------
function runPreloader(): Promise<void> {
  return new Promise((resolve) => {
    const el = document.getElementById('preloader')
    if (!el) return resolve()
    const tl = gsap.timeline({
      onComplete: () => {
        el.remove()
        resolve()
      },
    })
    tl.to('#preloader-word', { opacity: 1, letterSpacing: '0.08em', duration: 0.7, ease: 'power2.out' })
      .to(el, { delay: 0.25, yPercent: -100, duration: 0.8, ease: 'power4.inOut' })
  })
}

// ---------------------------------------------------------------------------
// HERO — canvas orbit scrub + kinetic title + subtitle + stats
// ---------------------------------------------------------------------------
function initHero() {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null
  const pin = document.getElementById('hero-pin')
  const heroSection = document.getElementById('hero')
  if (!canvas || !pin || !heroSection) return

  const orbit = new FrameScrubber(canvas)
  orbit.load('hero')

  ScrollTrigger.create({
    trigger: heroSection,
    start: 'top top',
    end: 'bottom bottom',
    pin: pin,
    pinSpacing: false,
    scrub: true,
    onUpdate: (self) => orbit.setProgress(self.progress),
  })

  // Letter-by-letter kinetic title reveal
  const lines = gsap.utils.toArray<HTMLElement>('#hero-title .line')
  lines.forEach((line) => {
    const text = line.textContent || ''
    line.innerHTML = text
      .split('')
      .map((ch) => `<span class="char">${ch === ' ' ? '&nbsp;' : ch}</span>`)
      .join('')
  })
  const chars = gsap.utils.toArray<HTMLElement>('#hero-title .char')
  gsap.set(chars, { yPercent: 120, opacity: 0 })

  const introTl = gsap.timeline({ delay: 0.15 })
  introTl
    .to(chars, {
      yPercent: 0,
      opacity: 1,
      duration: 0.9,
      stagger: 0.035,
      ease: 'power4.out',
    })
    .to(
      '#hero-subtitle span',
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out' },
      '-=0.4',
    )
    .to('.scroll-cue', { opacity: 1, duration: 0.5 }, '-=0.2')

  // Title drifts + fades as user scrolls into the orbit
  gsap.to('.hero-copy', {
    scrollTrigger: {
      trigger: heroSection,
      start: 'top top',
      end: '30% top',
      scrub: true,
    },
    yPercent: -30,
    opacity: 0,
    ease: 'none',
  })

  gsap.to('.scroll-cue', {
    scrollTrigger: {
      trigger: heroSection,
      start: 'top top',
      end: '10% top',
      scrub: true,
    },
    opacity: 0,
    ease: 'none',
  })

  // Stats count-up
  const stats = gsap.utils.toArray<HTMLElement>('.stat-num')
  stats.forEach((stat) => {
    const target = Number(stat.dataset.target || '0')
    const suffix = stat.dataset.suffix || ''
    const counter = { val: 0 }
    ScrollTrigger.create({
      trigger: stat,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          val: target,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            stat.textContent = Math.round(counter.val) + suffix
          },
        })
      },
    })
  })
}

// ---------------------------------------------------------------------------
// THREE PILLARS — pinned reveal over "The Builder" scene
// ---------------------------------------------------------------------------
function initPillars() {
  const section = document.getElementById('pillars')
  const pin = document.getElementById('pillars-pin')
  const canvas = document.getElementById('builder-canvas') as HTMLCanvasElement | null
  if (!section || !pin || !canvas) return

  gsap.set('.pillar-line', { opacity: 0, y: 24 })

  const builder = new FrameScrubber(canvas)
  builder.load('builder')

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: '+=220%',
    pin,
    pinSpacing: true,
    scrub: true,
    onUpdate: (self) => builder.setProgress(self.progress),
    animation: gsap.timeline().to('.pillar-line[data-pillar="1"]', { opacity: 1, y: 0, duration: 1 })
      .to('.pillar-line[data-pillar="1"]', { opacity: 0.25, duration: 0.6 }, '+=0.4')
      .to('.pillar-line[data-pillar="2"]', { opacity: 1, y: 0, duration: 1 }, '<')
      .to('.pillar-line[data-pillar="2"]', { opacity: 0.25, duration: 0.6 }, '+=0.4')
      .to('.pillar-line[data-pillar="3"]', { opacity: 1, y: 0, duration: 1.2 }, '<'),
  })
}

// ---------------------------------------------------------------------------
// WORK — cards over "The Closer" scene
// ---------------------------------------------------------------------------
function initWork() {
  const section = document.getElementById('work')
  const canvas = document.getElementById('closer-canvas') as HTMLCanvasElement | null
  if (!section || !canvas) return

  const closer = new FrameScrubber(canvas)
  closer.load('closer')

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => closer.setProgress(self.progress),
  })

  const cards = gsap.utils.toArray<HTMLElement>('.work-card')
  gsap.set(cards, { opacity: 0, y: 60 })
  cards.forEach((card, i) => {
    ScrollTrigger.create({
      trigger: card,
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.to(card, { opacity: 1, y: 0, duration: 0.9, delay: i * 0.08, ease: 'power3.out' }),
    })

    card.addEventListener('mouseenter', () => {
      gsap.to(card, { y: -10, duration: 0.4, ease: 'power2.out' })
    })
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { y: 0, duration: 0.5, ease: 'power2.out' })
    })
  })
}

// ---------------------------------------------------------------------------
// FINALE
// ---------------------------------------------------------------------------
function initFinale() {
  const section = document.getElementById('finale')
  if (!section) return

  gsap.set('.finale-title, .finale-sub, .finale-actions', { opacity: 0, y: 30 })
  ScrollTrigger.create({
    trigger: section,
    start: 'top 70%',
    once: true,
    onEnter: () => {
      gsap
        .timeline()
        .to('.finale-title', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' })
        .to('.finale-sub', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5')
        .to('.finale-actions', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    },
  })
}

// ---------------------------------------------------------------------------
// Nav visibility
// ---------------------------------------------------------------------------
function initNav() {
  const nav = document.getElementById('nav')
  if (!nav) return
  ScrollTrigger.create({
    start: 'top -80',
    end: 99999,
    toggleClass: { targets: nav, className: 'nav--scrolled' },
  })
}

runPreloader().then(() => {
  initHero()
  initPillars()
  initWork()
  initFinale()
  initNav()
  ScrollTrigger.refresh()
})
