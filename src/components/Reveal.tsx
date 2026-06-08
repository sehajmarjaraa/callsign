import { createElement, type ReactNode } from "react";
import { useReveal } from "../hooks/useReveal";

/** Wraps children in a fade-and-rise-on-scroll reveal with an optional delay. */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li";
}) {
  const { ref, shown } = useReveal<HTMLElement>();
  return createElement(
    as,
    {
      ref,
      className: `reveal ${shown ? "in-view" : ""} ${className}`,
      style: { animationDelay: shown ? `${delay}ms` : undefined },
    },
    children,
  );
}
