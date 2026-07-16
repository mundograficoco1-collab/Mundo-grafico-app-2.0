import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Send, Search, Paperclip, Plus, X, ArrowLeft, Users, Phone, Video,
  MoreVertical, Check, CheckCheck, Smile, Reply
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";

const avatarColors = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#ef4444"];

export default function Chat() {
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showNewChat, setShowNewChat] = useState([]);
  const [search, setSearch] = useState("");
  const [searchUsers, setSearchUsers] = useState("");
  const messagesEndRef = useRef(null);

  const loadGroups = useCallback(async () => {
    try {
      const data = await base44.entities.ChatGroup.list("-updated_date", 50);
      setGroups(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    loadGroups();
  }, [loadGroups]);

  const loadMessages = useCallback(async (groupId) => {
    try {
      const data = await base44.entities.Message.filter({ chat_id: groupId }, "created_date", 100);
      setMessages(data || []);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) { console.error(err); }
  }, []);

  useEffect(() => {
    if (selectedGroup) loadMessages(selectedGroup.id);
  }, [selectedGroup, loadMessages]);

  // Realtime subscription
  useEffect(() => {
    if (!selectedGroup) return;
    const unsub = base44.entities.Message.subscribe((event) => {
      if (event.data?.chat_id === selectedGroup.id) {
        if (event.type === "create") {
          setMessages(prev => [...prev, event.data]);
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        } else if (event.type === "update") {
          setMessages(prev => prev.map(m => m.id === event.data.id ? event.data : m));
        } else if (event.type === "delete") {
          setMessages(prev => prev.filter(m => m.id !== event.data.id));
        }
      }
    });
    return unsub;
  }, [selectedGroup]);

  const handleSend = async () => {
    if (!input.trim() || !selectedGroup || !user) return;
    const text = input.trim();
    setInput("");
    await base44.entities.Message.create({
      chat_id: selectedGroup.id,
      sender_id: user.id,
      sender_name: user.full_name,
      content: text,
      message_type: "text",
      read_by: [user.id],
    });
  };

  const handleCreateGroup = async (name, isPrivate) => {
    const group = await base44.entities.ChatGroup.create({
      name, type: isPrivate ? "private" : "group",
      member_ids: [user?.id], member_names: [user?.full_name],
      avatar_color: avatarColors[Math.floor(Math.random() * avatarColors.length)],
      created_by_id: user?.id,
    });
    setShowNewChat(false);
    loadGroups();
    setSelectedGroup(group);
  };

  const handleUpload = async (file) => {
    if (!selectedGroup || !user) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const isImage = file.type.startsWith("image/");
      await base44.entities.Message.create({
        chat_id: selectedGroup.id,
        sender_id: user.id, sender_name: user.full_name,
        content: file.name, message_type: isImage ? "image" : "file",
        file_url, file_name: file.name, read_by: [user.id],
      });
    } catch (err) { console.error(err); }
  };

  const filteredGroups = groups.filter(g => !search || g.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="h-[calc(100vh-7rem)] flex bg-card border border-border rounded-xl overflow-hidden">
      {/* Sidebar - chat list */}
      <div className={cn("w-full sm:w-80 border-r border-border flex flex-col", selectedGroup && "hidden sm:flex")}>
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-heading font-bold text-lg">Chat</h1>
            <button onClick={() => setShowNewChat(true)} className="p-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar conversación..." className="w-full pl-9 pr-4 py-2 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center p-8"><div className="w-6 h-6 border-3 border-border border-t-primary rounded-full animate-spin" /></div>
          ) : filteredGroups.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center p-8">Sin conversaciones</p>
          ) : (
            filteredGroups.map((g) => (
              <button key={g.id} onClick={() => setSelectedGroup(g)} className={cn("w-full flex items-center gap-3 p-3 hover:bg-accent transition-colors text-left", selectedGroup?.id === g.id && "bg-accent")}>
                <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold shrink-0" style={{ backgroundColor: g.avatar_color || "#6366f1" }}>
                  {g.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{g.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{g.type === "private" ? "Privado" : `${g.member_names?.length || 0} miembros`}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      {selectedGroup ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="h-16 flex items-center gap-3 px-4 border-b border-border">
            <button className="sm:hidden" onClick={() => setSelectedGroup(null)}><ArrowLeft className="w-5 h-5" /></button>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shrink-0" style={{ backgroundColor: selectedGroup.avatar_color || "#6366f1" }}>
              {selectedGroup.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{selectedGroup.name}</p>
              <p className="text-xs text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> En línea
              </p>
            </div>
            <button className="p-2 rounded-lg hover:bg-accent transition-colors"><Phone className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} /></button>
            <button className="p-2 rounded-lg hover:bg-accent transition-colors"><Video className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} /></button>
            <button className="p-2 rounded-lg hover:bg-accent transition-colors"><MoreVertical className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} /></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-muted/20">
            {messages.filter(m => !m.deleted).map((msg, i) => {
              const isMine = msg.sender_id === user?.id;
              const showAvatar = !isMine && (i === 0 || messages[i - 1]?.sender_id !== msg.sender_id);
              return (
                <div key={msg.id} className={cn("flex items-end gap-2", isMine ? "justify-end" : "justify-start")}>
                  {!isMine && (
                    <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold shrink-0", !showAvatar && "invisible")} style={{ backgroundColor: avatarColors[msg.sender_name?.charCodeAt(0) % avatarColors.length] }}>
                      {msg.sender_name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className={cn("max-w-[70%] rounded-2xl px-3.5 py-2", isMine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-card border border-border rounded-bl-sm")}>
                    {!isMine && showAvatar && <p className="text-[10px] font-semibold mb-0.5 text-indigo-500">{msg.sender_name}</p>}
                    {msg.message_type === "image" && msg.file_url ? (
                      <img src={msg.file_url} alt={msg.file_name} className="rounded-lg max-w-full max-h-60 object-cover" />
                    ) : msg.message_type === "file" && msg.file_url ? (
                      <a href={msg.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm hover:underline">
                        <Paperclip className="w-4 h-4" /> {msg.file_name || msg.content}
                      </a>
                    ) : (
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                    <div className={cn("flex items-center gap-1 mt-0.5", isMine ? "justify-end" : "justify-start")}>
                      <span className="text-[10px] opacity-60">{new Date(msg.created_date).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</span>
                      {isMine && <CheckCheck className="w-3.5 h-3.5 opacity-60" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border flex items-center gap-2">
            <label className="p-2 rounded-lg hover:bg-accent cursor-pointer transition-colors">
              <Paperclip className="w-5 h-5 text-muted-foreground" />
              <input type="file" className="hidden" onChange={e => e.target.files[0] && handleUpload(e.target.files[0])} />
            </label>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Escribe un mensaje..."
              className="flex-1 px-4 py-2.5 rounded-full bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm"
            />
            <button onClick={handleSend} className="p-2.5 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
              <Send className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
            </button>
          </div>
        </div>
      ) : (
        <div className="hidden sm:flex flex-1 flex-col items-center justify-center text-muted-foreground">
          <Users className="w-16 h-16 mb-4 opacity-20" />
          <p className="text-sm">Selecciona una conversación</p>
        </div>
      )}

      {showNewChat && <NewChatModal onClose={() => setShowNewChat(false)} onCreate={handleCreateGroup} />}
    </div>
  );
}

function NewChatModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">Nueva conversación</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) onCreate(name.trim(), isPrivate); }} className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre del chat" className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-transparent focus:border-border focus:bg-card outline-none text-sm" autoFocus required />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} className="rounded" />
            Chat privado
          </label>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">Crear</button>
        </form>
      </div>
    </div>
  );
}