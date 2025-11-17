import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Props:
 *  text: string
 *  className: string
 *  delay: number (stagger delay in ms)
 *  duration: number
 *  splitType: "chars" | "words"
 */
export default function SplitText({
  text = "",
  className = "",
  delay = 40,
  duration = 0.55,
  splitType = "chars",
}) {
  const ref = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;
    const content = text.toString();

    // Clear previous if any (Strict Mode safe)
    if (animRef.current) {
      animRef.current.kill();
      animRef.current = null;
    }

    // Split into chars or words
    const parts =
      splitType === "words"
        ? content.split(" ")
        : content.split("");

    element.innerHTML = "";

    parts.forEach((p, i) => {
      const span = document.createElement("span");
      span.textContent = p;

      span.style.display = "inline-block";
      span.style.opacity = 0;
      span.style.transform = "translateY(12px)";

      if (splitType === "words") {
        span.style.marginRight = "6px";
      }

      element.appendChild(span);
    });

    const spans = element.querySelectorAll("span");

    // GSAP animation
    animRef.current = gsap.to(spans, {
      opacity: 1,
      y: 0,
      duration: duration,
      ease: "power3.out",
      stagger: delay / 1000,
    });

    return () => {
      if (animRef.current) {
        animRef.current.kill();
      }
    };
  }, [text, delay, duration, splitType]);

  return <div ref={ref} className={className}></div>;
}
