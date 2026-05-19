"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, PlusSquare, Film, User } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const links = [
    { name: "Home", href: "/", icon: Home },
    { name: "Search", href: "/search", icon: Search },
    { name: "Create", href: "/create", icon: PlusSquare },
    { name: "Reels", href: "/reels", icon: Film },
    { name: "Profile", href: `/profile/${user?._id}`, icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 z-50 flex h-14 w-full items-center justify-around border-t border-zinc-800 bg-black px-2 md:hidden">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;

        return (
          <Link
            key={link.name}
            href={link.href}
            className="flex h-full w-full items-center justify-center transition-transform active:scale-95"
          >
            <Icon
              className={`h-7 w-7 ${
                isActive ? "stroke-[2.5px]" : "stroke-[1.5px]"
              }`}
            />
          </Link>
        );
      })}
    </div>
  );
}
