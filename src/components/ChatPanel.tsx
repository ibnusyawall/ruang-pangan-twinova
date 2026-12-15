"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Send, MapPin, Image as ImageIcon, MessageCircle, User } from "lucide-react";
import { useApp } from "./Providers";
import { formatDateTimeID, getRoleLabel } from "@/lib/format";

interface ChatUser {
  id: string;
  name: string;
  role: string;
  city?: string | null;
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  imageUrl?: string | null;
  locationLabel?: string | null;
  createdAt: string;
  sender: { id: string; name: string; role: string };
}

interface ConversationItem {
  id: string;
  peer: ChatUser;
  lastMessage?: ChatMessage | null;
  updatedAt: string;
}

export function ChatPanel({ initialPeerId }: { initialPeerId?: string }) {
  const { user, showToast } = useApp();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [contacts, setContacts] = useState<ChatUser[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [sending, setSending] = useState(false);

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/chat", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations || []);
      setContacts(data.contacts || []);
      if (!activeConvId && data.conversations?.length > 0) {
        setActiveConvId(data.conversations[0].id);
      }
    }
  }, [activeConvId]);

  const loadMessages = useCallback(async (convId: string) => {
    const res = await fetch(`/api/chat?conversationId=${convId}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (initialPeerId) {
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId: initialPeerId, initOnly: true }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.conversation?.id) {
            setActiveConvId(d.conversation.id);
            loadConversations();
          }
        })
        .catch(() => {});
    }
  }, [initialPeerId, loadConversations]);

  useEffect(() => {
    if (!activeConvId) return;
    loadMessages(activeConvId);
    const interval = setInterval(() => loadMessages(activeConvId), 4000);
    return () => clearInterval(interval);
  }, [activeConvId, loadMessages]);

  const startConversation = async (peerId: string) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId: peerId, initOnly: true }),
    });
    if (res.ok) {
      const data = await res.json();
      await loadConversations();
      if (data.conversation?.id) {
        setActiveConvId(data.conversation.id);
      }
    }
  };

  const handleSend = async (e: React.FormEvent, customLocation?: string) => {
    e.preventDefault();
    if (!activeConvId) return;
    if (!text.trim() && !imageUrl.trim() && !customLocation) return;

    setSending(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: activeConvId,
        content: customLocation
          ? `📍 Berbagi Lokasi: ${customLocation}`
          : text.trim() || "Mengirim foto produk",
        imageUrl: imageUrl.trim() || undefined,
        locationLabel: customLocation || undefined,
      }),
    });
    setSending(false);
    if (res.ok) {
      setText("");
      setImageUrl("");
      setShowImageInput(false);
      await loadMessages(activeConvId);
      await loadConversations();
    } else {
      showToast("Gagal mengirim pesan.", "error");
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="bg-white rounded-2xl border border-[#E0E0E0] overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[520px]">
      {/* Left Sidebar: Conversations & Contacts */}
      <div className="border-b md:border-b-0 md:border-r border-[#E0E0E0] flex flex-col">
        <div className="p-4 border-b border-[#E0E0E0] bg-[#FAFAFA]">
          <h3 className="font-heading font-semibold text-sm text-[#263238] flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#2E7D32]" />
            <span>Percakapan Langsung</span>
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E0E0E0]/60 max-h-64 md:max-h-none">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => setActiveConvId(conv.id)}
              className={`w-full text-left p-3.5 hover:bg-[#E8F5E9]/50 transition-colors cursor-pointer ${
                activeConvId === conv.id ? "bg-[#E8F5E9]" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#263238] truncate">
                  {conv.peer.name}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-[#E0E0E0] text-[#2E7D32] font-medium shrink-0">
                  {getRoleLabel(conv.peer.role).split(" ")[0]}
                </span>
              </div>
              {conv.lastMessage && (
                <p className="text-xs text-gray-500 truncate mt-1">{conv.lastMessage.content}</p>
              )}
            </button>
          ))}

          {contacts.length > 0 && (
            <div className="p-3 bg-[#FAFAFA]">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Mulai Chat Baru
              </p>
              <div className="space-y-1">
                {contacts.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => startConversation(c.id)}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-xs hover:bg-white border border-transparent hover:border-[#E0E0E0] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <User className="w-3.5 h-3.5 text-[#4CAF50]" />
                      <span className="truncate font-medium">{c.name}</span>
                    </span>
                    <span className="text-[10px] text-gray-400 shrink-0">
                      {getRoleLabel(c.role).split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Pane: Messages */}
      <div className="md:col-span-2 flex flex-col bg-[#FAFAFA]/60">
        {activeConv ? (
          <>
            <div className="p-4 bg-white border-b border-[#E0E0E0] flex items-center justify-between">
              <div>
                <h4 className="font-heading font-semibold text-sm text-[#263238]">
                  {activeConv.peer.name}
                </h4>
                <p className="text-xs text-[#4CAF50]">
                  {getRoleLabel(activeConv.peer.role)}
                  {activeConv.peer.city ? ` • ${activeConv.peer.city}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) =>
                  handleSend(
                    e,
                    user?.address || user?.city || "Lembang, Bandung Barat (-6.8118, 107.6176)"
                  )
                }
                className="px-3 py-1.5 rounded-xl border border-[#E0E0E0] bg-white text-xs font-medium text-[#263238] hover:bg-[#E8F5E9] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                <span>Bagikan Lokasi</span>
              </button>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px]">
              {messages.length === 0 ? (
                <p className="text-center text-xs text-gray-500 py-12">
                  Belum ada pesan. Mulailah percakapan sekarang!
                </p>
              ) : (
                messages.map((m) => {
                  const mine = m.senderId === user?.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          mine
                            ? "bg-[#2E7D32] text-white rounded-br-xs"
                            : "bg-white border border-[#E0E0E0] text-[#263238] rounded-bl-xs"
                        }`}
                      >
                        {m.imageUrl && (
                          <img
                            src={m.imageUrl}
                            alt="Lampiran produk"
                            className="rounded-xl mb-2 max-h-40 object-cover"
                          />
                        )}
                        <p className="leading-relaxed">{m.content}</p>
                        <span
                          className={`block text-[10px] mt-1 ${
                            mine ? "text-green-100" : "text-gray-400"
                          }`}
                        >
                          {formatDateTimeID(m.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSend} className="p-3 bg-white border-t border-[#E0E0E0] space-y-2">
              {showImageInput && (
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Tempel URL foto produk (contoh: /images/fresh-harvest-crate.jpg)"
                  className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] text-xs"
                />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowImageInput((v) => !v)}
                  aria-label="Lampirkan foto produk"
                  className="p-2.5 rounded-xl border border-[#E0E0E0] text-[#263238] hover:bg-[#FAFAFA] cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Tulis pesan..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="px-4 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256628] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-gray-500">
            Pilih percakapan atau mulai chat baru di sebelah kiri.
          </div>
        )}
      </div>
    </div>
  );
}
