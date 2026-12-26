import { useRef, useState } from "react";
import { css } from "styled-system/css";

/** How tall each drawing was the last time: the page does not jump when it is shown again. */
const heights = new Map<string, number>();
const heightOf = (el: HTMLIFrameElement) => (el.contentDocument?.body ? el.contentDocument.documentElement.offsetHeight + 4 : null);

/** A drawing written as a page. No script runs in there: the studio only reads how tall it is. */
export function Drawing({ html, title }: { html: string; title: string }) {
  const [height, setHeight] = useState(heights.get(html));
  const watch = useRef<ResizeObserver>(null);
  const measure = (el: HTMLIFrameElement) => {
    const h = heightOf(el);
    if (h) {
      heights.set(html, h);
      setHeight(h);
    }
  };
  return (
    <iframe
      sandbox="allow-same-origin"
      srcDoc={html}
      title={title}
      style={height ? { height } : undefined}
      onLoad={(e) => {
        const el = e.currentTarget;
        measure(el);
        watch.current?.disconnect();
        watch.current = new ResizeObserver(() => measure(el));
        watch.current.observe(el);
      }}
      ref={() => () => watch.current?.disconnect()}
      className={css({
        width: "full",
        minHeight: "200px",
        display: "block",
        border: "1px solid",
        borderColor: "border",
        borderRadius: "md",
        bg: "surface",
      })}
    />
  );
}
