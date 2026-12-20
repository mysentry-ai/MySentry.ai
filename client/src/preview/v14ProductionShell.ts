import { initializePublicNavigation } from "../components/public-shell/initializePublicNavigation";

const root = document.querySelector<HTMLElement>(".public-shell-header");
if (root) initializePublicNavigation(root);
const news = document.querySelector<HTMLFormElement>("#newsletter-form");
const email = document.querySelector<HTMLInputElement>("#email");
const button = news?.querySelector<HTMLButtonElement>("button");
const status = document.querySelector<HTMLElement>("#newsletter-status");
let pending = false;
if (news && email && button && status) {
  news.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || !news.reportValidity()) return;
    pending = true; button.disabled = true; button.textContent = "Subscribing..."; status.textContent = "";
    try {
      // Existing standalone footer mutation contract; no new database or endpoint.
      const response = await fetch("/api/trpc/newsletter.subscribe", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ json: { email: email.value.trim(), source: "footer" } }),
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
      pending = false; button.disabled = false; button.textContent = "Subscribe";
    }
  });
}
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
