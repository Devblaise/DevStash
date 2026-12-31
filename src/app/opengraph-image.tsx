import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { HOME_TYPES } from "@/lib/home-content";

export const alt =
  "DevStash. Find that one command again. A saved command called “Free up port 3000”.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function readFont(fileName: string) {
  return readFile(join(process.cwd(), "assets/fonts", fileName));
}

/**
 * The picture shown when a link to DevStash is shared. Made once, during the
 * build. It is drawn without a browser, so it can't use the app's stylesheet
 * or components: `tw` knows only basic Tailwind classes and flexbox.
 */
export default async function OpenGraphImage() {
  const [regular, semiBold, mono] = await Promise.all([
    readFont("Geist-Regular.ttf"),
    readFont("Geist-SemiBold.ttf"),
    readFont("GeistMono-Regular.ttf"),
  ]);
  const { name, color } = HOME_TYPES.command;

  return new ImageResponse(
    (
      <div tw="flex h-full w-full flex-col justify-between bg-[#0a0a0a] p-16 text-[#fafafa]">
        <div tw="flex items-center">
          <div tw="flex h-14 w-14 items-center justify-center rounded-xl bg-[#009966]">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5V19A9 3 0 0 0 21 19V5" />
              <path d="M3 12A9 3 0 0 0 21 12" />
            </svg>
          </div>
          <div tw="ml-5 flex text-4xl font-semibold">DevStash</div>
        </div>

        <div tw="flex text-[104px] font-semibold leading-none tracking-tighter">
          Find that one command again.
        </div>

        <div tw="flex overflow-hidden rounded-2xl border border-[#2e2e2e] bg-[#171717]">
          <div tw="flex w-2" style={{ backgroundColor: color }} />
          <div tw="flex flex-1 flex-col px-10 py-8">
            <div tw="flex items-center justify-between text-3xl">
              <div tw="flex font-semibold">Free up port 3000</div>
              <div tw="flex text-[#a1a1a1]">{name}</div>
            </div>
            <div
              tw="mt-5 flex text-4xl text-[#00d492]"
              style={{ fontFamily: "Geist Mono" }}
            >
              lsof -ti tcp:3000 | xargs kill
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semiBold, weight: 600, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
