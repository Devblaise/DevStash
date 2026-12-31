import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

interface PageLinkProps {
  label: string;
  href: string | null;
}

function PageLink({ label, href }: PageLinkProps) {
  const className = buttonVariants({ variant: "outline", size: "sm" });
  if (!href) {
    return (
      <span aria-disabled="true" className={`${className} opacity-50`}>
        {label}
      </span>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

interface PageLinksProps {
  path: string;
  page: number;
  pageCount: number;
  // Search text to keep in the links.
  search?: string;
}

/** Previous and Next links; nothing when everything fits on one page. */
export function PageLinks({ path, page, pageCount, search }: PageLinksProps) {
  if (pageCount <= 1) return null;

  function getHref(target: number) {
    const params = new URLSearchParams(search ? { q: search } : undefined);
    params.set("page", String(target));
    return `${path}?${params}`;
  }

  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-center gap-3 text-sm"
    >
      <PageLink
        label="Previous"
        href={page > 1 ? getHref(page - 1) : null}
      />
      <span className="text-muted-foreground">
        Page {page} of {pageCount}
      </span>
      <PageLink
        label="Next"
        href={page < pageCount ? getHref(page + 1) : null}
      />
    </nav>
  );
}
