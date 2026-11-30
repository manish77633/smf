"use client";

import { useEffect } from "react";

export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target: HTMLElement | null = null;
    let destination = 0;
    let lastPosition = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      target = null;
    };
    const tick = () => {
      if (!target || !target.isConnected ||
          Math.abs(target.scrollTop - lastPosition) > 2) return stop();
      const remaining = destination - target.scrollTop;
      const top = Math.abs(remaining) < 5
        ? destination
        : target.scrollTop + Math.sign(remaining) * Math.max(2, Math.abs(remaining) * 0.15);
      target.scrollTo({ top, behavior: "instant" });
      lastPosition = target.scrollTop;
      if (Math.abs(destination - lastPosition) < 1) stop();
      else frame = requestAnimationFrame(tick);
    };
    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || !event.cancelable || reduced.matches ||
          event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
          !(event.target instanceof Element) ||
          event.target.closest("input, select, textarea, [contenteditable]")) return;
      const root = document.scrollingElement as HTMLElement | null;
      let scroller: HTMLElement | null = null;
      for (let element: Element | null = event.target; element && element !== root; element = element.parentElement) {
        if (element instanceof HTMLElement && element.scrollHeight > element.clientHeight &&
            /^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) {
          scroller = element;
          break;
        }
        if (element instanceof HTMLDialogElement && element.open) return;
      }
      scroller ??= root;
      if (!scroller) return;
      const max = scroller.scrollHeight - scroller.clientHeight;
      if (max <= 0) return;
      event.preventDefault();
      if (target !== scroller) {
        stop();
        target = scroller;
        destination = lastPosition = scroller.scrollTop;
      }
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1;
      destination = Math.max(0, Math.min(max, destination + event.deltaY * scale * 0.78));
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
      reduced.removeEventListener("change", stop);
    };
  }, []);
  return null;
}
