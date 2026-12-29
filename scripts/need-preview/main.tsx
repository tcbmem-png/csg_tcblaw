import { createRoot } from "react-dom/client";
import { NeedMap } from "../../src/components/need/need-map";
import "../../src/styles.css";

// Links to a live calculator are site paths; the preview lives elsewhere.
document.addEventListener(
  "click",
  (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/"]');
    if (a) a.href = `https://childsupport.tcblaw.org${a.getAttribute("href")}`;
  },
  true,
);

createRoot(document.getElementById("root")!).render(
  <>
    <p
      style={{
        margin: 0,
        padding: "10px 24px",
        background: "var(--ink)",
        color: "var(--background)",
        fontSize: 14,
      }}
    >
      Preview. Not public. No attorney has checked it.
    </p>
    <NeedMap />
  </>,
);
