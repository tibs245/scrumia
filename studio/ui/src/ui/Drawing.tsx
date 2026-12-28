import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { useEffect, useRef, useState } from "react";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { chose } from "~/lib/preferences";
import { createStore, useStore } from "~/lib/store";
import type { Size } from "~/lib/types";
import { Button, Group } from "./controls";

/** How tall each drawing was the last time: the page does not jump when it is shown again. */
const heights = new Map<string, number>();

/** The widths a screen is shown at, in the browser's own pixels. */
const SIZES: Record<Size, { name: string; icon: string; width: number }> = {
  phone: { name: "Phone", icon: "smartphone", width: 390 },
  half: { name: "Half screen", icon: "columns-2", width: 720 },
  computer: { name: "Whole screen", icon: "monitor", width: 1280 },
};
/** The one looked at stays from one drawing to the next. */
const asked = createStore<Size>("computer");
export function useSize(sizes: Size[]) {
  const size = useStore(asked);
  return sizes.includes(size) ? size : (sizes.at(-1) ?? "computer");
}

/** A drawing keeps its hand, unless the person asked for letters they read more easily. */
function inTheirLetters(html: string, letters?: string) {
  if (letters !== "opendyslexic") return html;
  const faces = [...document.styleSheets]
    .flatMap((s) => [...s.cssRules])
    .filter((r) => r instanceof CSSFontFaceRule && /dyslexic/i.test(r.cssText))
    .map((r) => r.cssText);
  return html.replace(
    /<\/head>|$/,
    (end) => `<style>${faces.join("")} * { font-family: OpenDyslexic, sans-serif !important; }</style>${end}`,
  );
}

/** A drawing written as a page. No script runs in there: the studio only reads how tall it is.
 * With a width, it is laid out at that width, then shrunk to the room there is. */
export function Drawing({ html: written, title, width }: { html: string; title: string; width?: number }) {
  const html = useProject().drawing(written);
  const letters = chose("font");
  const key = `${width ?? ""} ${letters} ${html}`;
  const [height, setHeight] = useState(heights.get(key));
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [room, setRoom] = useState(0);
  const around = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setRoom(e!.contentRect.width));
    watch.observe(around.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!frame) return;
    const measure = () => {
      const page = frame.contentDocument?.body && frame.contentDocument.documentElement;
      if (!page) return;
      heights.set(key, page.offsetHeight + 4);
      setHeight(page.offsetHeight + 4);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(frame);
    return () => watch.disconnect();
  }, [frame, key]);
  const scale = width && room ? Math.min(1, room / width) : 1;
  return (
    <div
      ref={around}
      className={css({ minWidth: "0", overflow: "hidden" })}
      style={height ? { height: height * scale } : undefined}
      data-width={width}
    >
      <iframe
        sandbox="allow-same-origin"
        srcDoc={inTheirLetters(html, letters)}
        title={title}
        style={{ width: width ?? "100%", height, scale, marginInline: width && width * scale < room ? "auto" : undefined }}
        onLoad={(e) => setFrame(e.currentTarget)}
        className={css({
          minHeight: "200px",
          display: "block",
          transformOrigin: "top left",
          border: "1px solid",
          borderColor: "border-strong",
          borderRadius: "md",
          bg: "surface",
        })}
      />
    </div>
  );
}

const Sizes = ({ sizes, size }: { sizes: Size[]; size: Size }) =>
  sizes.length > 1 && (
    <Group label={t("Size of the screen")}>
      {sizes.map((s) => (
        <Button key={s} look="chip" icon={SIZES[s].icon} on={s === size} onClick={() => asked.set(s)} data-size={s}>
          {t(SIZES[s].name)}
        </Button>
      ))}
    </Group>
  );

/** The same drawing on each kind of screen it is made for. */
export function SizedDrawing({ html, title, sizes }: { html: string; title: string; sizes: Size[] }) {
  const size = useSize(sizes);
  const [alone, setAlone] = useState(false);
  const drawing = <Drawing key={size} html={html} title={title} width={SIZES[size].width} />;
  return (
    <>
      <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "2" })}>
        <Sizes sizes={sizes} size={size} />
        <Button look="chip" icon="expand" onClick={() => setAlone(true)} data-enlarge="">
          {t("See it large")}
        </Button>
      </div>
      {drawing}
      {/* Nothing beside it: this is how the screen looks when it is the only thing there. */}
      <Dialog.Root ids={{ content: "large" }} open={alone} onOpenChange={(e) => setAlone(e.open)} lazyMount unmountOnExit>
        <Portal>
          <Dialog.Positioner className={css({ position: "fixed", inset: "0", zIndex: 9, bg: "ground", overflowY: "auto" })}>
            <Dialog.Content className={css({ minHeight: "full", display: "grid", gap: "3", alignContent: "start", p: "3" })}>
              <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "3" })}>
                <Dialog.Title asChild>
                  <b lang="">{title}</b>
                </Dialog.Title>
                <Sizes sizes={sizes} size={size} />
                <Button icon="x" onClick={() => setAlone(false)}>
                  {t("Close")}
                </Button>
              </div>
              {drawing}
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
