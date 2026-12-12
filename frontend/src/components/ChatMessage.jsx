
import { Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";

function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`chat-message ${isUser ? "user-message" : "ai-message"}`}>

      <div className="chat-message-avatar">
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>

      <div className="chat-message-content">
        <strong>{isUser ? "You" : "KnowFlow AI"}</strong>

        <div className="markdown-content">
          <ReactMarkdown>
            {message.content || ""}
          </ReactMarkdown>
        </div>
      </div>

    </div>
  );
}

export default ChatMessage;
