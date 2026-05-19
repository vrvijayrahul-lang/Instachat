"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import api from "@/lib/axios";
import { Loader2, Heart, MessageCircle } from "lucide-react";

export default function ExplorePage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchExplore = async () => {
      try {
        const response = await api.get("/posts/explore");
        setPosts(response.data);
      } catch (error) {
        console.error("Error fetching explore posts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExplore();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center pt-20">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-2 py-8 pb-20 sm:px-4 md:py-12">
      <div className="grid grid-cols-3 gap-1 md:gap-4">
        {posts.map((post) => (
          <div key={post._id} className="group relative aspect-square cursor-pointer overflow-hidden bg-zinc-900">
            {post.media && post.media.length > 0 && (
              post.media[0].type === "video" ? (
                <video src={post.media[0].url} className="h-full w-full object-cover" />
              ) : (
                <Image
                  src={post.media[0].url}
                  alt="Post"
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 33vw, 300px"
                />
              )
            )}
            <div className="absolute inset-0 hidden items-center justify-center gap-6 bg-black/40 opacity-0 transition-opacity group-hover:flex group-hover:opacity-100">
              <span className="flex items-center gap-2 font-bold text-white">
                <Heart className="h-6 w-6 fill-white" /> {post.likes.length}
              </span>
              <span className="flex items-center gap-2 font-bold text-white">
                <MessageCircle className="h-6 w-6 fill-white" /> {post.comments.length}
              </span>
            </div>
            
            {/* Link wrapper over the entire square */}
            <Link href={`/profile/${post.user?._id}`} className="absolute inset-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
