import { useEffect, useRef } from "react";

const TYPE_MS = 95;
const ERASE_MS = 40;
const READ_MS = 2_400;
const PAUSE_MS = 900;

interface Frame {
  text: string;
  // How long it stays.
  duration: number;
}

/** Every step of typing each search and erasing it again. */
function getFrames(searches: string[]): Frame[] {
  return searches.flatMap((search) => {
    const starts = Array.from(search, (_, index) => search.slice(0, index + 1));
    const typed = starts.map((text) => ({
      text,
      duration: text === search ? READ_MS : TYPE_MS,
    }));
    const erased = starts
      .slice(0, -1)
      .reverse()
      .map((text) => ({ text, duration: ERASE_MS }));
    return [...typed, ...erased, { text: "", duration: PAUSE_MS }];
  });
}

/**
 * Types the searches one after another, over and over, while it is playing.
 * It carries on where it stopped, and does nothing when motion is unwanted.
 */
export function useTypedSearches(
  searches: string[],
  isPlaying: boolean,
  onType: (text: string) => void,
) {
  const position = useRef(0);

  useEffect(() => {
    if (!isPlaying) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const frames = getFrames(searches);
    let timer = window.setTimeout(showNext, PAUSE_MS);

    function showNext() {
      const { text, duration } = frames[position.current % frames.length];
      position.current += 1;
      onType(text);
      timer = window.setTimeout(showNext, duration);
    }

    return () => window.clearTimeout(timer);
  }, [searches, isPlaying, onType]);
}
