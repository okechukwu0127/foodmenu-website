import { useEffect, useState } from "react";
import { safeGet, safeSet } from "../lib/hooks.js";

// Works with the Consent Mode defaults in index.html, which deny everything until the visitor accepts.
const KEY = "liberq-consent";
const OPEN_EVENT = "liberq:cookie-settings";

export const openCookieSettings = () =>
  window.dispatchEvent(new Event(OPEN_EVENT));

// Remove Google Analytics / Ads cookies set before consent was withdrawn.
function clearGoogleCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => /^(_ga|_gid|_gat|_gcl)/.test(n))
    .forEach((n) =>
      domains.forEach((d) => {
        document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      }),
    );
}

function applyConsent(choice) {
  const v = choice === "granted" ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    ad_storage: v,
    ad_user_data: v,
    ad_personalization: v,
    analytics_storage: v,
  });
  window.dataLayer?.push({ event: "consent_update", consent: v });
  if (v === "denied") clearGoogleCookies();
}

export default function CookieBanner() {
  const [open, setOpen] = useState(() => !safeGet(KEY));

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, on);
    return () => window.removeEventListener(OPEN_EVENT, on);
  }, []);

  const choose = (choice) => {
    safeSet(KEY, choice);
    applyConsent(choice);
    setOpen(false);
  };

  if (!open) return null;
  return (
    <div
      className="cookie"
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
    >
      <p>
        We use cookies to make your experience on this website better. See our{" "}
        <a href="/privacy-policy">Privacy Policy</a>.
      </p>
      <div className="cookie-btns">
        <button
          type="button"
          className="btn btn-line sm"
          onClick={() => choose("denied")}
        >
          Reject
        </button>
        <button
          type="button"
          className="btn btn-main sm"
          onClick={() => choose("granted")}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
