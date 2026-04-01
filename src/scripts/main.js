import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

// ============================================
// SMOOTH SCROLL
// ============================================
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
})

function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
}
requestAnimationFrame(raf)

lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

// Anchor links
document.querySelectorAll('a[href^="#"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault()
    const target = document.querySelector(el.getAttribute('href'))
    if (target) lenis.scrollTo(target, { offset: 0 })
  })
})

// ============================================
// CUSTOM CURSOR — small dot, always visible
// ============================================
const cursor = document.getElementById('cursor')

if (cursor && window.innerWidth > 768) {
  let mx = 0, my = 0

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX
    my = e.clientY
  })

  gsap.ticker.add(() => {
    gsap.set(cursor, { x: mx, y: my })
  })
}

// ============================================
// LOADER
// ============================================
const loader = document.getElementById('loader')
const loaderLine = loader.querySelector('.loader__line')
const loaderText = loader.querySelector('.loader__text')

const loaderTl = gsap.timeline({
  onComplete: () => {
    loader.classList.add('loader--done')
    gsap.to(loader, {
      opacity: 0, duration: 0.6, ease: 'power2.inOut',
      onComplete: () => {
        loader.style.display = 'none'
        initAnimations()
      }
    })
  }
})

loaderTl
  .to(loaderLine, { scaleX: 1, duration: 1.5, ease: 'power2.inOut' })
  .to(loaderText, { color: '#d8d0c4', duration: 0.4 }, '-=0.6')
  .to({}, { duration: 0.3 })

// ============================================
// CURSOR REVEAL — update CSS custom properties
// ============================================
const revealBg = document.getElementById('reveal-bg')
if (revealBg && window.innerWidth > 768) {
  let rx = window.innerWidth / 2, ry = window.innerHeight / 2
  let rtx = rx, rty = ry

  document.addEventListener('mousemove', (e) => {
    rtx = e.clientX
    rty = e.clientY
  })

  function updateReveal() {
    rx += (rtx - rx) * 0.08
    ry += (rty - ry) * 0.08
    revealBg.style.setProperty('--mx', rx + 'px')
    revealBg.style.setProperty('--my', ry + 'px')
    requestAnimationFrame(updateReveal)
  }
  updateReveal()
}

// ============================================
// HEADER FADE ON SCROLL
// ============================================
const header = document.getElementById('header')
gsap.fromTo(header, { opacity: 0, y: -20 }, {
  opacity: 1, y: 0,
  scrollTrigger: {
    trigger: '.manifesto',
    start: 'top 80%',
    end: 'top 50%',
    scrub: true,
  }
})

// ============================================
// SCROLL-TRIGGERED ANIMATIONS
// ============================================
function initAnimations() {
  // Hero title
  gsap.fromTo('.hero__title-line',
    { yPercent: 110, opacity: 0 },
    { yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: 'power3.out' }
  )

  // Hero scroll line
  gsap.fromTo('.hero__bottom [data-animate="fade"]',
    { opacity: 0 },
    { opacity: 1, duration: 1, delay: 1.2, ease: 'power2.out' }
  )

  // Manifesto — parallax between lines (each moves at different speed)
  const manifestoTexts = document.querySelectorAll('.manifesto__text')
  const speeds = [30, 20, 10, 25] // different y-offset per line
  manifestoTexts.forEach((el, i) => {
    // Entry animation
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 55%', toggleActions: 'play none none reverse' }
      }
    )
    // Parallax drift while in view
    gsap.to(el, {
      y: -(speeds[i] || 15),
      ease: 'none',
      scrollTrigger: {
        trigger: '.manifesto',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      }
    })
  })

  // Section titles
  document.querySelectorAll('.section-title').forEach((title) => {
    gsap.fromTo(title.querySelectorAll('.section-title__line'),
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: title, start: 'top 80%' }
      }
    )
  })

  // Senal title
  const senalTitle = document.querySelector('.senal__title')
  if (senalTitle) {
    gsap.fromTo(senalTitle.querySelectorAll('.section-title__line'),
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: senalTitle, start: 'top 80%' }
      }
    )
  }

  // Registro description
  document.querySelectorAll('.registro__desc').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 15 }, {
      opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%' }
    })
  })

  // Gallery reveal — clip-path curtain + scale down (Tofu-style)
  document.querySelectorAll('[data-animate="reveal"]').forEach((el) => {
    const img = el.querySelector('img')
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onComplete: () => {
        el.removeAttribute('data-animate')
        gsap.set(el, { clearProps: 'clipPath,opacity' })
        if (img) gsap.set(img, { clearProps: 'transform' })
      }
    })
    tl.fromTo(el,
      { clipPath: 'inset(100% 0 0 0)', opacity: 1 },
      { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power3.inOut' }
    )
    if (img) {
      tl.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
    }
  })

  // Gallery parallax — images drift at different speeds
  document.querySelectorAll('.registro__item').forEach((item, i) => {
    const speed = 10 + (i % 3) * 12 // 10, 22, 34, 10, 22, 34...
    gsap.to(item, {
      y: -speed,
      ease: 'none',
      scrollTrigger: {
        trigger: item,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      }
    })
  })

  // Senal fades
  document.querySelectorAll('.senal [data-animate="fade"]').forEach((el) => {
    gsap.fromTo(el,
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      }
    )
  })

  // Divider lines
  document.querySelectorAll('.divider__line').forEach((line) => {
    gsap.to(line, {
      scaleX: 1, duration: 1.2, ease: 'power2.inOut',
      scrollTrigger: { trigger: line, start: 'top 90%' }
    })
  })

  // Recalculate trigger positions after delayed init
  ScrollTrigger.refresh()
}

// ============================================
// MAGNETIC CURSOR — links attract the cursor dot
// ============================================
if (window.innerWidth > 768) {
  document.querySelectorAll('.header__link, .header__logo').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      gsap.to('.cursor__dot', { scale: 2.5, opacity: 0.3, duration: 0.3, ease: 'power2.out' })
    })
    el.addEventListener('mouseleave', () => {
      gsap.to('.cursor__dot', { scale: 1, opacity: 0.55, duration: 0.3, ease: 'power2.out' })
    })
  })

  document.querySelectorAll('.registro__item').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      gsap.to('.cursor__dot', { scale: 3, opacity: 0.2, duration: 0.3, ease: 'power2.out' })
    })
    el.addEventListener('mouseleave', () => {
      gsap.to('.cursor__dot', { scale: 1, opacity: 0.55, duration: 0.3, ease: 'power2.out' })
    })
  })
}

// ============================================
// IMAGE HOVER TILT
// ============================================
if (window.innerWidth > 768) {
  document.querySelectorAll('.registro__item').forEach((item) => {
    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      gsap.to(item, {
        rotateY: x * 6, rotateX: -y * 6,
        duration: 0.4, ease: 'power2.out',
        transformPerspective: 800,
      })
    })
    item.addEventListener('mouseleave', () => {
      gsap.to(item, {
        rotateY: 0, rotateX: 0,
        duration: 0.6, ease: 'power2.out',
      })
    })
  })
}
