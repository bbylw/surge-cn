import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "../styles/landing.css";

// Smooth scrolling. Lenis handles in-page anchors itself (offset matches the
// fixed top bar) and falls back to instant scrolling when the user asks for
// reduced motion.
new Lenis({
  autoRaf: true,
  anchors: { offset: -80 },
});

// Intersection observer for reveal animations.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
);

document.querySelectorAll(".reveal, .stagger").forEach((el) => {
  observer.observe(el);
});

// Spotlight card effect.
document.querySelectorAll<HTMLElement>(".spotlight-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  });
});
