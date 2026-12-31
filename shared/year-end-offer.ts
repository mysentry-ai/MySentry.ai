/** Public display copy only. Existing signup URLs and checkout remain unchanged. */
export const NEW_YEAR_HEADLINE = "Start the new year with a safety plan for your people.";
export const NEW_YEAR_MESSAGE = "Keep your family connected with health awareness, safety alerts and a plan for help.";

/** Retain the existing template API and styling hook without an expired offer. */
export function yearEndOfferHtml(): string {
  return `<div class="year-end-offer new-year-banner" role="note" aria-label="New Year safety planning" style="white-space:normal"><span class="ye-heading">${NEW_YEAR_HEADLINE}</span> <span class="ye-message">${NEW_YEAR_MESSAGE}</span></div>`;
}
