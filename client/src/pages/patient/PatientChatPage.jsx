import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Send, Bot, User, Loader2, MessageSquare, Trash2, Sparkles } from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { renderMarkdownText } from "@/utils/renderMarkdownText";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const WELCOME_MESSAGE =
  "Xin chào! Tôi là trợ lý ảo của DentaCare. Tôi có thể giúp bạn tìm hiểu dịch vụ nha khoa, hướng dẫn đặt lịch hẹn hoặc giải đáp thắc mắc về chăm sóc răng miệng. Bạn cần tôi hỗ trợ gì?";

const suggestedQuestions = [
  "Làm thế nào để đặt lịch hẹn?",
  "Giá các dịch vụ là bao nhiêu?",
  "Giờ làm việc của phòng khám?",
  "Địa chỉ phòng khám ở đâu?",
  "Chăm sóc răng miệng đúng cách",
  "Khi nào nên đi khám răng định kỳ?",
];

export default function PatientChatPage() {
  const [messages, setMessages] = useState([{ role: "assistant", content: WELCOME_MESSAGE }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [clearingHistory, setClearingHistory] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (message) => {
    const messageToSend = message || input.trim();
    if (!messageToSend || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: messageToSend }]);
    setLoading(true);

    try {
      const response = await axiosInstance.post("/chat", { message: messageToSend, sessionId });
      const resData = response.data.data || response.data;
      if (!sessionId && resData.sessionId) setSessionId(resData.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: resData.answer || resData.response || "Xin lỗi, tôi chưa nhận được phản hồi phù hợp.",
          sources: resData.sources || [],
        },
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Không thể gửi tin nhắn");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearHistory = async () => {
    setClearingHistory(true);
    try {
      await axiosInstance.delete("/chat/history");
      setMessages([{ role: "assistant", content: WELCOME_MESSAGE }]);
      setSessionId(null);
      toast.success("Đã xóa lịch sử hội thoại");
    } catch (error) {
      console.error("Clear history error:", error);
      toast.error("Không thể xóa lịch sử, vui lòng thử lại sau");
    } finally {
      setClearingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-heading">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">Tư vấn AI</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Trợ lý DentaCare</h1>
          <p className="mt-1 text-muted-foreground">
            Hỏi nhanh về dịch vụ, lịch hẹn và kiến thức chăm sóc răng miệng.
          </p>
        </div>
      </div>

      <div className="grid min-h-0 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex h-[calc(100vh-230px)] min-h-[520px] flex-col overflow-hidden xl:h-[calc(100vh-190px)]">
          <CardHeader className="shrink-0 border-b bg-muted/30">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-base">Trợ lý DentaCare</CardTitle>
                  <CardDescription className="text-xs">Sẵn sàng hỗ trợ thông tin nha khoa</CardDescription>
                </div>
              </div>

              {messages.length > 1 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" disabled={clearingHistory}>
                      {clearingHistory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Xóa lịch sử hội thoại?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Toàn bộ cuộc trò chuyện sẽ bị xóa vĩnh viễn. Bạn có chắc chắn muốn tiếp tục?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Hủy</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearHistory} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Xóa lịch sử
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardHeader>

          <CardContent className="min-h-0 flex-1 p-0">
            <div ref={scrollRef} className="h-full min-h-0 overflow-y-auto overscroll-contain p-4">
              <div className="space-y-3">
                {messages.map((message, index) => (
                  <ChatBubble key={index} message={message} />
                ))}

                {loading && (
                  <div className="flex gap-3">
                    <AvatarIcon role="assistant" />
                    <div className="rounded-2xl bg-muted px-4 py-3">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>

          <div className="shrink-0 border-t bg-background/95 p-4 backdrop-blur-sm">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nhập câu hỏi của bạn..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={loading}
                className="field-input h-11 flex-1"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="btn-primary h-11 w-11 shrink-0 rounded-full p-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="soft-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" />
                Gợi ý câu hỏi
              </CardTitle>
              <CardDescription>Chọn nhanh một chủ đề để bắt đầu.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {suggestedQuestions.map((question) => (
                <button
                  key={question}
                  onClick={() => handleSend(question)}
                  disabled={loading}
                  className="interactive-row w-full gap-2 text-left disabled:opacity-50"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm">{question}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="border-primary/15 bg-primary/5">
            <CardContent className="p-4 text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">Lưu ý</p>
              <p className="mt-1">
                Trợ lý AI chỉ hỗ trợ thông tin tham khảo. Với triệu chứng đau, sưng hoặc chảy máu kéo dài, bạn nên đặt lịch để bác sĩ kiểm tra trực tiếp.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ChatBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <AvatarIcon role={message.role} />
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-5 ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
        }`}
      >
        <div className="whitespace-pre-line break-words">{renderMarkdownText(message.content)}</div>
        {!isUser && message.sources?.length > 0 && <SourceBadges sources={message.sources} />}
      </div>
    </div>
  );
}

function SourceBadges({ sources = [] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-2">
      {sources.slice(0, 3).map((source, index) => (
        <Badge key={`${source.knowledgeId || source.title || source.source}-${index}`} variant="secondary" className="text-[11px]">
          Nguồn: {source.title || source.source || source.category}
        </Badge>
      ))}
    </div>
  );
}

function AvatarIcon({ role }) {
  const isUser = role === "user";
  return (
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isUser ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
      {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
    </div>
  );
}
