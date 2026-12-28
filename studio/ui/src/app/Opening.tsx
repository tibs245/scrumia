import { animate, motion, useReducedMotionConfig } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { live } from "~/lib/window";

/** Long enough to be seen as one movement rather than a flash, in seconds. */
const LEAST = 1.1;
const FILL = 0.26;
const GROW = 0.62;

const ground = css({
  position: "fixed",
  inset: "0",
  zIndex: 0,
  display: "grid",
  placeContent: "center",
  justifyItems: "center",
  gap: "6",
  px: "4",
  background: "radial-gradient(60vmin 60vmin at 50% 42%, var(--halo-far), transparent), var(--ground)",
});
// The mark is frozen on the night values of its tokens (design/components/mark/spec.md): this scheme is what freezes it.
const mark = css({ colorScheme: "dark", width: "128px", height: "128px", overflow: "visible" });
const words = css({ fontFamily: "display", fontWeight: "display", fontSize: "2xl", letterSpacing: "display", lineHeight: "tight" });
const letters = css({ display: "inline-flex", overflow: "hidden", pb: "1" });
const soft = css({ color: "text-soft", fontWeight: "medium", ml: "2" });
const reading = css({ color: "text-soft", fontSize: "sm", minHeight: "6" });
const inFront = css({ position: "relative", zIndex: 1, minHeight: "100dvh", bg: "ground" });
const tint = css({ colorScheme: "dark", position: "fixed", inset: "0", zIndex: 9, bg: "border-strong", pointerEvents: "none" });

const landing = (delay: number) => ({ type: "spring", stiffness: 420, damping: 24, delay }) as const;
const breath = (delay: number) => ({ duration: 1.4, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY, delay }) as const;

/** Two slots land, the third stays open: it looks for the project, and is filled by it. */
function Mark({ filled, still }: { filled: boolean; still: boolean }) {
  const waits = !filled && !still;
  const slot = (x: number, fill: string, delay: number) => (
    <motion.g initial={still ? false : { y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={landing(delay)}>
      <motion.rect
        x={x}
        y="9"
        width="5"
        height="14"
        rx="1.5"
        fill={fill}
        animate={{ scaleY: waits ? [1, 0.82, 1] : 1 }}
        transition={waits ? breath(0.9 + delay) : { duration: 0.2 }}
      />
    </motion.g>
  );
  return (
    <motion.svg
      viewBox="0 0 32 32"
      className={mark}
      aria-hidden="true"
      initial={still ? false : { scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={landing(0)}
    >
      <rect width="32" height="32" rx="7" fill="var(--ground)" />
      {slot(6, "var(--border-strong)", 0.14)}
      {slot(13.5, "var(--accent)", 0.22)}
      <motion.rect
        x="21.5"
        y="9.75"
        width="4.5"
        height="12.5"
        rx="1.5"
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeDasharray="3 2.5"
        initial={still ? false : { opacity: 0 }}
        // One dash and its gap: it turns without a seam.
        animate={{ opacity: 1, strokeDashoffset: waits ? [0, -5.5] : 0 }}
        transition={{
          opacity: { duration: 0.3, delay: 0.34 },
          strokeDashoffset: waits ? { duration: 0.6, ease: "linear", repeat: Number.POSITIVE_INFINITY } : { duration: 0 },
        }}
      />
      <motion.rect
        data-slot
        x="20.75"
        y="9"
        width="6"
        height="14"
        rx="1.5"
        fill="var(--border-strong)"
        style={{ originY: 1 }}
        initial={false}
        animate={{ scaleY: filled ? 1 : 0 }}
        transition={{ duration: FILL, ease: [0.2, 0.9, 0.3, 1] }}
      />
    </motion.svg>
  );
}

function Name({ still }: { still: boolean }) {
  const letter = (c: string, i: number) => (
    <motion.span
      key={i}
      initial={still ? false : { y: "110%" }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 30, delay: 0.3 + i * 0.03 }}
    >
      {c}
    </motion.span>
  );
  return (
    <p className={words} aria-hidden="true">
      <span className={letters}>{[..."ScrumIA"].map(letter)}</span>
      <span className={cx(letters, soft)}>{[..."Studio"].map((c, i) => letter(c, i + 7))}</span>
    </p>
  );
}

/**
 * What the window shows until it has something to show. The screen is there under it as soon as it is ready, for the
 * keyboard and for who hears it; a click or a key ends the movement. An exported copy has nothing to wait for.
 */
export function Opening({ ready, children }: { ready: boolean; children: ReactNode }) {
  const still = Boolean(useReducedMotionConfig());
  const [step, go] = useState<"waits" | "filled" | "grows" | "gone">(live ? "waits" : "gone");
  const since = useRef(performance.now());
  const [screen, colour, behind] = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];

  useEffect(() => {
    if (!ready || step === "gone") return;
    if (still) return go("gone");
    if (step === "grows") {
      const [from, whole] = [
        behind.current!.querySelector("[data-slot]")!.getBoundingClientRect(),
        screen.current!.getBoundingClientRect(),
      ];
      const under = whole.bottom - innerHeight;
      const cut = (top: number, right: number, bottom: number, left: number, round: number) =>
        `inset(${top}px ${right}px ${bottom}px ${left}px round ${round}px)`;
      const first = cut(from.top - whole.top, whole.right - from.right, whole.bottom - from.bottom, from.left - whole.left, 6);
      const ease = [0.6, 0, 0.15, 1] as const;
      const all = [
        animate(screen.current!, { clipPath: [first, cut(0, 0, Math.max(0, under), 0, 24)] }, { duration: GROW, ease }),
        animate(colour.current!, { opacity: [1, 0] }, { duration: GROW * 0.8, ease: "easeOut", delay: GROW * 0.2 }),
      ];
      all[0]!.then(() => go("gone"));
      return () => {
        for (const one of all) one.cancel();
      };
    }
    const wait = step === "filled" ? FILL : Math.max(0, LEAST - (performance.now() - since.current) / 1000);
    const timer = setTimeout(() => go(step === "filled" ? "grows" : "filled"), wait * 1000);
    return () => clearTimeout(timer);
  }, [ready, step, still, behind, colour, screen]);

  useEffect(() => {
    if (!ready || step === "gone") return;
    const end = () => go("gone");
    addEventListener("pointerdown", end);
    addEventListener("keydown", end);
    return () => {
      removeEventListener("pointerdown", end);
      removeEventListener("keydown", end);
    };
  }, [ready, step]);

  const over = ready && (still || step === "gone");
  return (
    <>
      {!over && (
        <div ref={behind} className={ground} data-opening={step}>
          <Mark filled={step !== "waits"} still={still} />
          <Name still={still} />
          <p role="status" className={reading}>
            {!ready && (
              <motion.span initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: LEAST }}>
                {t("Reading the project…")}
              </motion.span>
            )}
          </p>
        </div>
      )}
      {ready && (
        <div ref={screen} className={over ? undefined : inFront} style={over ? undefined : { clipPath: "inset(50%)" }}>
          {children}
          {!over && <div ref={colour} className={tint} />}
        </div>
      )}
    </>
  );
}
