"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  X,
  Send,
  GraduationCap,
  User,
  Loader2,
  Trash2,
} from "lucide-react";

import {
  sendChatMessage,
  type ChatActionState,
  type ChatMessage,
} from "@/app/actions/chat";
import { cn } from "@/lib/utils/cn";

const initialState: ChatActionState = {
  messages: [
    {
      role: "assistant",
      content:
        "Halo, saya Pandu dari KAMPUSIN. Mau cari info lomba, beasiswa, pelatihan, atau magang?",
    },
  ],
};

function MessageBubble({
  msg,
  compact = false,
}: {
  msg: ChatMessage;
  compact?: boolean;
}) {
  const isUser = msg.role === "user";

  return (
    <div
      className={cn(
        "flex gap-2 text-xs",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full font-bold",
          compact ? "size-5.5 text-[9px]" : "size-6.5 text-[10px]",
          isUser
            ? "bg-neutral-800 text-white"
            : "bg-[#2f5bff] text-white ring-1 ring-blue-400",
        )}
      >
        {isUser ? (
          <User className={compact ? "size-2.5" : "size-3"} />
        ) : (
          <GraduationCap className={compact ? "size-2.5" : "size-3.5"} />
        )}
      </div>

      <div
        className={cn(
          "leading-relaxed whitespace-pre-wrap break-words",
          compact
            ? "max-w-[82%] rounded-xl px-2.5 py-1.5 text-xs"
            : "max-w-[78%] rounded-xl px-3.5 py-2 text-xs",
          isUser
            ? "rounded-br-xs bg-neutral-800 text-white"
            : "rounded-bl-xs bg-neutral-50 text-neutral-800 border border-neutral-200/70 shadow-2xs",
        )}
      >
        {msg.content}
      </div>
    </div>
  );
}

