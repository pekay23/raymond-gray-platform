"use client";

import React, { useState, useEffect, useRef } from "react";
import { Mic, Send, User, Search, Play, Square, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/utils/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface Contact {
  id: string;
  name: string;
  role: string;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: string;
  createdAt: string;
  read: boolean;
}

interface ChatInterfaceProps {
  userId: string;
  userName: string;
  userRole: string;
}

export function ChatInterface({ userId, userName, userRole }: ChatInterfaceProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  
  const chunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const supabase = createClient();

  const selectedContact = contacts.find((c) => c.id === selectedContactId);

  // Fetch contacts
  useEffect(() => {
    async function fetchContacts() {
      try {
        const res = await fetch("/api/ptt/contacts");
        if (res.ok) {
          const data = await res.json();
          setContacts(data);
          if (data.length > 0) {
            setSelectedContactId(data[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to fetch contacts:", err);
      }
    }
    fetchContacts();
    
    // Cleanup stream on unmount
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch messages when contact changes
  useEffect(() => {
    if (!selectedContactId) return;
    
    async function fetchMessages() {
      try {
        const res = await fetch(`/api/messages?contactId=${selectedContactId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    }
    fetchMessages();
  }, [selectedContactId]);

  // Realtime subscription
  useEffect(() => {
    if (!selectedContactId) return;

    const channel = supabase.channel("messages:broadcast");
    channelRef.current = channel;
    
    channel.on("broadcast", { event: "new_message" }, (payload) => {
      const msg = payload.payload as Message;
      
      // If the message is part of this conversation
      if (
        (msg.receiverId === userId && msg.senderId === selectedContactId) ||
        (msg.senderId === userId && msg.receiverId === selectedContactId)
      ) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    });

    try {
      channel.subscribe((status, err) => {
        if (err) console.error("Realtime subscription error:", err);
      });
    } catch (err) {
      console.error("WebSocket not available or insecure:", err);
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, selectedContactId, supabase]);

  const initMic = async () => {
    if (stream) return stream;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(s);
      setMicError(null);
      return s;
    } catch (err) {
      console.error("Mic error:", err);
      setMicError("Microphone permission denied or not available. Use HTTPS or localhost.");
      return null;
    }
  };

  const handlePointerDown = async (e: React.PointerEvent | React.TouchEvent | React.MouseEvent) => {
    // Only handle left click / main touch
    if ('button' in e && e.button !== 0) return;
    e.preventDefault();
    
    const currentStream = await initMic();
    if (!currentStream) return;

    // Destroy old recorder if any
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }

    try {
      const mr = new MediaRecorder(currentStream);
      chunksRef.current = [];

      mr.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mr.onstop = async () => {
        setIsRecording(false);
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        
        // Skip if too short (e.g. accident tap)
        if (audioBlob.size < 500) return;

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          await sendMessage(base64Audio, "AUDIO");
        };
      };

      mr.start();
      setMediaRecorder(mr);
      setIsRecording(true);
    } catch (err) {
      console.error("MediaRecorder error:", err);
      setMicError("Error starting recording.");
    }
  };

  const handlePointerUp = (e: React.PointerEvent | React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    }
    setIsRecording(false);
  };

  const sendMessage = async (content: string, type: "TEXT" | "AUDIO") => {
    if (!selectedContactId || !content.trim()) return;

    // Optimistic ID
    const optimisticMsg: Message = {
      id: `temp-${Date.now()}`,
      senderId: userId,
      receiverId: selectedContactId,
      content,
      type,
      createdAt: new Date().toISOString(),
      read: false,
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText("");
    
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: selectedContactId,
          type,
          content,
        }),
      });

      if (res.ok) {
        const savedMsg = await res.json();
        
        // Replace optimistic msg with real one
        setMessages((prev) => 
          prev.map((m) => m.id === optimisticMsg.id ? savedMsg : m)
        );

        // Broadcast to recipient
        if (channelRef.current) {
          await channelRef.current.send({
            type: "broadcast",
            event: "new_message",
            payload: savedMsg,
          });
        }
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText, "TEXT");
  };

  return (
    <div className="flex w-full h-full divide-x divide-border/50">
      {/* Sidebar: Contacts */}
      <div className="w-[300px] shrink-0 hidden md:flex flex-col bg-sidebar/30">
        <div className="p-4 border-b border-border/50">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search contacts..." className="pl-9 bg-background/50 border-border/50" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1">
          {contacts.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">No contacts available.</div>
          ) : (
            contacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => setSelectedContactId(contact.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                  selectedContactId === contact.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-accent/50 text-foreground"
                }`}
              >
                <Avatar className="h-10 w-10 border border-border/50 bg-background">
                  <AvatarFallback className="bg-primary/5 text-primary">
                    {contact.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{contact.name}</div>
                  <div className="text-xs text-muted-foreground truncate capitalize">
                    {contact.role.replace("_", " ").toLowerCase()}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-background relative">
        {selectedContact ? (
          <>
            {/* Header */}
            <div className="h-[60px] border-b border-border/50 flex items-center px-4 bg-card/50">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8 border border-border/50">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {selectedContact.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold text-sm">{selectedContact.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    Online
                  </div>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-slate-50/50 dark:bg-zinc-950/20">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                  <Square className="w-12 h-12 mb-4 opacity-20" />
                  <p>No messages yet. Say hello or hold the mic to record.</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderId === userId;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-end gap-2 max-w-[75%]">
                        {!isMine && (
                          <Avatar className="h-6 w-6 mb-1 border border-border/50 shrink-0">
                            <AvatarFallback className="text-[10px]">
                              {selectedContact.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        
                        <div
                          className={`rounded-2xl px-4 py-2 ${
                            isMine
                              ? "bg-primary text-primary-foreground rounded-br-sm"
                              : "bg-white dark:bg-zinc-900 border border-border/50 text-foreground rounded-bl-sm"
                          }`}
                        >
                          {msg.type === "AUDIO" ? (
                            <audio 
                              controls 
                              src={msg.content} 
                              className={`h-10 w-[200px] ${isMine ? "invert brightness-200 hue-rotate-180" : ""}`}
                            />
                          ) : (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 px-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 border-t border-border/50 bg-card">
              {micError && (
                <div className="mb-2 text-xs text-destructive flex items-center gap-1.5 bg-destructive/10 p-2 rounded-md">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {micError}
                </div>
              )}
              <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
                <Input
                  placeholder="Type a message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-background"
                />
                
                {inputText.trim() ? (
                  <Button type="submit" size="icon" className="shrink-0 h-10 w-10 rounded-full">
                    <Send className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="icon"
                    className={`shrink-0 h-10 w-10 rounded-full transition-all duration-200 ${
                      isRecording 
                        ? "bg-destructive hover:bg-destructive/90 scale-110 shadow-lg shadow-destructive/20 animate-pulse" 
                        : "bg-primary hover:bg-primary/90"
                    }`}
                    onMouseDown={handlePointerDown}
                    onMouseUp={handlePointerUp}
                    onMouseLeave={handlePointerUp}
                    onTouchStart={handlePointerDown}
                    onTouchEnd={handlePointerUp}
                    onTouchCancel={handlePointerUp}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    {isRecording ? <Square className="w-4 h-4 fill-current" /> : <Mic className="w-4 h-4" />}
                  </Button>
                )}
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <User className="w-12 h-12 mb-4 opacity-20" />
            <p>Select a contact to start messaging.</p>
          </div>
        )}
      </div>
    </div>
  );
}
