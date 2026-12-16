"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
function ensurePlugin() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  blur?: boolean;
  once?: boolean;
  as?: "div" | "section" | "li" | "article" | "header";
};

export function Reveal({
  children,
  className,
  delay = 0,
  y = 46,
  blur = true,
  once = true,
  as = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    ensurePlugin();
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(node, { opacity: 1, y: 0, filter: "none" });
      return;
    }

    const animation = gsap.fromTo(
      node,
      { opacity: 0, y, filter: blur ? "blur(14px)" : "none" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1.15,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: node,
          start: "top 88%",
          toggleActions: once ? "play none none none" : "play reverse play reverse",
        },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [blur, delay, once, y]);

  const Tag = as as "div";
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={className} style={{ opacity: 0 }}>
      {children}
    </Tag>
  );
}

type ParallaxProps = {
  children: React.ReactNode;
  className?: string;
  speed?: number;
};

type LineRevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

// Masked slide-up: the content rises out of an overflow-hidden line box,
// the way editorial headlines are revealed on premium sites.
export function LineReveal({ children, className, delay = 0 }: LineRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    ensurePlugin();
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(node, { yPercent: 0 });
      return;
    }

    const animation = gsap.fromTo(
      node,
      { yPercent: 112 },
      {
        yPercent: 0,
        duration: 1.1,
        delay,
        ease: "power4.out",
        scrollTrigger: {
          trigger: node.parentElement ?? node,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [delay]);

  return (
    <span className={`block overflow-hidden pb-[0.16em] -mb-[0.16em] ${className ?? ""}`}>
      <span ref={ref} className="block will-change-transform">
        {children}
      </span>
    </span>
  );
}

export function Parallax({ children, className, speed = 0.18 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensurePlugin();
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = gsap.fromTo(
      node,
      { yPercent: speed * 100 },
      {
        yPercent: -speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: node,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.1,
        },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
