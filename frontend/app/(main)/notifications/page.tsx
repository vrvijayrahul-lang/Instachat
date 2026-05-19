"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      // Assuming a backend route exists, if not we will just mock it or handle 404 gracefully
      try {
        const response = await api.get("/notifications");
        setNotifications(response.data);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center pt-20">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:py-12">
      <h1 className="mb-6 text-2xl font-bold font-serif italic">Notifications</h1>
      
      {notifications.length === 0 ? (
        <div className="text-center text-zinc-500 mt-20">No notifications yet.</div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <div key={notif._id} className="flex items-center gap-4 border-b border-zinc-800 pb-4">
              <Link href={`/profile/${notif.sender._id}`}>
                <div className="relative h-12 w-12 overflow-hidden rounded-full bg-zinc-800">
                  <Image src={notif.sender.avatar || "/placeholder-avatar.png"} alt="avatar" fill className="object-cover" />
                </div>
              </Link>
              <div className="flex-1">
                <Link href={`/profile/${notif.sender._id}`} className="font-semibold hover:underline">
                  {notif.sender.username}
                </Link>{" "}
                {notif.type === 'like' && "liked your post."}
                {notif.type === 'comment' && "commented on your post."}
                {notif.type === 'follow' && "started following you."}
                <span className="ml-2 text-xs text-zinc-500">
                  {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
