import Lenis from "lenis";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion) {
  new Lenis({
    autoRaf: true,
    anchors: { offset: -76 },
  });
}

// Mobile page picker.
const pageSelect = document.querySelector<HTMLSelectElement>(".doc-mobile-select");
pageSelect?.addEventListener("change", () => {
  if (pageSelect.value) window.location.href = pageSelect.value;
});

// Close the mobile table of contents after choosing a section.
const mobileToc = document.querySelector<HTMLDetailsElement>(".doc-mobile-toc");
mobileToc?.addEventListener("click", (event) => {
  if ((event.target as Element).closest("a")) mobileToc.open = false;
});

// Highlight the table-of-contents entry for the section in view.
const tocLinks = Array.from(
  document.querySelectorAll<HTMLAnchorElement>(".doc-toc a, .doc-mobile-toc a"),
);

if (tocLinks.length) {
  const linksByHeading = new Map<Element, HTMLAnchorElement[]>();
  for (const link of tocLinks) {
    const raw = link.hash.slice(1);
    let heading = document.getElementById(raw);
    if (!heading) {
      try {
        heading = document.getElementById(decodeURIComponent(raw));
      } catch {
        heading = null;
      }
    }
    if (!heading) continue;
    const entries = linksByHeading.get(heading) ?? [];
    entries.push(link);
    linksByHeading.set(heading, entries);
  }

  const setActive = (active: HTMLAnchorElement | undefined) => {
    for (const link of tocLinks) link.classList.toggle("is-active", link === active);
  };

  const headings = Array.from(linksByHeading.keys());
  const update = () => {
    let activeLinks: HTMLAnchorElement[] = linksByHeading.get(headings[0]) ?? [];
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > 120) break;
      activeLinks = linksByHeading.get(heading) ?? activeLinks;
    }
    setActive(undefined);
    for (const link of activeLinks) link.classList.add("is-active");
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

// Copy buttons for code blocks.
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    area.remove();
    return copied;
  }
}

document.querySelectorAll<HTMLPreElement>(".markdown pre").forEach((pre) => {
  const code = pre.querySelector("code");
  if (!code) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-btn";
  button.textContent = "复制";
  button.setAttribute("aria-label", "复制代码");

  button.addEventListener("click", async () => {
    const copied = await copyText(code.innerText);
    button.textContent = copied ? "已复制" : "复制失败";
    button.classList.toggle("is-copied", copied);
    window.setTimeout(() => {
      button.textContent = "复制";
      button.classList.remove("is-copied");
    }, 1500);
  });

  pre.appendChild(button);
});
