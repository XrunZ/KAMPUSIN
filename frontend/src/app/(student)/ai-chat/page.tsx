import type { Metadata } from "next";
import { ChatWidget } from "@/components/features/chat-widget";

export const metadata: Metadata = {
  title: "Pandu AI",
  description:
    "Asisten AI pemandu kurasi peluang, rekomendasi lomba, beasiswa, dan persiapan berkas mahasiswa.",
};

export default function AiChatPage() {
  return (
    <div className="flex flex-col gap-3 max-w-3xl mx-auto h-[calc(100dvh-135px)] min-h-[440px] max-h-[660px]">
      <div className="shrink-0">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          Konsultasi Bersama Pandu AI
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Tanyakan rekomendasi kompetisi terdekat, kurasi syarat beasiswa, atau informasi kegiatan kampus
        </p>
      </div>

      {/* Full-page chat UI */}
      <div className="relative flex flex-1 min-h-0 flex-col rounded-xl border border-neutral-200/90 bg-white shadow-xs overflow-hidden">
        <ChatWidget fullPage />
      </div>
    </div>
  );
}
