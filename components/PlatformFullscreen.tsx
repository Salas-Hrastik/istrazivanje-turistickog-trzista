"use client";
import { useEffect, useState } from "react";

let fullscreenAttempted = false;
let wasPlatformFullscreen = false;
const fullscreenSessionKey = "platform-fullscreen-opt-out";
function rememberFullscreenExit() {
  fullscreenAttempted = true;
  try { sessionStorage.setItem(fullscreenSessionKey, "1"); } catch {}
}
function allowAutomaticFullscreen(event: MouseEvent) {
  if (fullscreenAttempted || document.fullscreenElement || !document.fullscreenEnabled ||
      !document.documentElement.requestFullscreen || !event.isTrusted ||
      event.button !== 0 || event.defaultPrevented || event.ctrlKey || event.metaKey ||
      event.altKey || event.shiftKey) return false;
  const target = event.target;
  if (!(target instanceof Element) || target.closest('button,input,textarea,select,label,[role="dialog"],dialog,.modal,.modal-pozadina,.modal-backdrop,audio,video,iframe,[contenteditable],[role="button"]')) return false;
  const link = target.closest<HTMLAnchorElement>("a[href]");
  if (link && (link.hasAttribute("download") || (link.target && link.target !== "_self") ||
      new URL(link.href, location.href).origin !== location.origin ||
      /autorska-prava|manifest-razvoja|odjava|login|aktivacija/.test(link.href))) return false;
  return !!link || !!target.closest("main,header");
}
function readFullscreenPreference() {
  try { if (sessionStorage.getItem(fullscreenSessionKey) === "1") fullscreenAttempted = true; } catch {}
}
function observeFullscreen(setActive: (active: boolean) => void) {
  readFullscreenPreference();
  const onChange = () => {
    const current = document.fullscreenElement === document.documentElement;
    if (wasPlatformFullscreen && !current) rememberFullscreenExit();
    wasPlatformFullscreen = current;
    setActive(current);
  };
  const autoEnter = (event: MouseEvent) => {
    if (!allowAutomaticFullscreen(event)) return;
    fullscreenAttempted = true;
    void document.documentElement.requestFullscreen().catch(() => {});
  };
  document.addEventListener("fullscreenchange", onChange);
  document.addEventListener("click", autoEnter, true);
  onChange();
  return () => {
    document.removeEventListener("fullscreenchange", onChange);
    document.removeEventListener("click", autoEnter, true);
  };
}
async function togglePlatformFullscreen() {
  fullscreenAttempted = true;
  if (document.fullscreenElement === document.documentElement) {
    rememberFullscreenExit();
    await document.exitFullscreen();
  } else if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
    await document.documentElement.requestFullscreen();
  }
}

export default function PlatformFullscreen() {
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => observeFullscreen(setActive), []);
  return (
    <div style={{display: "inline-flex", alignItems: "center", gap: ".4rem", flexShrink: 0}}>
      <button type="button" aria-pressed={active}
        title={active ? "Vrati uobičajeni prikaz (Esc)" : "Prikaži cijelu platformu preko cijelog zaslona"}
        onClick={() => {
          setMessage("");
          if (!document.documentElement.requestFullscreen) {
            setMessage("Preglednik ne podržava cijeli zaslon.");
            return;
          }
          void togglePlatformFullscreen().catch(() => setMessage("Preglednik nije dopustio cijeli zaslon."));
        }}
        style={{display: "inline-flex", alignItems: "center", gap: ".5rem", padding: ".55rem .8rem", minHeight: 40, border: "1px solid currentColor", borderRadius: 9, background: "#28675e", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap"}}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d={active ? "M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6" : "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"} />
        </svg>
        {active ? "Vrati prikaz" : "Cijeli zaslon"}
      </button>
      {message && <span role="status" style={{fontSize: ".8rem", maxWidth: "12rem", background: "#fff", color: "#18343d", borderRadius: 6, padding: 6}}>{message}</span>}
    </div>
  );
}
