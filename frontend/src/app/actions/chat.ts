"use server";

import { getAccessToken } from "@/lib/auth/session";

const BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080/api/v1";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatActionState = {
  messages: ChatMessage[];
  error?: string;
};

export async function sendChatMessage(
  prevState: ChatActionState,
  formData: FormData,
): Promise<ChatActionState> {
  const input = (formData.get("message") as string | null)?.trim();
  if (!input) return prevState;

  const userMsg: ChatMessage = { role: "user", content: input };
  const nextMessages: ChatMessage[] = [...prevState.messages, userMsg];

  try {
    const token = await getAccessToken();
    if (!token) {
      return {
        messages: nextMessages,
        error: "Kamu perlu login untuk berkonsultasi dengan Pandu.",
      };
    }

    const res = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ messages: nextMessages }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      return {
        messages: nextMessages,
        error: err?.error?.message ?? "AI tidak dapat merespons saat ini.",
      };
    }

    const data = await res.json();
    const rawReply = (data.data?.reply as string | undefined) ?? "Maaf, belum ada respons yang dapat diberikan.";
    const assistantMsg: ChatMessage = {
      role: "assistant",
      content: rawReply.replace(/\*+/g, "").trim(),
    };

    return { messages: [...nextMessages, assistantMsg] };
  } catch {
    return {
      messages: nextMessages,
      error: "Koneksi ke server gagal. Coba lagi.",
    };
  }
}
