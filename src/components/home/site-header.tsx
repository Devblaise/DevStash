import { GetStartedLink, SignInLink } from "@/components/home/action-links";
import { Brand } from "@/components/dashboard/brand";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand />
        <div className="flex items-center gap-1 sm:gap-2">
          <SignInLink className="h-9 max-[359px]:hidden border-transparent bg-transparent px-3 text-sm dark:border-transparent dark:bg-transparent" />
          <GetStartedLink className="h-9 px-3 text-sm max-sm:[&_svg]:hidden" />
        </div>
      </div>
    </header>
  );
}
