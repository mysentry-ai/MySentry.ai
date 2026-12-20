"use strict";
(() => {
  // client/src/components/public-shell/initializePublicNavigation.ts
  function initializePublicNavigation(root2) {
    const header = root2.querySelector("#siteHeader");
    const nav = root2.querySelector("#mainNav");
    const menu = root2.querySelector("#mobileMenu");
    const icon = menu.querySelector(".nav-menu-icon");
    const mobile = window.matchMedia("(max-width: 1279px)");
    const triggers = Array.from(
      nav.querySelectorAll(".dropdown-toggle")
    );
    const ring = nav.querySelector(".nav-ring");
    const cta = nav.querySelector(".header-cta");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let isOpen = false;
    const originalOverflow = document.body.style.overflow;
    let tabTimer;
    const panelFor = (trigger) => root2.querySelector(
      `#${trigger.getAttribute("aria-controls")}`
    );
    const setGroup = (trigger, open) => {
      const panel = panelFor(trigger);
      trigger.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
      panel.hidden = !open;
      trigger.parentElement?.classList.toggle("open", open);
    };
    const closeGroups = (focus = false) => {
      const expanded = triggers.find(
        (t) => t.getAttribute("aria-expanded") === "true"
      );
      triggers.forEach((t) => setGroup(t, false));
      if (focus) expanded?.focus({ preventScroll: true });
    };
    const setMenu = (open, focus = false) => {
      isOpen = Boolean(open && mobile.matches);
      if (!isOpen) closeGroups();
      header.dataset.menuOpen = String(isOpen);
      menu.setAttribute("aria-expanded", String(isOpen));
      menu.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      icon.textContent = isOpen ? "\xD7" : "\u2630";
      nav.classList.toggle("open", isOpen);
      nav.hidden = mobile.matches && !isOpen;
      nav.setAttribute("aria-hidden", String(nav.hidden));
      document.body.classList.toggle("public-menu-open", isOpen);
      document.body.style.overflow = isOpen ? "hidden" : originalOverflow;
      if (!isOpen) nav.scrollTop = 0;
      if (focus && mobile.matches) menu.focus({ preventScroll: true });
    };
    const close = (focus = false) => isOpen ? setMenu(false, focus) : closeGroups(focus);
    const sync = () => {
      const active = document.activeElement;
      const expanded = active?.closest(".dropdown-panel");
      const activeTrigger = triggers.find((t) => panelFor(t) === expanded);
      if (mobile.matches) nav.insertBefore(ring, triggers[0].parentElement);
      else nav.insertBefore(ring, cta);
      setMenu(false);
      if (mobile.matches && active && nav.contains(active))
        menu.focus({ preventScroll: true });
      else if (!mobile.matches && active === menu)
        header.querySelector(".brand")?.focus({ preventScroll: true });
      else activeTrigger?.focus({ preventScroll: true });
    };
    menu.addEventListener("click", () => setMenu(!isOpen, isOpen), options);
    triggers.forEach((trigger) => {
      trigger.addEventListener(
        "click",
        () => {
          if (mobile.matches && !isOpen) return;
          const open = trigger.getAttribute("aria-expanded") !== "true";
          closeGroups();
          setGroup(trigger, open);
        },
        options
      );
      trigger.addEventListener(
        "keydown",
        (event) => {
          if (!["ArrowDown", "ArrowUp"].includes(event.key) || mobile.matches && !isOpen)
            return;
          event.preventDefault();
          closeGroups();
          setGroup(trigger, true);
          const links = panelFor(trigger).querySelectorAll("a[href]");
          (event.key === "ArrowUp" ? links[links.length - 1] : links[0])?.focus();
        },
        options
      );
    });
    header.addEventListener(
      "click",
      (event) => {
        if (event.target.closest("a[href]")) close(isOpen);
      },
      options
    );
    document.addEventListener(
      "click",
      (event) => {
        if (!header.contains(event.target)) close(true);
      },
      options
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && (isOpen || triggers.some((t) => t.getAttribute("aria-expanded") === "true"))) {
          event.preventDefault();
          close(true);
        }
        if (event.key === "Tab")
          tabTimer = setTimeout(() => {
            if (!header.contains(document.activeElement)) close();
          }, 0);
      },
      options
    );
    mobile.addEventListener("change", sync);
    window.addEventListener(
      "resize",
      () => {
        if (!mobile.matches) sync();
      },
      options
    );
    sync();
    return () => {
      controller.abort();
      mobile.removeEventListener("change", sync);
      clearTimeout(tabTimer);
      document.body.classList.remove("public-menu-open");
      document.body.style.overflow = originalOverflow;
    };
  }

  // client/src/preview/v14ProductionShell.ts
  var root = document.querySelector(".public-shell-header");
  if (root) initializePublicNavigation(root);
  var news = document.querySelector("#newsletter-form");
  var email = document.querySelector("#email");
  var button = news?.querySelector("button");
  var status = document.querySelector("#newsletter-status");
  var pending = false;
  if (news && email && button && status) {
    news.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (pending || !news.reportValidity()) return;
      pending = true;
      button.disabled = true;
      button.textContent = "Subscribing...";
      status.textContent = "";
      try {
        const response = await fetch("/api/trpc/newsletter.subscribe", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ json: { email: email.value.trim(), source: "footer" } })
        });
        const payload = await response.json();
        const error = payload.error?.json || payload.error;
        const result = payload.result?.data?.json || payload.result?.data;
        if (!response.ok || error || !result?.success) throw new Error(error?.message || "Failed to subscribe. Please try again.");
        status.textContent = result.alreadySubscribed ? "You're already subscribed to our newsletter!" : result.reactivated ? "Welcome back! Your subscription has been reactivated." : "Thank you for subscribing to our newsletter!";
        email.value = "";
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : "Failed to subscribe. Please try again.";
      } finally {
        pending = false;
        button.disabled = false;
        button.textContent = "Subscribe";
      }
    });
  }
  var year = document.querySelector("#year");
  if (year) year.textContent = String((/* @__PURE__ */ new Date()).getFullYear());
})();
