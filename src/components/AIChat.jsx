
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Bot,
  Send,
  Sparkles,
  X,
  ShoppingBag,
  RotateCcw,
  MessageCircle,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import { sendAIMessage } from '../services/aiService';

const suggestions = [
  'Rekomendasikan produk terbaik',
  'Cari produk sesuai budget saya',
  'Bandingkan dua produk',
  'Jelaskan spesifikasi produk',
];

const welcomeMessage = {
  role: 'assistant',
  content:
    'Halo! Saya NEXORA AI Assistant. 👋\n\nSaya siap membantu menemukan produk teknologi yang sesuai dengan kebutuhan dan budget kamu.',
};

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([welcomeMessage]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const sendMessage = async (text = message) => {
    const question = text.trim();

    if (!question || loading) return;

    const conversation = [
      ...messages,
      {
        role: 'user',
        content: question,
      },
    ];

    setMessages(conversation);
    setMessage('');
    setLoading(true);

    try {
      const reply = await sendAIMessage(conversation);

      setMessages([
        ...conversation,
        {
          role: 'assistant',
          content: reply,
        },
      ]);
    } catch (error) {
      console.error('AI Assistant Error:', error);

      setMessages([
        ...conversation,
        {
          role: 'assistant',
          content:
            'Maaf, AI Assistant belum dapat memproses permintaan kamu. Silakan coba beberapa saat lagi.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    if (loading) return;

    setMessages([welcomeMessage]);
    setMessage('');
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open NEXORA AI Assistant"
          className="group fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-4 text-white shadow-[0_8px_30px_rgba(37,99,235,0.3)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(37,99,235,0.4)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition group-hover:rotate-12">
            <Sparkles size={19} />
          </span>

          <span className="text-sm font-bold tracking-wide">
            NEXORA AI
          </span>

          <ArrowUpRight
            size={16}
            className="opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[650px] max-h-[85vh] w-[420px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-[26px] border border-gray-200/80 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.22)] animate-in fade-in slide-in-from-bottom-3 duration-300">

          {/* HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 px-5 py-5 text-white">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-indigo-400/20" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-sm">
                  <Bot size={27} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold tracking-tight sm:text-lg">
                    NEXORA AI Assistant
                  </h3>

                  <div className="mt-1 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]" />
                    <p className="truncate text-xs text-blue-100">
                      Your personal shopping assistant
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={resetChat}
                  disabled={loading}
                  title="New conversation"
                  aria-label="New conversation"
                  className="rounded-xl p-2.5 text-white/90 transition hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw size={18} />
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="rounded-xl p-2.5 text-white/90 transition hover:bg-white/15 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="relative mt-4 flex items-center gap-2 border-t border-white/15 pt-3">
              <Sparkles size={13} className="text-blue-200" />
              <span className="text-[11px] font-medium tracking-wide text-blue-100">
                SMARTER SHOPPING STARTS HERE
              </span>
            </div>
          </div>

          {/* CHAT CONTENT */}
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#f7f9fc] p-4 sm:p-5">

            {/* CHAT LABEL */}
            <div className="flex items-center justify-center gap-2">
              <div className="h-px flex-1 bg-gray-200" />
              <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-400 shadow-sm">
                <ShoppingBag size={12} />
                NEXORA Shopping Assistant
              </div>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* MESSAGES */}
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                {item.role === 'assistant' && (
                  <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <Bot size={17} />
                  </div>
                )}

                <div
                  className={`max-w-[84%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                    item.role === 'user'
                      ? 'rounded-br-md bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-600/10'
                      : 'rounded-bl-md border border-gray-100 bg-white text-gray-700 shadow-[0_3px_12px_rgba(15,23,42,0.04)]'
                  }`}
                >
                  {item.role === 'assistant' && (
                    <>
                      <div className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-2.5 font-bold text-blue-700">
                        <Sparkles size={15} />
                        <span>NEXORA AI</span>
                        <span className="ml-auto rounded-md bg-blue-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-600">
                          Assistant
                        </span>
                      </div>

                      <div className="break-words text-[13px] leading-7 text-gray-700 [&_p]:mb-3 [&_p:last-child]:mb-0 [&_strong]:font-bold [&_strong]:text-gray-900 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_h1]:mb-2 [&_h1]:font-bold [&_h1]:text-gray-900 [&_h2]:mb-2 [&_h2]:font-bold [&_h2]:text-gray-900 [&_h3]:mb-2 [&_h3]:font-bold [&_h3]:text-gray-900">
                        <ReactMarkdown>
                          {item.content}
                        </ReactMarkdown>
                      </div>
                    </>
                  )}

                  {item.role === 'user' && (
                    <div className="whitespace-pre-line break-words text-[13px] leading-6">
                      {item.content}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* TYPING INDICATOR */}
            {loading && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Bot size={17} />
                </div>

                <div className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-gray-100 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500" />
                  </div>

                  <span className="text-xs font-medium text-gray-400">
                    NEXORA AI sedang mengetik...
                  </span>
                </div>
              </div>
            )}

            {/* SUGGESTED QUESTIONS */}
            {messages.length === 1 && (
              <div className="mt-1">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Zap size={15} />
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-wide text-gray-700">
                      COBA TANYAKAN
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Pilih topik untuk memulai percakapan
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {suggestions.map((item, index) => (
                    <button
                      key={item}
                      onClick={() => sendMessage(item)}
                      disabled={loading}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-gray-200/80 bg-white px-4 py-3.5 text-left text-[12px] font-medium text-gray-600 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-400 transition group-hover:bg-blue-100 group-hover:text-blue-600">
                          {index === 0 && <Sparkles size={14} />}
                          {index === 1 && <ShoppingBag size={14} />}
                          {index === 2 && <MessageCircle size={14} />}
                          {index === 3 && <Bot size={14} />}
                        </span>

                        {item}
                      </span>

                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-gray-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* MESSAGE INPUT */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-gray-100 bg-white p-4"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-[#f8fafc] p-1.5 transition focus-within:border-blue-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tanyakan sesuatu..."
                disabled={loading}
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!message.trim() || loading}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                <Send size={18} />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
              <Sparkles size={11} className="text-blue-400" />
              Powered by NEXORA AI Shopping Assistant
            </div>
          </form>
        </div>
      )}
    </>
  );
}
