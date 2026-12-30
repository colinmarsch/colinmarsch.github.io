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
      item.append(link);
      destination.append(item);
      ancestors.push({ level, item, children: null });
    });
    toc.hidden = false;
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
