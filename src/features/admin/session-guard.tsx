"use client";

import { useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { keepAlive } from "@/features/admin/actions";
import { Dialog } from "@/features/admin/dialog";
import { countdown, lao } from "@/features/admin/lao";
import { securityPolicy } from "@/lib/admin/policy";

const IDLE = securityPolicy.idleMinutes * 60_000;
const WARNING = securityPolicy.idleWarningSeconds * 1000;
const PING_EVERY = 60_000;
/** Shared by every open tab, so work in one tab keeps the others logged in. */
const ACTIVITY_KEY = "admin-activity";

/** Warns before the idle logout and tells the server about activity. */
export function SessionGuard({ onLeave }: { onLeave: (reason: "idle" | "user") => void }) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const warning = useRef(false);
  const stay = useRef(() => {});
  const leave = useRef(onLeave);

  useEffect(() => {
    leave.current = onLeave;
  }, [onLeave]);

  useEffect(() => {
    let lastPing = Date.now();
    let left = false;
    const readActivity = () => Number(localStorage.getItem(ACTIVITY_KEY)) || 0;
    const markActive = () => localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
    const go = () => {
      if (left) return;
      left = true;
      leave.current("idle");
    };
    const ping = async () => {
      lastPing = Date.now();
      // Without a connection there is no answer. The next ping tries again.
      if ((await keepAlive().catch(() => null)) === false) go();
    };
    const onActivity = () => {
      // While the warning is open, only its button counts.
      if (!warning.current && Date.now() - readActivity() > 1000) markActive();
    };
    const tick = () => {
      const activity = readActivity();
      const idle = Date.now() - activity;
      if (idle >= IDLE) return go();
      warning.current = idle >= IDLE - WARNING;
      setSecondsLeft(warning.current ? Math.ceil((IDLE - idle) / 1000) : null);
      if (activity > lastPing && Date.now() - lastPing >= PING_EVERY) void ping();
    };

    markActive();
    stay.current = () => {
      markActive();
      warning.current = false;
      setSecondsLeft(null);
      void ping();
    };
    const timer = setInterval(tick, 1000);
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    for (const name of events) window.addEventListener(name, onActivity, { passive: true });
    return () => {
      clearInterval(timer);
      for (const name of events) window.removeEventListener(name, onActivity);
    };
  }, []);

  if (secondsLeft === null) return null;
  return (
    <Dialog lang="lo" title={lao.idle.title} onClose={() => stay.current()}>
      <p className="mt-3 text-soft">{lao.idle.body}</p>
      <p role="timer" className="mt-2 font-display text-4xl font-semibold tabular-nums">{countdown(secondsLeft)}</p>
      <div className="mt-6 grid gap-2">
        <button type="button" onClick={() => stay.current()} className={buttonStyles("primary")}>{lao.idle.stay}</button>
        <button type="button" onClick={() => onLeave("user")} className={buttonStyles("secondary")}>{lao.logout}</button>
      </div>
    </Dialog>
  );
}
