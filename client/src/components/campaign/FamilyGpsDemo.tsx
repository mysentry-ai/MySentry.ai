import { useId, useState } from "react";
import { Home, MapPin, Navigation, School, Briefcase, Bell, CirclePause } from "lucide-react";
import "./gps-demo.css";

/** A website explanation with example state, never a screenshot or a live family map. */
export default function FamilyGpsDemo() {
  const id = useId();
  const [place, setPlace] = useState("Home");
  const [enabled, setEnabled] = useState(true);
  const [event, setEvent] = useState<"initial" | "arrival" | "departure" | "off">("initial");
  const [inside, setInside] = useState(false);
  const places = [{ name: "Home", icon: Home }, { name: "School", icon: School }, { name: "Work", icon: Briefcase }];
  const tryEvent = (next: "arrival" | "departure") => { setInside(next === "arrival"); setEvent(enabled ? next : "off"); };
  const changePlace = (name: string) => { setPlace(name); setEvent("initial"); setInside(false); };
  const title = event === "arrival" ? `Arrival at ${place}` : event === "departure" ? `Departure from ${place}` : event === "off" ? "Zone off. No new alert." : "Set the place. Choose the people.";
  const text = event === "arrival" || event === "departure" ? "Example of a recognized crossing after activation. An app notification follows a successful check and delivery." : event === "off" ? "Moving across a disabled zone does not create a new crossing alert." : "This example starts with no crossing alert. The first reported position is not an arrival event.";
  return <div className="family-gps-demo" data-gps-demo aria-label="Interactive explanation of Family GPS">
    <div className="gps-demo-top"><span className="gps-demo-label">Family GPS explained</span><span className="gps-demo-example">Illustrative, not an app screen</span></div>
    <div className="gps-demo-places" aria-label="Choose an example zone">{places.map(({ name, icon: Icon }) => <button key={name} type="button" aria-pressed={place === name} onClick={() => changePlace(name)}><Icon size={16} aria-hidden="true" />{name}</button>)}</div>
    <div className={`gps-demo-stage${inside ? " is-inside" : ""}${enabled ? "" : " is-off"}`} aria-hidden="true">
      <div className="gps-demo-boundary"><div className="gps-demo-place-icon"><MapPin size={28} /><strong>{place}</strong><span>Example zone</span></div></div>
      <div className="gps-demo-member"><Navigation size={20} /><span>Assigned member</span></div>
      <span className="gps-demo-status">{enabled ? "Active zone · Arrival & Departure" : "Zone off"}</span>
    </div>
    <div className="gps-demo-report"><MapPin size={16} aria-hidden="true" /><span>Example last report: {inside ? `inside ${place}` : `outside ${place}`}<small>Example update time: 4:10 pm</small></span></div>
    <div className="gps-demo-notification" role="status" aria-live="polite" aria-atomic="true"><span className="gps-demo-notification-icon">{event === "off" ? <CirclePause size={22} aria-hidden="true" /> : <Bell size={22} aria-hidden="true" />}</span><div><strong>{title}</strong><p id={`${id}-explanation`}>{text}</p></div></div>
    <div className="gps-demo-controls" aria-describedby={`${id}-explanation`}><button type="button" disabled={inside} onClick={() => tryEvent("arrival")}>Try arrival <span aria-hidden="true">↘</span></button><button type="button" disabled={!inside} onClick={() => tryEvent("departure")}>Try departure <span aria-hidden="true">↗</span></button><button type="button" className="gps-demo-toggle" aria-pressed={!enabled} onClick={() => { setEnabled(!enabled); setEvent(enabled ? "off" : "initial"); }}>{enabled ? "Turn zone off" : "Turn zone on"}</button></div>
    <p className="gps-demo-boundary-note">Family Plan. The Admin assigns members and manages zones. Location and notifications depend on permissions and connection. Zone events do not start emergency monitoring.</p>
  </div>;
}
