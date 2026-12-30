(function () {
  "use strict";

  const content = document.querySelector(".post-content");
  if (!content) return;

  const toc = document.querySelector(".post-toc");
  const headings = Array.from(content.querySelectorAll("h2, h3, h4")).filter(
    (heading) => heading.textContent.trim() && !heading.closest("blockquote, pre")
  );

  // Build from rendered headings, so posts never need to maintain a separate TOC.
  if (toc && headings.length >= 3) {
    const list = toc.querySelector(".toc-list");
    const ancestors = [];
    const links = [];
    headings.forEach((heading) => {
      if (!heading.id) {
        const base = heading.textContent.toLowerCase().trim()
          .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
        let id = base;
        let suffix = 2;
        while (document.getElementById(id)) id = base + "-" + suffix++;
        heading.id = id;
      }
      const level = Number(heading.tagName.slice(1));
      while (ancestors.length && ancestors[ancestors.length - 1].level >= level) {
        ancestors.pop();
      }
      const parent = ancestors[ancestors.length - 1];
      let destination = list;
      if (parent) {
        if (!parent.children) {
          parent.children = document.createElement("ol");
          parent.item.append(parent.children);
        }
        destination = parent.children;
      }
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#" + encodeURIComponent(heading.id);
      link.textContent = heading.textContent.trim();
      links.push(link);
      item.append(link);
      destination.append(item);
      ancestors.push({ level, item, children: null });
    });
    toc.hidden = false;
    toc.closest(".post").classList.add("has-toc");

    // The last heading above the reading line is the current section.
    // Recalculate on scroll rather than relying on intersection order, which
    // can skip short sections during fast scrolling or anchor navigation.
    let activeIndex = -2;
    let scheduled = false;
    const updateCurrentSection = () => {
      scheduled = false;
      const readingLine = parseFloat(getComputedStyle(document.documentElement).fontSize) * 3;
      let current = -1;
      headings.forEach((heading, index) => {
        if (heading.getBoundingClientRect().top <= readingLine) current = index;
      });
      // The final heading may not be able to reach the reading line.
      if (window.scrollY > 0 &&
          document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2) {
        current = headings.length - 1;
      }
      if (current === activeIndex) return;
      links.forEach((link, index) => {
        link.classList.toggle("is-past", index < current);
        if (index === current) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      activeIndex = current;
      // Keep the current entry visible within long desktop sidebars without
      // scrolling the article or interrupting someone browsing the links.
      if (current >= 0 && getComputedStyle(toc).position === "sticky" &&
          !toc.matches(":hover, :focus-within")) {
        const bounds = toc.getBoundingClientRect();
        const entry = links[current].getBoundingClientRect();
        if (entry.bottom > bounds.bottom - 8) {
          toc.scrollTop += entry.bottom - bounds.bottom + 8;
        } else if (entry.top < bounds.top + 8) {
          toc.scrollTop += entry.top - bounds.top - 8;
        }
      }
    };
    const scheduleUpdate = () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(updateCurrentSection);
      }
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    window.addEventListener("pageshow", scheduleUpdate);
    content.addEventListener("load", scheduleUpdate, true);
    if (document.fonts) document.fonts.ready.then(scheduleUpdate);
    scheduleUpdate();
  }

  async function copyCode(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Permissions or browser settings may prevent the modern API.
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    const active = document.activeElement;
    document.body.append(textarea);
    textarea.select();
    let success = false;
    try {
      success = document.execCommand("copy");
    } catch (error) {
      // Leave the code selectable if the browser denies clipboard access.
    } finally {
      textarea.remove();
      if (active) active.focus({ preventScroll: true });
    }
    return success;
  }

  content.querySelectorAll("pre").forEach((pre, index) => {
    const code = pre.querySelector("code");
    if (!code || pre.closest(".code-block")) return;

    const block = document.createElement("div");
    block.className = "code-block";
    const toolbar = document.createElement("div");
    toolbar.className = "code-toolbar";
    const status = document.createElement("span");
    status.className = "copy-status";
    status.setAttribute("role", "status");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code block " + (index + 1));
    toolbar.append(status, button);
    pre.before(block);
    block.append(toolbar, pre);

    let reset;
    button.addEventListener("click", async () => {
      const success = await copyCode(code.textContent);
      clearTimeout(reset);
      button.textContent = success ? "Copied!" : "Copy";
      status.textContent = success ? "Code copied." : "Could not copy. Select the code manually.";
      reset = setTimeout(() => {
        button.textContent = "Copy";
        status.textContent = "";
      }, 3000);
    });
  });
})();
