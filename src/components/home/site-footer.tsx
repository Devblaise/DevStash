import Link from "next/link";

import { Brand } from "@/components/dashboard/brand";

const LINK_GROUPS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Create an account", href: "/register" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-16 gap-y-10 px-4 py-12 text-sm sm:px-6">
        <div className="flex flex-col justify-between gap-6 max-sm:w-full">
          <Brand />
          {/* The page is built ahead, so this is the year of the last build. */}
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} DevStash
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-16">
          {LINK_GROUPS.map(({ title, links }) => (
            <div key={title}>
              <h2 className="font-medium">{title}</h2>
              <ul className="mt-2 text-muted-foreground">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-block py-1.5 transition-colors hover:text-foreground"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