export function ChatWidget({ fullPage = false }: { fullPage?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(sendChatMessage, initialState);
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(initialState.messages);
  const [isSubmitting, startSubmitting] = useTransition();

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const pending = isPending || isSubmitting;

  const [prevServerMessages, setPrevServerMessages] = useState(state.messages);
  if (state.messages !== prevServerMessages) {
    setPrevServerMessages(state.messages);
    if (state.messages.length > 0) {
      setLocalMessages(state.messages);
    }
  }

  // Scroll otomatis ke dasar percakapan
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, pending]);

  // Focus input ketika panel dibuka
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open]);

  // Panel floating bisa ditutup dengan Escape atau klik di luar panel
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const triggerRef = useRef<HTMLButtonElement>(null);

  // Sembunyikan floating widget jika pengguna sudah berada di halaman /ai-chat
  // (mencegah dua UI chat aktif bersamaan — popup dobel)
  if (!fullPage && pathname === "/ai-chat") {
    return null;
  }

  function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || pending) return;

    setLocalMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    const fd = new FormData();
    fd.append("message", trimmed);

    startSubmitting(() => {
      formAction(fd);
    });
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const val = inputRef.current?.value ?? "";
    handleSend(val);
  }

  function clearChat() {
    setLocalMessages(initialState.messages);
  }

  // ================= FULL PAGE MODE (/ai-chat) =================
  if (fullPage) {
    return (
      <div className="flex flex-1 min-h-0 flex-col h-full bg-white">
        {/* Header Compact */}
        <div className="shrink-0 flex items-center justify-between bg-[#081226] px-4 py-2.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-blue-50 text-[#2f5bff]">
              <GraduationCap className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white">
                Pandu AI
              </p>
              <p className="text-[10px] text-white/60">
                Pemandu Peluang &amp; Bimbingan Mahasiswa
              </p>
            </div>
          </div>
          <button
            onClick={clearChat}
            type="button"
            title="Bersihkan percakapan"
            aria-label="Bersihkan percakapan"
            className="flex size-6.5 items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 flex flex-col gap-2.5">
          {localMessages.map((msg, i) => (
            <MessageBubble key={i} msg={msg} />
          ))}

          {pending && (
            <div className="flex gap-2 items-end">
              <div className="shrink-0 size-6 rounded-full bg-[#2f5bff] flex items-center justify-center text-white">
                <GraduationCap className="size-3" />
              </div>
              <div className="rounded-xl rounded-bl-xs bg-neutral-100 border border-neutral-200/70 px-3 py-1.5 flex items-center gap-1.5">
                <Loader2 className="size-3 text-[#2f5bff] animate-spin" />
                <span className="text-[11px] text-neutral-600">
                  Pandu sedang menyusun jawaban…
                </span>
              </div>
            </div>
          )}

          {state.error && !pending && (
            <p className="text-xs text-red-600 text-center px-2">{state.error}</p>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggestion Chips */}
        {localMessages.length <= 1 && (
          <div className="shrink-0 flex gap-1.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {[
              "Lomba sesuai jurusan IT?",
              "Beasiswa aktif & syarat?",
              "Pelatihan bersertifikat?",
              "Program magang MSIB?",
            ].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSend(s)}
                className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:border-neutral-400 hover:text-[#2f5bff] hover:bg-slate-100 cursor-pointer transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <form
          ref={formRef}
          onSubmit={handleFormSubmit}
          className="shrink-0 flex items-center gap-2 border-t border-neutral-200 px-3 sm:px-4 py-2.5 bg-neutral-50/70"
        >
          <input
            ref={inputRef}
            name="message"
            placeholder="Tanyakan lomba, beasiswa, course, atau magang..."
            autoComplete="off"
            disabled={pending}
            className="flex-1 rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-400 disabled:opacity-60 transition-colors"
          />
          <button
            type="submit"
            disabled={pending}
            className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-[#2f5bff] text-white hover:bg-[#1f43d6] transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            {pending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
          </button>
        </form>
      </div>
    );
  }

  // ================= FLOATING WIDGET MODE =================
  return (
    <>
      {/* Floating Trigger Button (Compact size-11) */}
      <button
        ref={triggerRef}
        onClick={() => setOpen((v) => !v)}
        type="button"
        aria-label={open ? "Tutup Pandu AI" : "Buka Pandu AI"}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "fixed bottom-5 right-5 z-40 flex size-11 items-center justify-center rounded-full transition-all cursor-pointer shadow-md hover:scale-105",
          open
            ? "bg-[#2f5bff] text-white"
            : "bg-[#2f5bff] text-white hover:bg-[#1f43d6]",
        )}
      >
        {open ? <X className="size-4.5" aria-hidden="true" /> : <MessageCircle className="size-4.5" aria-hidden="true" />}
      </button>

      {/* Floating Chat Panel (Compact w-[330px] h-[440px]) */}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Percakapan dengan Pandu AI"
          className="fixed bottom-18 right-5 z-40 flex w-[300px] sm:w-[330px] h-[440px] max-h-[calc(100dvh-90px)] flex-col rounded-xl border border-neutral-200 bg-white shadow-xl overflow-hidden animate-in fade-in-50 duration-200"
        >
          {/* Header */}
          <div className="shrink-0 flex items-center justify-between bg-[#081226] px-3.5 py-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-blue-50 text-[#2f5bff]">
                <GraduationCap className="size-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white leading-tight">Pandu AI</p>
                <p className="text-[9px] text-white/60 leading-none">
                  Asisten Mahasiswa
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                type="button"
                title="Bersihkan percakapan"
                aria-label="Bersihkan percakapan"
                className="flex size-6 items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Trash2 className="size-3" />
              </button>
              <button
                onClick={() => setOpen(false)}
                type="button"
                title="Tutup percakapan"
                aria-label="Tutup percakapan"
                className="flex size-6 items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="size-3" />
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col gap-2.5">
            {localMessages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} compact />
            ))}

            {pending && (
              <div className="flex gap-1.5 items-end">
                <div className="shrink-0 size-5.5 rounded-full bg-[#2f5bff] flex items-center justify-center text-white">
                  <GraduationCap className="size-2.5" />
                </div>
                <div className="rounded-xl rounded-bl-xs bg-neutral-100 border border-neutral-200/70 px-2.5 py-1 flex items-center gap-1.5">
                  <Loader2 className="size-2.5 text-[#2f5bff] animate-spin" />
                  <span className="text-[10px] text-neutral-600">Pandu mengetik…</span>
                </div>
              </div>
            )}

            {state.error && !pending && (
              <p className="text-[11px] text-red-600 text-center px-2">{state.error}</p>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick Suggestions */}
          {localMessages.length <= 1 && (
            <div className="shrink-0 flex gap-1 overflow-x-auto px-2.5 pb-1.5 [scrollbar-width:none]">
              {[
                "Lomba jurusan IT?",
                "Beasiswa aktif?",
                "Course sertifikasi?",
                "Magang industri?",
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-700 hover:bg-slate-100 hover:text-[#2f5bff] hover:border-neutral-400 cursor-pointer transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            ref={formRef}
            onSubmit={handleFormSubmit}
            className="shrink-0 flex items-center gap-1.5 border-t border-neutral-200 px-2.5 py-1.5 bg-neutral-50/70"
          >
            <input
              ref={inputRef}
              name="message"
              placeholder="Tanya info peluang…"
              autoComplete="off"
              disabled={pending}
              className="flex-1 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none disabled:opacity-60 transition-colors"
            />
            <button
              type="submit"
              disabled={pending}
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#2f5bff] text-white hover:bg-[#1f43d6] transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
            >
              {pending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Send className="size-3" />
              )}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
