(function () {
  "use strict";
  if (window.MySentryApprovedCapture20261230) return;
  var copy = {
    success: "Your email address has been saved. No email has been sent.",
    saveError: "We could not save your email address. Please try again later. No email has been sent.",
    unconfirmedError: "We could not confirm that your email address was saved. Please try again. No email has been sent."
  };
  var pendingForms = new WeakSet();
  function enableForms(root) {
    root.querySelectorAll("form[data-approved-capture] button[data-capture-uninitialized]").forEach(function (button) {
      button.disabled = false;
      button.removeAttribute("data-capture-uninitialized");
    });
  }
  async function handleSubmit(event) {
    var form = event.target;
    if (event.defaultPrevented || !(form instanceof HTMLFormElement) || !form.matches("form[data-approved-capture]")) return;
    event.preventDefault();
    if (pendingForms.has(form) || !form.reportValidity()) return;
    var email = form.querySelector('input[name="email"]');
    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector("[data-capture-status]");
    if (!email || !button || !status) return;
    var originalLabel = button.textContent;
    var originalDisabled = button.disabled;
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 20000);
    pendingForms.add(form);
    button.disabled = true;
    button.textContent = "Saving...";
    form.setAttribute("aria-busy", "true");
    status.textContent = "";
    status.removeAttribute("data-capture-result");
    try {
      var response = await fetch("/api/trpc/newsletter.subscribe", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ json: { email: email.value.trim(), source: (form.dataset.captureSource || "website").slice(0, 100) } }),
        signal: controller.signal
      });
      var payload = await response.json();
      if (!response.ok || payload.error) {
        var apiError = payload.error?.json ?? payload.error;
        status.textContent = apiError?.message === copy.saveError ? copy.saveError : copy.unconfirmedError;
        status.dataset.captureResult = "error";
        return;
      }
      var result = payload.result?.data?.json ?? payload.result?.data;
      if (result?.success !== true || result?.saved !== true || result?.mode !== "save-only" || result?.emailSent !== false) throw new Error("Unconfirmed capture result");
      status.textContent = copy.success;
      status.dataset.captureResult = "saved";
      email.value = "";
    } catch (_) {
      status.textContent = copy.unconfirmedError;
      status.dataset.captureResult = "error";
    } finally {
      clearTimeout(timeout);
      pendingForms.delete(form);
      button.disabled = originalDisabled;
      button.textContent = originalLabel;
      form.removeAttribute("aria-busy");
    }
  }
  function initialize() {
    enableForms(document);
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(function (records) {
        records.forEach(function (record) {
          record.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) enableForms(node);
          });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  // Delegation also handles forms added by React navigation. The old newsletter form is untouched.
  document.addEventListener("submit", handleSubmit);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
  window.MySentryApprovedCapture20261230 = { initialize: initialize, handleSubmit: handleSubmit };
})();
