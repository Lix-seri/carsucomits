"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const START = "carsu:navigation-start";

/** For code that navigates with router.push: show the bar as if a link had been clicked. */
export function startNavigationProgress() {
  window.dispatchEvent(new Event(START));
}

/** Is this click a same-tab navigation to another page of this site? */
function isPageNavigation(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return false;
  const to = new URL(a.href, location.href);
  if (to.origin !== location.origin) return false;
  // Same page (or only the #hash changes): nothing will load.
  return to.pathname + to.search !== location.pathname + location.search;
}

function Bar() {
  const route = `${usePathname()}?${useSearchParams().toString()}`;
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const loading = useRef(false);
  const timers = useRef<{ trickle?: number; safety?: number; hide?: number }>({});
  const lastRoute = useRef(route);

  // Stable across renders: they only touch refs and state setters.
  const [{ stopTimers, finish }] = useState(() => {
    const stopTimers = () => {
      clearInterval(timers.current.trickle);
      clearTimeout(timers.current.safety);
      clearTimeout(timers.current.hide);
    };
    const finish = () => {
      if (!loading.current) return;
      loading.current = false;
      stopTimers();
      setProgress(1);
      timers.current.hide = window.setTimeout(() => {
        setVisible(false);
        timers.current.hide = window.setTimeout(() => setProgress(0), 250);
      }, 200);
    };
    return { stopTimers, finish };
  });

  useEffect(() => {
    function start() {
      if (loading.current) return;
      loading.current = true;
      stopTimers();
      setVisible(true);
      setProgress(0.1);
      // Creeps towards 90% and waits there for the page; never claims to be done early.
      timers.current.trickle = window.setInterval(() => setProgress((p) => p + (0.9 - p) * 0.1), 250);
      // A navigation that never lands (e.g. a server error) mustn't leave the bar up forever.
      timers.current.safety = window.setTimeout(finish, 20_000);
    }
    const onClick = (e: MouseEvent) => isPageNavigation(e) && start();
    // Capture phase: next/link calls preventDefault() to navigate client-side, so by the
    // bubble phase every Link click looks cancelled.
    document.addEventListener("click", onClick, true);
    window.addEventListener(START, start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(START, start);
      stopTimers();
    };
  }, [stopTimers, finish]);

  // The new page is on screen once the route changes.
  useEffect(() => {
    if (route !== lastRoute.current) {
      lastRoute.current = route;
      finish();
    }
  }, [route, finish]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 origin-left rounded-r-full bg-brand-500 transition duration-300 ease-out"
      style={{ transform: `scaleX(${progress})`, opacity: visible ? 1 : 0 }}
    />
  );
}

/** Mounted once in the root layout: a thin bar at the top while the next page loads. */
export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
