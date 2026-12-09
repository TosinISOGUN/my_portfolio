import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/portfolio";

const [firstName = "", ...rest] = profile.name.split(" ");
const lastName = rest.join(" ");

/**
 * The opening reveal when the site first loads: a dark cover, the name rising line by line over a
 * thin line that draws itself, then the cover opens like two shutters on the page. It is drawn with
 * CSS only (see `sam-reveal` in styles.css), so it is in the page as it is sent and there is no flash
 * of the page before it. It sits in the root layout, so it plays once per full load and not when
 * moving between pages. Visitors who ask for less motion never see it, and it removes itself when it
 * has finished.
 */
export function LoadReveal() {
  const [done, setDone] = useState(false);
  const cover = useRef<HTMLDivElement>(null);

  // Remove the cover once every animation in it has finished. The page can start up after they have
  // already ended, so this checks the animations themselves instead of waiting for an event.
  useEffect(() => {
    const node = cover.current;
    if (!node || typeof node.getAnimations !== "function") return;
    let cancelled = false;
    const finish = () =>
      Promise.all(node.getAnimations({ subtree: true }).map((animation) => animation.finished))
        .then(() => {
          if (!cancelled) setDone(true);
        })
        .catch(() => undefined);
    void finish();
    return () => {
      cancelled = true;
    };
  }, []);

  if (done) return null;

  return (
    <div ref={cover} className="sam-reveal" aria-hidden>
      <span className="sam-reveal-shutter sam-reveal-top" />
      <span className="sam-reveal-shutter sam-reveal-bottom" />
      <div className="sam-reveal-text">
        <p className="sam-reveal-role">Web designer and developer</p>
        <p className="sam-reveal-name">
          <span className="sam-reveal-line">
            <span style={{ animationDelay: "0.15s" }}>{firstName}</span>
          </span>
          <span className="sam-reveal-line">
            <span style={{ animationDelay: "0.3s" }}>{lastName}</span>
          </span>
        </p>
        <span className="sam-reveal-rule" />
      </div>
    </div>
  );
}
