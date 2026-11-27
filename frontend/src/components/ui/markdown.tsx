import ReactMarkdown from "react-markdown";

/**
 * Render teks Markdown dari deskripsi peluang yang ditulis admin.
 * react-markdown meng-escape HTML mentah secara default, jadi tidak ada
 * dangerouslySetInnerHTML dan tidak ada jalur XSS dari isi deskripsi.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed text-neutral-700">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h3 className="mt-2 text-base font-bold text-neutral-900">{children}</h3>
          ),
          h2: ({ children }) => (
            <h3 className="mt-2 text-base font-bold text-neutral-900">{children}</h3>
          ),
          h3: ({ children }) => (
            <h4 className="mt-1 text-sm font-bold text-neutral-900">{children}</h4>
          ),
          p: ({ children }) => <p>{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc space-y-1 pl-5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1 pl-5">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-neutral-900">{children}</strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#2f5bff] underline underline-offset-2 hover:text-[#1f43d6]"
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-xs text-neutral-800">
              {children}
            </code>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-neutral-300 pl-3 italic text-neutral-600">
              {children}
            </blockquote>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
