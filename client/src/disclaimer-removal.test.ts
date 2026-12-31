import { describe, expect, it } from "vitest";
import { renderApprovedPage, steps, faqs, BOUNDARIES, type ApprovedPage } from "../../shared/website-20261230/template";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { GUIDE_PAGE_HTML } from "../../shared/website-20261230/guides";
import { agingChecklistCaptureHtml } from "../../shared/website-20261230/capture";

const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";

describe("owner-authorized deletion-only disclaimer release", () => {
  it("does not append a service-information block on any approved page or guide", () => {
    expect(BOUNDARIES).toBe("");
    for (const html of [...Object.values(APPROVED_PAGE_HTML), ...Object.values(GUIDE_PAGE_HTML)]) {
      expect(html).not.toContain("Important service information");
      expect(html).not.toContain("Detection, delivery, contact, escalation, response and arrival are not guaranteed");
    }
  });
  it("omits newly empty helpers but preserves useful text and consecutive steps", () => {
    expect(steps([{title:"Empty",text:""}])).toBe("");
    expect(faqs([{question:"Empty",answer:""}])).toBe("");
    const html=steps([{title:"Empty",text:""},{title:"Keep",text:"Keep this answer."}]);
    expect(html).toContain('class="gps-step-number">1</span>');
    expect(html).toContain("Keep this answer.");
    expect(html).not.toContain("Empty");
  });
  it("omits a newly empty section and note without changing surviving headings, media or actions", () => {
    const page:ApprovedPage={path:"/test",eyebrow:"Test",headline:"Keep the headline",intro:"",heroImage:"/brand/logo.png",heroAlt:"Logo",heroNote:" ",sections:[{id:"empty",heading:"Removed caveat block",body:""},{id:"keep",heading:"Keep this heading",body:"<p>Useful answer.</p>",cta:true}]};
    const html=renderApprovedPage(page);
    expect(html).not.toContain('id="empty"');
    expect(html).not.toContain('class="gps-trial"');
    expect(html).toContain("Keep the headline");
    expect(html).toContain("Keep this heading");
    expect(html).toContain('/brand/logo.png');
    expect(html).toContain(`href="${trialSignupUrl}">Start Your 7-Day Free Trial`);
  });
  it("removes internal signup notices and keeps intentionally empty live-status nodes", () => {
    const html=agingChecklistCaptureHtml("test-capture","/guides/test","Test");
    expect(html).not.toContain("Email sending is not active. This form saves your email address only. No email will be sent when you submit.");
    expect(html).toContain('data-capture-status role="status" aria-live="polite" aria-atomic="true"></p>');
  });
  it("retains partner figures and removes only the specified illustrative scenario labels", () => {
    const html=APPROVED_PAGE_HTML['/partners'];
    for(const figure of ['$7.50','$13,800','$89,700','$12,420','$149,040','$165,600'])expect(html).toContain(figure);
    expect(html).not.toContain("Illustrative regular-price scenario");
    expect(html).not.toContain("Illustrative gross commissions before costs. Your agreement sets the rates.");
    expect(html).toContain("Illustrative customer story");
  });
});
