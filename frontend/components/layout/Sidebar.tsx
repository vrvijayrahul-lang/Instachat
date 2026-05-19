"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  Search, 
  Compass, 
  Film, 
  MessageCircle, 
  Heart, 
  PlusSquare, 
  User,
  Menu,
  Camera
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const links = [
    { name: "Home", href: "/", icon: Home },
    { name: "Search", href: "/search", icon: Search },
    { name: "Explore", href: "/explore", icon: Compass },
    { name: "Reels", href: "/reels", icon: Film },
    { name: "Messages", href: "/messages", icon: MessageCircle },
    { name: "Notifications", href: "/notifications", icon: Heart },
    { name: "Create", href: "/create", icon: PlusSquare },
    { name: "Profile", href: `/profile/${user?._id}`, icon: User },
  ];

  return (
    <div className="fixed left-0 top-0 z-50 hidden h-screen w-[244px] flex-col border-r border-zinc-800 bg-black px-3 py-5 md:flex xl:w-[244px]">
      <Link href="/" className="mb-10 mt-2 flex px-3">
        <h1 className="hidden text-2xl font-bold font-serif italic xl:block">InstaClone</h1>
        <Camera className="block h-6 w-6 xl:hidden" />
      </Link>

      <div className="flex flex-1 flex-col gap-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.name}
              href={link.href}
              className={`group flex items-center gap-4 rounded-lg p-3 transition-all hover:bg-zinc-900 active:bg-zinc-800 ${
                isActive ? "font-bold" : ""
              }`}
            >
              <Icon
                className={`h-6 w-6 transition-transform group-hover:scale-105 ${
                  isActive ? "stroke-[2.5px]" : "stroke-[1.5px]"
                }`}
              />
              <span className="hidden text-base xl:block">{link.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto">
        <button className="group flex w-full items-center gap-4 rounded-lg p-3 transition-all hover:bg-zinc-900 active:bg-zinc-800">
          <Menu className="h-6 w-6 stroke-[1.5px] transition-transform group-hover:scale-105" />
          <span className="hidden text-base xl:block">More</span>
        </button>
      </div>
    </div>
  );
}
