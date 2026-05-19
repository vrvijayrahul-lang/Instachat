"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ImagePlus, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/axios";

export default function CreatePostPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !caption.trim()) {
      toast.error("Please add an image or a caption");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      if (file) {
        formData.append("media", file);
      }
      formData.append("caption", caption);

      await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Post created successfully!");
      router.push("/");
      router.refresh();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 pb-20 md:py-12">
      <h1 className="mb-6 text-2xl font-bold font-serif italic">Create new post</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
          {preview ? (
            <div className="relative aspect-square w-full sm:aspect-[4/3] md:aspect-video">
              {file?.type.startsWith("video/") ? (
                <video src={preview} controls className="h-full w-full object-contain bg-black" />
              ) : (
                <Image src={preview} alt="Preview" fill className="object-contain bg-black" />
              )}
              <button
                type="button"
                onClick={handleRemoveFile}
                className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white hover:bg-black/80 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div
              className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center bg-zinc-900/50 transition-colors hover:bg-zinc-900 sm:aspect-[4/3] md:aspect-video"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="mb-4 h-12 w-12 text-zinc-500" />
              <p className="text-lg font-semibold text-zinc-300">Select photos or videos</p>
            </div>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*,video/*"
            className="hidden"
          />
        </div>

        <div>
          <textarea
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={4}
            className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || (!file && !caption.trim())}
          className="flex w-full items-center justify-center rounded-lg bg-blue-600 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Share"}
        </button>
      </form>
    </div>
  );
}
