"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/store/useAuthStore";
import Image from "next/image";
import { Loader2, Send } from "lucide-react";

export default function MessagesPage() {
  const { user } = useAuthStore();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]); // To chat with (could be people you follow)
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/users/search"); // Just loading some users to chat with
        setUsers(res.data.filter((u: any) => u._id !== user?._id));
      } catch (error) {
        console.error(error);
      }
    };
    if (user) fetchUsers();
  }, [user]);

  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000");
    setSocket(newSocket);

    newSocket.on("new_message", (message: any) => {
      if (
        selectedUser && 
        (message.sender._id === selectedUser._id || message.receiver === selectedUser._id)
      ) {
        setMessages((prev) => [...prev, message]);
      }
    });

    return () => {
      newSocket.close();
    };
  }, [selectedUser]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedUser) return;
      setIsLoading(true);
      try {
        const res = await api.get(`/messages/${selectedUser._id}`);
        setMessages(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, [selectedUser]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !selectedUser) return;

    try {
      const res = await api.post("/messages", {
        receiverId: selectedUser._id,
        text,
      });
      // the new_message socket event will handle updating the state for both sender and receiver
      // but if we want instant update for sender:
      // setMessages(prev => [...prev, res.data]);
      setText("");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex h-[calc(100vh-56px)] w-full overflow-hidden border-zinc-800 md:h-screen md:border-l">
      {/* Users List */}
      <div className={`${selectedUser ? "hidden md:flex" : "flex"} w-full flex-col border-r border-zinc-800 bg-black md:w-80`}>
        <div className="p-4 text-xl font-bold border-b border-zinc-800">Messages</div>
        <div className="flex-1 overflow-y-auto">
          {users.map((u) => (
            <div
              key={u._id}
              onClick={() => setSelectedUser(u)}
              className={`flex cursor-pointer items-center gap-3 p-4 hover:bg-zinc-900 ${selectedUser?._id === u._id ? "bg-zinc-900" : ""}`}
            >
              <div className="relative h-12 w-12 overflow-hidden rounded-full bg-zinc-800">
                <Image src={u.avatar || "/placeholder-avatar.png"} alt={u.username} fill className="object-cover" />
              </div>
              <span className="font-semibold">{u.username}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`${!selectedUser ? "hidden md:flex md:items-center md:justify-center" : "flex"} flex-1 flex-col bg-black`}>
        {!selectedUser ? (
          <div className="text-zinc-500">Select a user to start messaging</div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-zinc-800 p-4">
              <button className="md:hidden" onClick={() => setSelectedUser(null)}>
                ←
              </button>
              <div className="relative h-10 w-10 overflow-hidden rounded-full bg-zinc-800">
                <Image src={selectedUser.avatar || "/placeholder-avatar.png"} alt={selectedUser.username} fill className="object-cover" />
              </div>
              <span className="font-semibold">{selectedUser.username}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoading ? (
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg._id} className={`flex ${msg.sender._id === user?._id ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${msg.sender._id === user?._id ? "bg-blue-600 text-white" : "bg-zinc-800 text-white"}`}>
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-zinc-800">
              <form onSubmit={handleSend} className="relative flex items-center">
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Message..."
                  className="w-full rounded-full border border-zinc-800 bg-zinc-900 px-4 py-3 pr-12 text-sm text-white focus:border-zinc-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="absolute right-2 p-2 text-blue-500 disabled:opacity-50"
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
