import React, { useState, useRef, useEffect } from "react";
import { useChat } from "../../context/ChatContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Send, User, Bot, Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";
import { renderMarkdownText } from "../../utils/renderMarkdownText";

const suggestedQuestions = [
  "Làm thế nào để đặt lịch hẹn?",
  "Giá dịch vụ nha khoa là bao nhiêu?",
  "Giờ làm việc của phòng khám?",
];

const ChatWindow = () => {
  const { messages, sendMessage, isLoading } = useChat();
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-primary/5 flex items-center gap-2">
        <Bot className="text-primary h-6 w-6" />
        <div>
          <h3 className="font-bold">Trợ lý Nha khoa AI</h3>
          <p className="text-xs text-slate-500">Tư vấn sức khỏe răng miệng 24/7</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <Bot className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-sm">Chào bạn! Tôi có thể giúp gì cho bạn về vấn đề răng miệng?</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestedQuestions.map((question) => (
                <Button key={question} type="button" variant="outline" size="sm" onClick={() => sendMessage(question)}>
                  {question}
                </Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0", 
              msg.role === "user" ? "bg-primary text-white" : "bg-white border text-slate-500")}>
              {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={cn("max-w-[80%] p-3 rounded-2xl text-sm shadow-sm", 
              msg.role === "user" ? "bg-primary text-white rounded-tr-none" : "bg-white border rounded-tl-none")}>
              <div className="break-words">{renderMarkdownText(msg.content)}</div>
              {msg.role === "assistant" && msg.sources?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-2">
                  {msg.sources.slice(0, 3).map((source, index) => (
                    <Badge key={`${source.knowledgeId || source.title || source.source}-${index}`} variant="secondary" className="text-[10px]">
                      Nguồn: {source.title || source.source || source.category}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center">
              <Bot size={16} className="text-slate-500" />
            </div>
            <div className="bg-white border p-3 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                <span>Đang tìm thông tin...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 border-t bg-white flex gap-2">
        <Input 
          placeholder="Nhập câu hỏi của bạn..." 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" disabled={!input.trim() || isLoading} size="icon">
          <Send size={18} />
        </Button>
      </form>
    </div>
  );
};

export default ChatWindow;
