"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/lib/axios";
import { Settings, Grid, Bookmark, Loader2, Heart, MessageCircle } from "lucide-react";

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuthStore();
  const [profileUser, setProfileUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  const isOwnProfile = currentUser?._id === id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [userRes, postsRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/posts/user/${id}`),
        ]);
        setProfileUser(userRes.data);
        setPosts(postsRes.data);
        
        // Check if current user is following this profile
        if (currentUser && userRes.data.followers.some((f: any) => f._id === currentUser._id)) {
          setIsFollowing(true);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchProfile();
  }, [id, currentUser]);

  const handleFollow = async () => {
    try {
      setIsFollowing(!isFollowing);
      if (isFollowing) {
        await api.post(`/users/${id}/unfollow`);
      } else {
        await api.post(`/users/${id}/follow`);
      }
    } catch (error) {
      setIsFollowing(!isFollowing); // revert
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center pt-20">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!profileUser) {
    return <div className="text-center pt-20 text-xl font-semibold">User not found</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      {/* Profile Header */}
      <header className="mb-12 flex flex-col md:flex-row md:items-center md:gap-20">
        <div className="mb-6 flex justify-center md:mb-0 md:w-1/3">
          <div className="relative h-32 w-32 overflow-hidden rounded-full border border-zinc-800 md:h-40 md:w-40">
            <Image
              src={profileUser.avatar || "/placeholder-avatar.png"}
              alt={profileUser.username}
              fill
              className="object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 md:w-2/3">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <h1 className="text-xl font-semibold">{profileUser.username}</h1>
            <div className="flex gap-2">
              {isOwnProfile ? (
                <>
                  <button className="rounded-lg bg-zinc-800 px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-zinc-700">
                    Edit profile
                  </button>
                  <button className="rounded-lg p-1.5 transition-colors hover:bg-zinc-800">
                    <Settings className="h-6 w-6" />
                  </button>
                </>
              ) : (
                <button
                  onClick={handleFollow}
                  className={`rounded-lg px-6 py-1.5 text-sm font-semibold transition-colors ${
                    isFollowing
                      ? "bg-zinc-800 text-white hover:bg-zinc-700"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-6 text-sm md:text-base">
            <span>
              <span className="font-semibold">{posts.length}</span> posts
            </span>
            <span>
              <span className="font-semibold">{profileUser.followers.length}</span> followers
            </span>
            <span>
              <span className="font-semibold">{profileUser.following.length}</span> following
            </span>
          </div>

          <div>
            <p className="whitespace-pre-wrap text-sm md:text-base">{profileUser.bio}</p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex w-full justify-center border-t border-zinc-800">
        <button className="flex items-center gap-2 border-t border-white px-4 py-4 text-xs font-semibold uppercase tracking-widest text-white">
          <Grid className="h-4 w-4" /> Posts
        </button>
        {isOwnProfile && (
          <button className="flex items-center gap-2 border-t border-transparent px-4 py-4 text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-white">
            <Bookmark className="h-4 w-4" /> Saved
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-1 md:gap-4 pb-20">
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
          </div>
        ))}
      </div>
    </div>
  );
}
