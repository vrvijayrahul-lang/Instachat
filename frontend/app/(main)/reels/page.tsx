"use client";

import { useEffect, useState, useRef } from "react";
import api from "@/lib/axios";
import { Loader2, Heart, MessageCircle, Send, MoreHorizontal } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function ReelsPage() {
  const [reels, setReels] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReels = async () => {
      try {
        const response = await api.get("/posts/explore");
        // For demonstration, filter to show only posts with videos or just use all as reels
        const videoPosts = response.data.filter((post: any) => post.media?.some((m: any) => m.type === 'video'));
        // If no videos, fallback to all posts just to show the UI
        setReels(videoPosts.length > 0 ? videoPosts : response.data);
      } catch (error) {
        console.error("Error fetching reels:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReels();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center pt-20">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="flex h-[calc(100vh-56px)] w-full flex-col items-center overflow-y-scroll snap-y snap-mandatory bg-black md:h-screen"
      style={{ scrollbarWidth: "none" }}
    >
      {reels.length === 0 && (
        <div className="flex h-full items-center justify-center text-zinc-500">
          No reels available right now.
        </div>
      )}

      {reels.map((reel) => (
        <div key={reel._id} className="relative flex h-full w-full max-w-[450px] shrink-0 snap-start snap-always items-center justify-center bg-black py-4">
          <div className="relative flex h-full w-full overflow-hidden rounded-xl bg-zinc-900 border border-zinc-800">
            
            {/* Media */}
            {reel.media && reel.media.length > 0 && (
              reel.media[0].type === "video" ? (
                <video 
                  src={reel.media[0].url} 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="h-full w-full object-cover" 
                />
              ) : (
                <Image
                  src={reel.media[0].url}
                  alt="Reel"
                  fill
                  className="object-cover"
                />
              )
            )}

            {/* Sidebar Actions */}
            <div className="absolute bottom-20 right-4 flex flex-col items-center gap-6">
              <button className="group flex flex-col items-center gap-1 transition-transform active:scale-95">
                <div className="rounded-full bg-zinc-900/50 p-3 hover:bg-zinc-800/50">
                  <Heart className="h-7 w-7 text-white" />
                </div>
                <span className="text-xs font-semibold text-white drop-shadow-md">{reel.likes?.length || 0}</span>
              </button>
              <button className="group flex flex-col items-center gap-1 transition-transform active:scale-95">
                <div className="rounded-full bg-zinc-900/50 p-3 hover:bg-zinc-800/50">
                  <MessageCircle className="h-7 w-7 text-white" />
                </div>
                <span className="text-xs font-semibold text-white drop-shadow-md">{reel.comments?.length || 0}</span>
              </button>
              <button className="transition-transform active:scale-95">
                <div className="rounded-full bg-zinc-900/50 p-3 hover:bg-zinc-800/50">
                  <Send className="h-7 w-7 text-white" />
                </div>
              </button>
              <button className="transition-transform active:scale-95">
                <div className="rounded-full bg-zinc-900/50 p-3 hover:bg-zinc-800/50">
                  <MoreHorizontal className="h-7 w-7 text-white" />
                </div>
              </button>
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-0 left-0 flex w-[80%] flex-col gap-3 p-4">
              <div className="flex items-center gap-3">
                <Link href={`/profile/${reel.user?._id}`} className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white">
                  <Image src={reel.user?.avatar || "/placeholder-avatar.png"} alt="avatar" fill className="object-cover" />
                </Link>
                <Link href={`/profile/${reel.user?._id}`} className="font-semibold text-white drop-shadow-md hover:underline">
                  {reel.user?.username}
                </Link>
                <button className="rounded-lg border border-white px-3 py-1 text-sm font-semibold text-white transition-colors hover:bg-white/20">
                  Follow
                </button>
              </div>
              <p className="text-sm text-white drop-shadow-md line-clamp-2">
                {reel.caption}
              </p>
            </div>

          </div>
        </div>
      ))}
    </div>
  );
}
