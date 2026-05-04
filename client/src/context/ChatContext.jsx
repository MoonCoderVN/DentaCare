import React, { createContext, useContext, useState } from "react";
import axiosInstance from "../services/axiosInstance";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (content) => {
    setIsLoading(true);
    const userMessage = { role: "user", content, sentAt: new Date() };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await axiosInstance.post("/chat", { message: content });
      const aiMessage = { 
        role: "assistant", 
        content: response.data.data.answer,
        sources: response.data.data.sources || [],
        sentAt: new Date() 
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = { 
        role: "assistant", 
        content: "Xin lỗi, đã có lỗi xảy ra khi kết nối với AI trợ lý.", 
        sentAt: new Date() 
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <ChatContext.Provider value={{ messages, isLoading, sendMessage, clearChat }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
