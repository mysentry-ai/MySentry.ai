// Public service navigation. Keep the static homepage menu in this exact order.
export const PUBLIC_FEATURES = [
  { id: "critical-health", title: "Critical Health Readings & Alerts", href: "/features/health-monitoring", description: "Review supported readings and configured alerts from compatible wearables." },
  { id: "family-gps", title: "Family GPS", href: "/features/family-gps", description: "See available family locations and detected place crossings on the Family Plan. Only the Family Admin manages zones; assigned children share automatically, subject to phone permissions and connectivity. Location is not proof of safety." },
  { id: "panic", title: "Panic Alarm by voice, watch tap or phone", href: "/features/panic-button-app", description: "Ask for help through a configured voice command, supported watch tap or phone control." },
  { id: "fall", title: "Fall Detection", href: "/features/fall-detection-app", description: "Supported devices may identify a fall-like event and begin a Safety Check." },
  { id: "crash", title: "Crash Detection", href: "/features/crash-detection", description: "Supported phone or wearable signals may begin a crash-alert workflow." },
  { id: "monitoring", title: "24/7 Professional Monitoring & Emergency Response", href: "/features/24-7-professional-monitoring", description: "Included in all paid plans. A professional reviews supported alert details and helps coordinate emergency assistance when appropriate." },
  { id: "video", title: "Alert Video Context", href: "/features/live-video-response", description: "Permitted phone video and compatible Ring context may support review during an alert. Sharing depends on supported devices, subscriptions, permissions and connectivity, not continuous surveillance." },
  { id: "wellness", title: "Wellness Signals", href: "/features/health-monitoring", description: "View available heart rate, HRV, blood oxygen and activity from compatible wearables." },
  { id: "safety-checks", title: "Safety Checks", href: "/features/safety-check-in-app", description: "Schedule a supported check-in before an activity. An unanswered check may continue the configured follow-up workflow, subject to device, permission, connection and service requirements." },
] as const;
