import { useEffect, useRef, type RefObject } from "react";

// Pixels, and pixels per second.
const CRUISE_SPEED = 20;
const MAX_SPEED = 320;
const POINTER_RADIUS = { x: 150, y: 110 };
const POINTER_PUSH = 1_600;
// Tiles are wide and low, so they need more room sideways.
const TILE_RADIUS = { x: 180, y: 62 };
const TILE_PUSH = 260;
// Keeps the corners of a tilted tile inside.
const WALL_GAP = 16;
// How much of the extra speed from a push is left after a second.
const SLOWDOWN = 0.12;
const MAX_FRAME_SECONDS = 0.05;

interface Point {
  x: number;
  y: number;
}

interface Tile extends Point {
  element: HTMLElement;
  // Where the stylesheet puts it. It is moved from there.
  home: Point;
  width: number;
  height: number;
  velocity: Point;
  // Gives every tile its own sway.
  phase: number;
}

function clamp(value: number, max: number): number {
  return Math.max(Math.min(value, max), WALL_GAP);
}

/** Measures the tiles, keeping those that already moved where they are. */
function measureTiles(container: HTMLElement, previous: Tile[]): Tile[] {
  const elements = container.querySelectorAll<HTMLElement>("[data-tile]");
  return Array.from(elements, (element, index) => {
    const home = { x: element.offsetLeft, y: element.offsetTop };
    const angle = index * 2.4;
    const { x, y, velocity } = previous[index] ?? {
      ...home,
      velocity: {
        x: Math.cos(angle) * CRUISE_SPEED,
        y: Math.sin(angle) * CRUISE_SPEED,
      },
    };
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    return {
      element,
      home,
      width,
      height,
      velocity,
      phase: angle,
      x: clamp(x, container.clientWidth - width - WALL_GAP),
      y: clamp(y, container.clientHeight - height - WALL_GAP),
    };
  });
}

function getCenter({ x, y, width, height }: Tile): Point {
  return { x: x + width / 2, y: y + height / 2 };
}

/** Speeds a tile up, away from a point. Nearer means harder. */
function pushAway(
  tile: Tile,
  from: Point,
  radius: Point,
  strength: number,
  seconds: number,
) {
  const center = getCenter(tile);
  // 1 is the edge of the oval around the point.
  const x = (center.x - from.x) / radius.x;
  const y = (center.y - from.y) / radius.y;
  const distance = Math.hypot(x, y) || 1;
  if (distance >= 1) return;
  const push = (1 - distance) * strength * seconds;
  tile.velocity.x += (x / distance) * push;
  tile.velocity.y += (y / distance) * push;
}

function moveTile(tile: Tile, container: HTMLElement, seconds: number) {
  const { velocity } = tile;
  const speed = Math.hypot(velocity.x, velocity.y) || 1;
  const eased =
    CRUISE_SPEED + (speed - CRUISE_SPEED) * Math.pow(SLOWDOWN, seconds);
  const scale = Math.min(eased, MAX_SPEED) / speed;
  velocity.x *= scale;
  velocity.y *= scale;

  const maxX = container.clientWidth - tile.width - WALL_GAP;
  const maxY = container.clientHeight - tile.height - WALL_GAP;
  tile.x += velocity.x * seconds;
  tile.y += velocity.y * seconds;
  if (tile.x <= WALL_GAP) velocity.x = Math.abs(velocity.x);
  if (tile.x >= maxX) velocity.x = -Math.abs(velocity.x);
  if (tile.y <= WALL_GAP) velocity.y = Math.abs(velocity.y);
  if (tile.y >= maxY) velocity.y = -Math.abs(velocity.y);
  tile.x = clamp(tile.x, maxX);
  tile.y = clamp(tile.y, maxY);
}

function drawTile({ element, x, y, home, phase }: Tile, seconds: number) {
  const angle = Math.sin(seconds * 0.6 + phase) * 3;
  const scale = 1 + Math.sin(seconds * 0.9 + phase) * 0.03;
  // Apart from `transform`, which would move it along its own tilted sides.
  element.style.translate = `${x - home.x}px ${y - home.y}px`;
  element.style.transform = `rotate(${angle}deg) scale(${scale})`;
}

/** Calls back with the pointer's place in the container, or null outside it. */
function trackPointer(
  container: HTMLElement,
  onMove: (pointer: Point | null) => void,
) {
  const controller = new AbortController();
  const { signal } = controller;
  const clear = () => onMove(null);
  container.addEventListener(
    "pointermove",
    (event) => {
      const box = container.getBoundingClientRect();
      onMove({ x: event.clientX - box.left, y: event.clientY - box.top });
    },
    { signal },
  );
  container.addEventListener("pointerleave", clear, { signal });
  container.addEventListener("pointercancel", clear, { signal });
  return () => controller.abort();
}

/**
 * Lets every `data-tile` in the container drift, bounce off the sides and
 * dodge the pointer while it is playing. They are moved directly, because
 * rendering on every frame would be wasteful. When motion is unwanted they
 * stay where the stylesheet puts them.
 */
export function useFloatingTiles(
  containerRef: RefObject<HTMLElement | null>,
  isPlaying: boolean,
) {
  const tilesRef = useRef<Tile[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isPlaying) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pointer: Point | null = null;
    let lastTime: number | null = null;
    const stopTracking = trackPointer(container, (point) => (pointer = point));
    const observer = new ResizeObserver(() => {
      tilesRef.current = measureTiles(container, tilesRef.current);
    });
    observer.observe(container);
    let frame = requestAnimationFrame(showFrame);

    function showFrame(time: number) {
      if (!container) return;
      const elapsed = (time - (lastTime ?? time)) / 1_000;
      const seconds = Math.min(elapsed, MAX_FRAME_SECONDS);
      lastTime = time;
      const tiles = tilesRef.current;
      for (const tile of tiles) {
        if (pointer) {
          pushAway(tile, pointer, POINTER_RADIUS, POINTER_PUSH, seconds);
        }
        for (const other of tiles) {
          if (other === tile) continue;
          pushAway(tile, getCenter(other), TILE_RADIUS, TILE_PUSH, seconds);
        }
        moveTile(tile, container, seconds);
        drawTile(tile, time / 1_000);
      }
      frame = requestAnimationFrame(showFrame);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stopTracking();
    };
  }, [containerRef, isPlaying]);
}
