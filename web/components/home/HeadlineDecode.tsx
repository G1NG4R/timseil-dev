// 'use client' because decoding is a clock: it reads an attribute the boot
// script moves, measures where the browser wrapped the headline, and draws a
// frame per animation frame. Nothing in CSS can put a different letter in place.
"use client";

import { useEffect, useRef } from "react";

import { decodeFrame, decodeLines } from "@/lib/decode";
import { parseMs } from "@/lib/scramble";

/** The index of the first character of every line, as the browser wrapped it. */
function lineStarts(text: Text): number[] {
  const starts = [0];
  const range = document.createRange();
  let top: number | null = null;
  for (const word of text.data.matchAll(/\S+/g)) {
    range.setStart(text, word.index);
    range.setEnd(text, word.index + 1);
    const at = range.getBoundingClientRect().top;
    if (top !== null && at > top + 1) starts.push(word.index);
    top = at;
  }
  return starts;
}

/**
 * The glyphs, drawn over the headline and never in it. The real sentence stays
 * in the document, holds the space and is what a screen reader reads.
 *
 * WRITTEN TO THE DOM AND NOT TO STATE: the first frame has to land in the same
 * frame that unhides the headline, and a scheduled render would show the
 * finished sentence for one frame first.
 */
export function HeadlineDecode() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = ref.current;
    const text = overlay?.previousSibling;
    if (!overlay || !(text instanceof Text)) return;

    const html = document.documentElement;
    const started = () => html.dataset.boot?.split(" ").includes("headline") ?? false;
    // Hydrated late: the sentence is already readable, and scrambling it now
    // would take it away again.
    if (html.dataset.boot === undefined || started()) return;

    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      overlay.replaceChildren();
    };

    const play = () => {
      const style = getComputedStyle(html);
      const duration = parseMs(style.getPropertyValue("--d-decode"));
      const step = parseMs(style.getPropertyValue("--d-decode-step"));
      if (!duration || !step) {
        stop();
        return;
      }

      const starts = lineStarts(text);
      const start = performance.now();
      const draw = (now: number) => {
        const elapsed = Math.max(0, now - start);
        if (elapsed >= duration) {
          stop();
          return;
        }
        overlay.replaceChildren(
          ...decodeLines(text.data, starts, decodeFrame(text.data, elapsed, duration, step)).map((line) => {
            const row = document.createElement("span");
            row.className = "hero-decode-line";
            const tail = document.createElement("span");
            tail.className = "hero-decode-tail";
            tail.textContent = line.tail;
            row.append(line.settled, tail);
            return row;
          }),
        );
        frame = requestAnimationFrame(draw);
      };
      draw(start);
    };

    let playing = false;
    const observer = new MutationObserver(() => {
      if (html.dataset.boot === undefined) stop();
      else if (!playing && started()) {
        playing = true;
        play();
      }
    });
    observer.observe(html, { attributes: true, attributeFilter: ["data-boot"] });
    return stop;
  }, []);

  return <span ref={ref} className="hero-decode" aria-hidden="true" />;
}
