(() => {
  "use strict";

  const pricing = document.querySelector("#home #pricing");
  if (!pricing) return;

  const monthly = pricing.querySelector("#monthly");
  const yearly = pricing.querySelector("#yearly");
  const links = pricing.querySelectorAll("a[data-plan-signup]");
  if (!monthly || !yearly || !links.length) return;

  function updateSignupLinks(cycle) {
    links.forEach((link) => {
      const url = link.getAttribute("data-" + cycle + "-url");
      if (!url) return;
      link.setAttribute("href", url);
      link.setAttribute("data-billing-cycle", cycle);
    });
  }

  monthly.addEventListener("click", () => updateSignupLinks("monthly"));
  yearly.addEventListener("click", () => updateSignupLinks("yearly"));
  updateSignupLinks(yearly.getAttribute("aria-pressed") === "true" ? "yearly" : "monthly");
})();
