import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Send, Bot, User, Loader2, MessageSquare, Trash2 } from "lucide-react";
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

const suggestedQuestions = [
  "Làm thế nào để đặt lịch hẹn?",
  "Giá các dịch vụ là bao nhiêu?",
  "Giờ làm việc của phòng khám?",
  "Địa chỉ phòng khám ở đâu?",
  "Chăm sóc răng miệng đúng cách"
];

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Xin chào! Tôi là trợ lý ảo của DentaCare. Tôi có thể giúp bạn tìm hiểu về các dịch vụ nha khoa, hướng dẫn đặt lịch hẹn, hoặc giải đáp các thắc mắc về chăm sóc răng miệng. Bạn cần tôi hỗ trợ gì?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [clearingHistory, setClearingHistory] = useState(false);
  const scrollRef = useRef(null);

  // Scroll to bottom inside the messages area
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (message) => {
    const messageToSend = message || input.trim();
    if (!messageToSend) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: messageToSend }]);
    setLoading(true);

    try {
      const response = await axiosInstance.post("/chat", { message: messageToSend, sessionId });
      const resData = response.data.data || response.data;
      if (!sessionId && resData.sessionId) setSessionId(resData.sessionId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: resData.answer || resData.response || "Xin lỗi, không nhận được phản hồi." }
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Không thể gửi tin nhắn");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau." }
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
      setMessages([
        {
          role: "assistant",
          content:
            "Xin chào! Tôi là trợ lý ảo của DentaCare. Tôi có thể giúp bạn tìm hiểu về các dịch vụ nha khoa, hướng dẫn đặt lịch hẹn, hoặc giải đáp các thắc mắc về chăm sóc răng miệng. Bạn cần tôi hỗ trợ gì?"
        }
      ]);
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
      <div>
        <h1 className="text-2xl font-bold">Tư vấn trực tuyến</h1>
        <p className="text-muted-foreground">Hỏi đáp với trợ lý ảo về các vấn đề nha khoa</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4 items-start">

        {/* ── Chat window (3 cols) — fixed height, internal scroll ── */}
        <Card className="lg:col-span-3 flex flex-col" style={{ height: "calc(100vh - 220px)" }}>
          {/* Header */}
          <CardHeader className="border-b shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Trợ lý DentaCare</CardTitle>
                  <CardDescription className="text-xs">Luôn sẵn sàng hỗ trợ bạn</CardDescription>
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

          {/* Messages — scrolls inside the card */}
          <CardContent className="flex-1 p-0 overflow-hidden">
            <div
              ref={scrollRef}
              className="h-full overflow-y-auto p-4"
            >
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div key={index} className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full shrink-0 ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      {message.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={`rounded-lg px-4 py-2 max-w-[80%] ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      <p className="text-sm whitespace-pre-wrap">{renderMarkdownText(message.content)}</p>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="rounded-lg bg-muted px-4 py-3">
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

          {/* Input — always at bottom of card */}
          <div className="border-t p-4 shrink-0">
            <div className="flex gap-2">
              <Input
                placeholder="Nhập tin nhắn..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={loading}
              />
              <Button onClick={() => handleSend()} disabled={loading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* ── Suggested Questions (1 col) ── */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Câu hỏi gợi ý
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {suggestedQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="w-full justify-start text-left h-auto py-2 px-3 whitespace-normal break-words"
                onClick={() => handleSend(question)}
                disabled={loading}
              >
                <span className="text-xs">{question}</span>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
