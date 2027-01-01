import Link from "next/link";

import { PageLinkLabel } from "@/components/page-link-label";
import { buttonVariants } from "@/components/ui/button";
import type { PageInfo } from "@/lib/pagination";
import { cn } from "@/lib/utils";

interface PageLinkProps {
  label: string;
  href: string;
  // There is no page in this direction. Still a link, so that someone using
  // the keyboard keeps their place after reaching the last page.
  isDisabled: boolean;
  keepsScroll: boolean;
}

function PageLink({ label, href, isDisabled, keepsScroll }: PageLinkProps) {
  return (
    <Link
      href={href}
      scroll={!keepsScroll}
      aria-disabled={isDisabled || undefined}
      tabIndex={isDisabled ? -1 : undefined}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        isDisabled && "pointer-events-none opacity-50",
      )}
    >
      <PageLinkLabel label={label} />
    </Link>
  );
}

interface PageLinksProps extends Pick<PageInfo, "page" | "pageCount"> {
  path: string;
  // The name of this list's page number in the address.
  param?: string;
  // Everything else to keep in the address, such as the search text or the
  // pages of other lists.
  params?: Record<string, string | number>;
  // Set when the page has several lists, to tell their links apart. The page
  // then also stays where it is instead of going back to the top.
  listName?: string;
}

/** Previous and Next links; nothing when everything fits on one page. */
export function PageLinks({
  path,
  page,
  pageCount,
  param = "page",
  params = {},
  listName,
}: PageLinksProps) {
  if (pageCount <= 1) return null;

  function getHref(target: number) {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries({ ...params, [param]: target })) {
      // The first page is what an address without a number shows.
      if (value !== 1) query.set(name, String(value));
    }
    return query.size > 0 ? `${path}?${query}` : path;
  }

  const keepsScroll = listName !== undefined;

  return (
    <nav
      aria-label={listName ? `${listName} pages` : "Pages"}
      className="flex items-center justify-center gap-3 text-sm"
    >
      <PageLink
        label="Previous"
        href={getHref(Math.max(1, page - 1))}
        isDisabled={page === 1}
        keepsScroll={keepsScroll}
      />
      <span className="text-muted-foreground">
        Page {page} of {pageCount}
      </span>
      <PageLink
        label="Next"
        href={getHref(Math.min(pageCount, page + 1))}
        isDisabled={page === pageCount}
        keepsScroll={keepsScroll}
      />
    </nav>
  );
}
