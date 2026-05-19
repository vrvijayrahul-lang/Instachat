"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { PostCard } from "@/components/post/PostCard";
import { Loader2 } from "lucide-react";

export default function HomeFeed() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const response = await api.get("/posts/feed");
        setPosts(response.data);
      } catch (error) {
        console.error("Error fetching feed:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeed();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center pt-20">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg pb-20 pt-8 sm:pb-0">
      <div className="flex flex-col gap-8">
        {posts.length === 0 ? (
          <div className="mt-20 text-center text-zinc-500">
            <p>No posts yet.</p>
            <p>Follow some users to see their posts here!</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post._id} post={post} />)
        )}
      </div>
    </div>
  );
}
