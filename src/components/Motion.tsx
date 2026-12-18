import { useEffect, useRef, useSyncExternalStore, type PropsWithChildren } from 'react';
import { animate, useInView } from 'motion/react';

let motionQuery: MediaQueryList | undefined;
const preferenceSubscribers = new Set<() => void>();
const getMotionQuery = () => motionQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)');
const notifyPreference = () => preferenceSubscribers.forEach(subscriber => subscriber());
const subscribePreference = (subscriber: () => void) => {
  const query = getMotionQuery();
  preferenceSubscribers.add(subscriber);
  if (preferenceSubscribers.size === 1) query.addEventListener('change', notifyPreference);
  return () => {
    preferenceSubscribers.delete(subscriber);
    if (!preferenceSubscribers.size) query.removeEventListener('change', notifyPreference);
  };
};
const getPreference = () => getMotionQuery().matches;
const serverPreference = () => true;

/** A shared reactive preference; this installed Motion version only reads it once. */
export function useMotionPreference() {
  return useSyncExternalStore(subscribePreference, getPreference, serverPreference);
}

/** Runs after hydration; the unenhanced document is always fully visible. */
export function useLessonEntrance() {
  const scope = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    if (!scope.current) return;
    const parts = scope.current.querySelectorAll<HTMLElement>('[data-entrance]');
    const reset = () => parts.forEach(part => {
      part.style.removeProperty('opacity');
      part.style.removeProperty('transform');
    });
    if (reduced) { reset(); return; }
    const controls = Array.from(parts, (part, index) => animate(part,
      { opacity: [0.35, 1], y: [18, 0] },
      { duration: 0.6, delay: Math.min(index * 0.045, 0.18), ease: [0.16, 1, 0.3, 1] }
    ));
    return () => { controls.forEach(control => control.stop()); reset(); };
  }, [reduced]);
  return scope;
}

const revealTargets = [
  '.coach__copy > *', '.method li', '.method__note', '.section__head > *',
  '.figure', '.curriculum__intro > *', '.track', '.formats__side > *',
  '.format-shell', '.formats__statement', '.studio__copy > *', '.hours tbody tr',
  '.intake__copy > *', '.assessment > .field', '.assessment__submit',
  '.assessment__connection', '.footer-mast__wordmark', '.footer-mast__line',
  '.footer-mast__nav', '.footer-colophon',
].join(',');

/** One observer for the page; no React renders or scroll handlers per reveal. */
export function useSiteMotion() {
  const reduced = useMotionPreference();
  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(revealTargets));
    const animations = new Set<Animation>();
    const nodeAnimations = new WeakMap<HTMLElement, Animation>();
    const observer = new IntersectionObserver(entries => {
      if (getPreference()) return;
      const entering = entries.filter(entry => entry.isIntersecting);
      entering.forEach((entry, index) => {
        const node = entry.target as HTMLElement;
        observer.unobserve(node);
        node.dataset.revealState = 'running';
        const animation = node.animate([
          { opacity: 0, transform: `translateY(${innerWidth < 640 ? 18 : 30}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 760, delay: Math.min(index * 65, 260), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
        animations.add(animation);
        nodeAnimations.set(node, animation);
        animation.finished.then(() => {
          node.dataset.revealState = 'done';
          animation.cancel();
          animations.delete(animation);
          nodeAnimations.delete(node);
        }).catch(() => {});
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    const showFocused = (event: FocusEvent) => {
      const node = (event.target as HTMLElement).closest<HTMLElement>('[data-reveal-state]');
      if (!node) return;
      observer.unobserve(node);
      const animation = nodeAnimations.get(node);
      if (animation) { animation.cancel(); animations.delete(animation); nodeAnimations.delete(node); }
      node.dataset.revealState = 'done';
    };
    document.addEventListener('focusin', showFocused);
    nodes.forEach(node => { node.dataset.revealState = 'ready'; observer.observe(node); });
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', showFocused);
      animations.forEach(animation => animation.cancel());
      nodes.forEach(node => delete node.dataset.revealState);
    };
  }, [reduced]);
}

/** Pointer depth belongs to the card, never to the page or scrolling text. */
export function useTiltSurface<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    const node = ref.current;
    if (!node || reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0;
    let rect: DOMRect | null = null;
    let x = 0;
    let y = 0;
    const enter = () => { rect = node.getBoundingClientRect(); };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || node.contains(document.activeElement)) return;
      rect ??= node.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2));
      y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2));
      if (frame) return;
      frame = requestAnimationFrame(() => {
        node.style.setProperty('--tilt-x', `${-y * 2.6}deg`);
        node.style.setProperty('--tilt-y', `${x * 3.2}deg`);
        node.classList.add('is-tilting');
        frame = 0;
      });
    };
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0; rect = null;
      node.classList.remove('is-tilting');
      node.style.removeProperty('--tilt-x'); node.style.removeProperty('--tilt-y');
    };
    node.addEventListener('pointerenter', enter);
    node.addEventListener('pointermove', move, { passive: true });
    node.addEventListener('pointerleave', reset);
    node.addEventListener('pointercancel', reset);
    node.addEventListener('focusin', reset);
    return () => {
      reset();
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', reset);
      node.removeEventListener('pointercancel', reset);
      node.removeEventListener('focusin', reset);
    };
  }, [reduced]);
  return ref;
}

export function DepthCard({ children, id }: PropsWithChildren<{ id: string }>) {
  const ref = useTiltSurface<HTMLDivElement>();
  return <div className="format-shell"><div id={id} ref={ref} className="format depth-surface">{children}</div></div>;
}

export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: .8 });
  const reduced = useMotionPreference();
  useEffect(() => {
    const node = ref.current;
    if (!node || !visible || reduced) { if (node) node.textContent = value; return; }
    const number = Number(value.replace(/[^\d.]/g, ''));
    const prefix = value.startsWith('+') ? '+' : '';
    const suffix = value.endsWith('%') ? '%' : value.endsWith('+') ? '+' : '';
    const control = animate(0, number, { duration: 1.25, ease: [0.16, 1, 0.3, 1], onUpdate: latest => {
      node.textContent = `${prefix}${Math.round(latest)}${suffix}`;
    }, onComplete: () => { node.textContent = value; } });
    return () => { control.stop(); node.textContent = value; };
  }, [visible, reduced, value]);
  return <><span ref={ref} aria-hidden="true">{value}</span><span className="visually-hidden">{value}</span></>;
}

export function useAnimatedDetails() {
  const ref = useRef<HTMLDetailsElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    const node = ref.current;
    const summary = node?.querySelector('summary');
    const body = node?.querySelector<HTMLElement>('.track__body');
    if (!node || !summary || !body || reduced) return;
    let animation: Animation | null = null;
    let closing = false;
    const toggle = (event: Event) => {
      event.preventDefault();
      animation?.cancel();
      if (node.open && !closing) {
        closing = true;
        animation = body.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 180, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'both' });
        animation.finished.then(() => { node.open = false; closing = false; animation?.cancel(); }).catch(() => {});
      } else {
        closing = false; node.open = true;
        animation = body.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    };
    summary.addEventListener('click', toggle);
    return () => { animation?.cancel(); if (closing) node.open = false; summary.removeEventListener('click', toggle); };
  }, [reduced]);
  return ref;
}
