import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "../styles/landing.css";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Smooth scrolling. Lenis handles in-page anchors itself (offset matches the
// fixed top bar). When the user asks for reduced motion, native scrolling and
// CSS `scroll-padding-top` take over.
if (!reduceMotion) {
  new Lenis({
    autoRaf: true,
    anchors: { offset: -80 },
  });
}

// Intersection observer for reveal animations.
const revealTargets = document.querySelectorAll(".reveal, .stagger");

if ("IntersectionObserver" in window) {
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

  revealTargets.forEach((el) => observer.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// Mobile navigation.
const menuToggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
const mobileMenu = document.getElementById("mobile-menu");

if (menuToggle && mobileMenu) {
  const setOpen = (open: boolean) => {
    mobileMenu.classList.toggle("hidden", !open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
  };

  menuToggle.addEventListener("click", () => setOpen(mobileMenu.classList.contains("hidden")));
  mobileMenu.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

// Spotlight card effect.
document.querySelectorAll<HTMLElement>(".spotlight-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  });
});
