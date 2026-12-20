import type { ImgHTMLAttributes, ReactElement } from "react";

/** The original document supplies artwork, responsive sources and sizing.
 * The visual editor can save per-mockup overrides on these distinct native tags.
 * No page content, stylesheets, animations or application providers are replaced.
 */
export type HomepageMockupKey =
  | "hero"
  | "panic"
  | "crash"
  | "meetsafe"
  | "automatedCall"
  | "emergencyContacts"
  | "health"
  | "ring";

export type HomepageMockupDefaults = Record<HomepageMockupKey, ImgHTMLAttributes<HTMLImageElement>>;

export function getHomepageMockupElements(original: HomepageMockupDefaults): Record<HomepageMockupKey, ReactElement<ImgHTMLAttributes<HTMLImageElement>>> {
  return {
    hero: <img {...original.hero} style={{}} />,
    panic: <img {...original.panic} style={{height: '380px', marginLeft: '-267px', marginTop: '-120px', width: '458px'}} />,
    crash: <img {...original.crash} style={{height: '389px', marginLeft: '-267px', marginTop: '-120px', width: '458px'}} />,
    meetsafe: <img {...original.meetsafe} style={{height: '380px', marginLeft: '-267px', marginTop: '-120px', width: '458px'}} />,
    automatedCall: <img {...original.automatedCall} style={{height: '380px', marginLeft: '-267px', marginTop: '-120px', width: '458px'}} />,
    emergencyContacts: <img {...original.emergencyContacts} style={{}} />,
    health: <img {...original.health} style={{}} />,
    ring: <img {...original.ring} style={{}} />,
  };
}
