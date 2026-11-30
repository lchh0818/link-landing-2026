import { gsap } from 'gsap';

export function createEditorialMotion(root: HTMLElement) {
  for (const section of root.querySelectorAll<HTMLElement>('[data-home-reveal]')) {
    const title = section.querySelector('[data-home-title]');
    const cards = [...section.querySelectorAll('[data-home-cards] > li, [data-sponsor-grid] > li')];
    const reveal = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 88%', once: true } })
      .from(section, { y: 14, opacity: 0.72, duration: 0.55, ease: 'power2.out', clearProps: 'transform,opacity' })
      .from(title, { y: 12, duration: 0.55, ease: 'power2.out', clearProps: 'transform' }, 0.05);
    if (cards.length) reveal.from(cards, { opacity: 0.65, y: 14, duration: 0.4, stagger: 0.11, clearProps: 'transform,opacity' }, 0.14);
  }
  for (const art of root.querySelectorAll('[data-home-parallax]')) {
    gsap.fromTo(art, { y: -4 }, { y: 4, ease: 'none', scrollTrigger: { trigger: art.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  }
}
