"use client";

import { useEffect, useImperativeHandle, useRef, type Ref, type TextareaHTMLAttributes } from "react";

/** A textarea as tall as what is written in it. */
export default function GrowTextarea({
  ref,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> }) {
  const inner = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => inner.current!);

  const fit = () => {
    const el = inner.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  useEffect(fit, [props.value]);
  // Lines re-wrap when the column changes width or appears after being hidden.
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    let width = 0;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fit();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <textarea rows={1} {...props} ref={inner} />;
}
