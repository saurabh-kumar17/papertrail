"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/ops", name: "Orders" },
  { href: "/ops/today", name: "Today's top 10" },
];

/** Reads the web address, so the current page can be highlighted. */
export function Navigation() {
  // Order pages like /ops/PT-1001 belong to "Orders".
  const active = usePathname() === "/ops/today" ? "/ops/today" : "/ops";
  return <NavigationLinks active={active} />;
}

/** With no active page, this is also what shows for a moment while loading. */
export function NavigationLinks({ active }: { active?: string }) {
  return (
    <nav aria-label="Staff pages" className="flex gap-1">
      {pages.map(({ href, name }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === active ? "true" : undefined}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-link ${
            href === active
              ? "bg-teal-700 text-white"
              : "hover:bg-teal-700/15 dark:hover:bg-teal-300/15"
          }`}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
