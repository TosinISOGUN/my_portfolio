import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { getImageSize, getImageSrcSet } from "@/data/portfolio";

const HALF_SIZES = "(min-width: 1180px) 550px, (min-width: 640px) 48vw, 100vw";
const FULL_SIZES = "(min-width: 1180px) 1116px, 100vw";

const imageProps = (src: string, sizes: string) => {
  const size = getImageSize(src);
  const srcSet = getImageSrcSet(src);
  return {
    src,
    ...(srcSet ? { srcSet, sizes } : {}),
    ...(size ? { width: size.width, height: size.height } : {}),
  };
};

/**
 * The screenshots of a project as a tidy grid, each cropped to the top of the page. Tapping one opens
 * the whole picture in a dialog, with previous and next. Without JavaScript each is a link to the file.
 */
export function CaseStudyScreens({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const total = images.length;
  const altFor = (index: number) => `${title} screenshot ${index + 1} of ${total}`;
  const isOpen = open !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [open]);

  const show = (event: MouseEvent, index: number) => {
    // Leave "open in a new tab" clicks to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    setOpen(index);
  };
  const close = () => dialogRef.current?.close();
  const step = (by: number) =>
    setOpen((current) => (current === null ? current : (current + by + total) % total));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };

  const control =
    "grid h-11 w-11 place-items-center rounded-full bg-white text-[#111111] transition-transform hover:-translate-y-px active:scale-95";

  return (
    <>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
        {images.map((image, index) => {
          // The home page leads at full width; so does a last picture that would sit alone.
          const wide = index === 0 || (index === total - 1 && (total - 1) % 2 === 1);
          return (
            <li key={image} className={wide ? "sm:col-span-2" : ""}>
              <a
                href={image}
                onClick={(event) => show(event, index)}
                className="case-shot group relative block overflow-hidden rounded-[14px] border border-[#111111]/10 bg-white"
              >
                <img
                  {...imageProps(image, wide ? FULL_SIZES : HALF_SIZES)}
                  alt={altFor(index)}
                  loading="lazy"
                  decoding="async"
                  className={`block w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
                    wide ? "aspect-[4/3] h-auto sm:aspect-[16/9]" : "aspect-[4/3] h-auto"
                  }`}
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-[#111111]/80 text-white"
                >
                  <Expand className="h-4 w-4" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      {open !== null ? (
        <dialog
          ref={dialogRef}
          aria-label={altFor(open)}
          onClose={() => setOpen(null)}
          onKeyDown={onKeyDown}
          className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-[#0b0b0c]/90"
        >
          <div className="flex h-full flex-col gap-3 p-3 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.95rem] font-semibold text-white" aria-live="polite">
                {open + 1} of {total}
              </p>
              <div className="flex gap-2">
                {total > 1 ? (
                  <>
                    <button type="button" className={control} onClick={() => step(-1)}>
                      <ArrowLeft className="h-5 w-5" aria-hidden />
                      <span className="sr-only">Previous screenshot</span>
                    </button>
                    <button type="button" className={control} onClick={() => step(1)}>
                      <ArrowRight className="h-5 w-5" aria-hidden />
                      <span className="sr-only">Next screenshot</span>
                    </button>
                  </>
                ) : null}
                <button type="button" className={control} onClick={close} autoFocus>
                  <X className="h-5 w-5" aria-hidden />
                  <span className="sr-only">Close</span>
                </button>
              </div>
            </div>
            <div
              ref={scrollRef}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
              onClick={(event) => {
                if (event.target === event.currentTarget) close();
              }}
            >
              <img
                key={images[open]}
                {...imageProps(images[open] ?? "", "(min-width: 1240px) 1200px, 100vw")}
                alt={altFor(open)}
                className="mx-auto block h-auto w-full max-w-[1200px] rounded-[10px] bg-white"
              />
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
