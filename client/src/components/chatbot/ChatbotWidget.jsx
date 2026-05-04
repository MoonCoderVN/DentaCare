
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageCircle, X, Send, Bot, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import axiosInstance from "@/services/axiosInstance";
import { renderMarkdownText } from "@/utils/renderMarkdownText";

const suggestedQuestions = [
  "Nhổ răng có đau không?",
  "Chi phí niềng răng?",
  "Cần chuẩn bị gì trước khi nhổ răng?",
];

const initialMessages = [
  {
    id: "1",
    role: "assistant",
    content:
      "Xin chào! Tôi là trợ lý AI của DentaCare. Tôi có thể giúp bạn tìm hiểu về các dịch vụ nha khoa, đặt lịch hẹn, hoặc giải đáp các thắc mắc về sức khỏe răng miệng. Bạn cần hỗ trợ gì?",
  },
];

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  const handleSend = async (text) => {
    const messageText = text || input.trim();
    if (!messageText || isTyping) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role: "user", content: messageText },
    ]);
    setInput("");
    setIsTyping(true);

    try {
      // Gọi thật backend RAG — không cần đăng nhập vì widget công khai
      const res = await axiosInstance.post("/chat/public", { message: messageText });
      const answer =
        res.data?.data?.answer ||
        res.data?.answer ||
        "Xin lỗi, tôi chưa nhận được phản hồi.";

      const sources = res.data?.data?.sources || res.data?.sources || [];

      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "assistant", content: answer, sources },
      ]);
    } catch (err) {
      console.error("ChatbotWidget error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "Xin lỗi, tôi đang gặp sự cố kết nối. Vui lòng thử lại hoặc gọi hotline 028-1234-5678.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all hover:scale-105 hover:shadow-xl",
          isOpen && "hidden"
        )}
        aria-label="Mở chat"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat window */}
      <div
        className={cn(
          "fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-48px)] transform transition-all duration-300",
          isOpen
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-4 scale-95 opacity-0"
        )}
      >
        <Card className="flex h-[500px] max-h-[calc(100vh-100px)] flex-col overflow-hidden shadow-2xl">
          {/* Header */}
          <CardHeader className="flex flex-row items-center gap-3 border-b bg-primary px-4 py-3 text-primary-foreground">
            <Avatar className="h-10 w-10 border-2 border-primary-foreground/20">
              <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground">
                <Bot className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-base font-semibold">Trợ Lý AI DentaCare</CardTitle>
              <p className="text-xs text-primary-foreground/70">Luôn sẵn sàng hỗ trợ bạn</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </CardHeader>

          {/* Messages */}
          <CardContent className="flex-1 overflow-hidden p-0">
            <div className="h-full overflow-y-auto scroll-smooth" ref={scrollRef}>
              <div className="flex flex-col gap-4 p-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed",
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "border bg-card text-card-foreground shadow-sm"
                      )}
                    >
                      {renderMarkdownText(message.content)}
                      {message.role === "assistant" && message.sources?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-2">
                          {message.sources.slice(0, 3).map((source, index) => (
                            <Badge key={`${source.knowledgeId || source.title || source.source}-${index}`} variant="secondary" className="text-[10px]">
                              Nguồn: {source.title || source.source || source.category}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl border bg-card px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Đang tìm thông tin...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>

          {/* Suggested questions (chỉ hiện khi ít tin nhắn) */}
          {messages.length <= 2 && (
            <div className="border-t bg-muted/30 px-4 py-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Câu hỏi gợi ý:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    disabled={isTyping}
                    className="rounded-full bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t p-3">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập tin nhắn..."
                className="flex-1"
                disabled={isTyping}
              />
              <Button size="icon" onClick={() => handleSend()} disabled={!input.trim() || isTyping}>
                {isTyping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
