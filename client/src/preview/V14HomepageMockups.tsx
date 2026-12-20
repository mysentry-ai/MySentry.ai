import type { ImgHTMLAttributes, ReactElement } from "react";

export const v14MockupKeys = ["hero", "responsePanic", "responseContacts", "responseMonitoring", "panic", "fall", "crash", "health", "safetyCheck", "meetsafe", "automatedCall", "emergencyContacts", "ring"] as const;
export type V14MockupKey = typeof v14MockupKeys[number];
export type V14Defaults = Record<V14MockupKey, ImgHTMLAttributes<HTMLImageElement>>;

/** V14-native locations. Old v17 saved placement is intentionally not projected. */
export function getV14MockupElements(original: V14Defaults): Record<V14MockupKey, ReactElement<ImgHTMLAttributes<HTMLImageElement>>> {
  return {
    hero: <img {...original.hero} style={{}} />,
    responsePanic: <img {...original.responsePanic} style={{}} />,
    responseContacts: <img {...original.responseContacts} style={{}} />,
    responseMonitoring: <img {...original.responseMonitoring} style={{}} />,
    panic: <img {...original.panic} style={{}} />,
    fall: <img {...original.fall} style={{}} />,
    crash: <img {...original.crash} style={{}} />,
    health: <img {...original.health} style={{}} />,
    safetyCheck: <img {...original.safetyCheck} style={{}} />,
    meetsafe: <img {...original.meetsafe} style={{}} />,
    automatedCall: <img {...original.automatedCall} style={{}} />,
    emergencyContacts: <img {...original.emergencyContacts} style={{}} />,
    ring: <img {...original.ring} style={{}} />,
  };
}
