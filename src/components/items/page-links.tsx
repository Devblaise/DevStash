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
}

/** Previous and Next links; nothing when everything fits on one page. */
export function PageLinks({ path, page, pageCount }: PageLinksProps) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-center gap-3 text-sm"
    >
      <PageLink
        label="Previous"
        href={page > 1 ? `${path}?page=${page - 1}` : null}
      />
      <span className="text-muted-foreground">
        Page {page} of {pageCount}
      </span>
      <PageLink
        label="Next"
        href={page < pageCount ? `${path}?page=${page + 1}` : null}
      />
    </nav>
  );
}
