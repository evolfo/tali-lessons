import React, { createElement, useEffect, useRef } from 'react';
import styles from '../styles/FaqAccordion.module.css';

// Ported from TourPro's FaqAccordion: native <details>, height animated with the Web Animations API.
// A closed <details> hides its content instantly, so CSS alone cannot animate it. `open` stays set for
// the whole close animation and is only removed when it finishes; `data-closing` marks the item as
// closed meanwhile so the chevron and the next click treat it that way.
// Native <details> (not a JS-toggled div) keeps every answer in the server HTML for crawlers, and
// without JavaScript it falls back to the browser's own instant toggle.
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const OPEN_MS = 320;
const CLOSE_MS = 220;

const running = new WeakMap();

function stopAnimations(details) {
  const list = running.get(details);
  if (list) list.forEach((animation) => animation.cancel());
  running.delete(details);
}

function setOpen(details, open) {
  const panel = details.querySelector('[data-faq-panel]');
  const body = panel && panel.firstElementChild;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Height on screen right now, so a click mid-animation reverses from where it is.
  const from = panel && details.open ? panel.getBoundingClientRect().height : 0;
  stopAnimations(details);

  if (!panel || !body || reduceMotion || typeof panel.animate !== 'function') {
    details.removeAttribute('data-closing');
    details.open = open;
    return;
  }

  if (open) {
    details.removeAttribute('data-closing');
    details.open = true;
    const to = panel.scrollHeight;
    const height = panel.animate(
      { height: [`${from}px`, `${to}px`] },
      { duration: OPEN_MS, easing: EASE_OUT }
    );
    // The text trails the height slightly and resolves out of a soft blur.
    const text = body.animate(
      {
        opacity: [0, 1],
        transform: ['translateY(-8px)', 'translateY(0)'],
        filter: ['blur(4px)', 'blur(0px)'],
      },
      { duration: OPEN_MS, delay: 40, easing: EASE_OUT, fill: 'backwards' }
    );
    running.set(details, [height, text]);
    height.onfinish = () => running.delete(details);
    return;
  }

  details.setAttribute('data-closing', '');
  const height = panel.animate(
    { height: [`${from}px`, '0px'] },
    { duration: CLOSE_MS, easing: EASE_IN, fill: 'forwards' }
  );
  const text = body.animate(
    { opacity: [1, 0], transform: ['translateY(0)', 'translateY(-6px)'] },
    { duration: CLOSE_MS * 0.8, easing: EASE_IN, fill: 'forwards' }
  );
  running.set(details, [height, text]);
  height.onfinish = () => {
    details.open = false;
    details.removeAttribute('data-closing');
    stopAnimations(details);
  };
}

function openOnly(root, target) {
  root
    .querySelectorAll('details[data-faq-item][open]:not([data-closing])')
    .forEach((other) => {
      if (other !== target) setOpen(other, false);
    });
  setOpen(target, true);
}

/**
 * Group of FAQ items; one stays open at a time. A link to an item's id (e.g. /faq#cost) opens it.
 * Usage: <FaqAccordion><FaqItem id="cost" question="...">answer</FaqItem></FaqAccordion>
 */
export function FaqAccordion({ children, className = '' }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const root = rootRef.current;
      if (!id || !root) return;
      const target = Array.from(root.querySelectorAll('details[data-faq-item]')).find((d) => d.id === id);
      if (!target) return;
      if (!target.open || target.hasAttribute('data-closing')) openOnly(root, target);
      window.requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  return (
    <div ref={rootRef} data-faq-root className={`${styles.root} ${className}`.trim()}>
      {children}
    </div>
  );
}

export function FaqItem({ id, question, children, headingLevel = 3, bodyClassName = '' }) {
  const onSummaryClick = (event) => {
    event.preventDefault();
    const details = event.currentTarget.parentElement;
    const root = details.closest('[data-faq-root]') || details.parentElement;
    const willOpen = !details.open || details.hasAttribute('data-closing');
    if (willOpen) openOnly(root, details);
    else setOpen(details, false);
  };

  return (
    <details id={id} data-faq-item className={styles.item}>
      <summary className={styles.summary} onClick={onSummaryClick}>
        {createElement(`h${headingLevel}`, { className: styles.question }, question)}
        <svg
          className={styles.chevron}
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div data-faq-panel className={styles.panel}>
        <div className={`${styles.body} ${bodyClassName}`.trim()}>{children}</div>
      </div>
    </details>
  );
}

export default FaqAccordion;
