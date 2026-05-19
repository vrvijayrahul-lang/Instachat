"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from "lucide-react";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { formatDistanceToNow } from "date-fns";

export function PostCard({ post: initialPost }: { post: any }) {
  const { user } = useAuthStore();
  const [post, setPost] = useState(initialPost);
  const [isLiked, setIsLiked] = useState(post.likes.includes(user?._id));
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleLike = async () => {
    try {
      setIsLiked(!isLiked);
      setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
      await api.post(`/posts/${post._id}/like`);
    } catch (error) {
      // Revert optimistic update
      setIsLiked(!isLiked);
      setLikesCount(isLiked ? likesCount + 1 : likesCount - 1);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || isSubmittingComment) return;

    try {
      setIsSubmittingComment(true);
      const res = await api.post(`/posts/${post._id}/comment`, { text: commentText });
      setPost({ ...post, comments: [res.data, ...post.comments] });
      setCommentText("");
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <article className="rounded-xl border border-zinc-800 bg-black sm:bg-zinc-950">
      {/* Header */}
      <div className="flex items-center justify-between p-3">
        <Link href={`/profile/${post.user._id}`} className="flex items-center gap-3">
          <div className="relative h-8 w-8 overflow-hidden rounded-full bg-zinc-800">
            <Image
              src={post.user.avatar || "/placeholder-avatar.png"}
              alt={post.user.username}
              fill
              className="object-cover"
            />
          </div>
          <span className="text-sm font-semibold hover:text-zinc-300">{post.user.username}</span>
          <span className="text-sm text-zinc-500">• {formatDistanceToNow(new Date(post.createdAt), { addSuffix: false })}</span>
        </Link>
        <button className="p-2 hover:text-zinc-400">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>

      {/* Media */}
      <div className="relative aspect-square w-full overflow-hidden bg-zinc-900 sm:aspect-[4/5]">
        {post.media && post.media.length > 0 && (
          post.media[0].type === "video" ? (
            <video src={post.media[0].url} controls className="h-full w-full object-contain" />
          ) : (
            <Image
              src={post.media[0].url}
              alt="Post media"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 500px"
            />
          )
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col p-3 pb-4">
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} className="transition-transform hover:scale-110 active:scale-95">
              <Heart className={`h-6 w-6 ${isLiked ? "fill-red-500 text-red-500" : "hover:text-zinc-400"}`} />
            </button>
            <button className="transition-transform hover:scale-110 active:scale-95">
              <MessageCircle className="h-6 w-6 hover:text-zinc-400" />
            </button>
            <button className="transition-transform hover:scale-110 active:scale-95">
              <Send className="h-6 w-6 hover:text-zinc-400" />
            </button>
          </div>
          <button className="transition-transform hover:scale-110 active:scale-95">
            <Bookmark className="h-6 w-6 hover:text-zinc-400" />
          </button>
        </div>

        <span className="mb-1 text-sm font-semibold">{likesCount} likes</span>

        <div className="text-sm">
          <Link href={`/profile/${post.user._id}`} className="font-semibold hover:underline">
            {post.user.username}
          </Link>{" "}
          <span>{post.caption}</span>
        </div>

        {post.comments.length > 0 && (
          <button className="mt-1 text-sm text-zinc-500 text-left">
            View all {post.comments.length} comments
          </button>
        )}

        {/* Add comment */}
        <form onSubmit={handleAddComment} className="mt-3 flex items-center border-t border-zinc-800 pt-3">
          <input
            type="text"
            placeholder="Add a comment..."
            className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button
            type="submit"
            disabled={!commentText.trim() || isSubmittingComment}
            className="text-sm font-semibold text-blue-500 disabled:opacity-50"
          >
            Post
          </button>
        </form>
      </div>
    </article>
  );
}
