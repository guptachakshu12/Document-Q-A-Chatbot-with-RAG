
import { useState } from "react";

import {
  MessageSquare,
  Send,
  Bot,
  Sparkles,
  Trash2
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import ChatMessage from "../components/ChatMessage";
import SourceCitation from "../components/SourceCitation";

const API_URL = "http://127.0.0.1:8000";

function Chat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async (e) => {
    e.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion || loading) return;

    setQuestion("");
    setError("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: userQuestion
      }
    ]);

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: userQuestion
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate an answer."
        );
      }

      const answer =
        data.answer ||
        data.response ||
        data.message ||
        "No answer was returned by the AI.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: answer,
          sources: Array.isArray(data.sources)
            ? data.sources
            : []
        }
      ]);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setError("");
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main chat-main">

        <Navbar
          title="AI Assistant"
          subtitle="Ask questions and explore your documents with AI."
        />

        <header className="page-header">

          <div>
            <h3>Chat Workspace</h3>
            <p>Chat with your uploaded documents.</p>
          </div>

          <button
            className="clear-chat-btn"
            onClick={handleClearChat}
            disabled={messages.length === 0 || loading}
            type="button"
          >
            <Trash2 size={16} />
            Clear Chat
          </button>

        </header>

        <section className="chat-container">

          <div className="chat-heading">

            <div className="chat-bot-icon">
              <Bot size={25} />
            </div>

            <div>
              <h3>KnowFlow AI Assistant</h3>

              <span>
                <span className="online-dot"></span>
                Ready to answer your questions
              </span>
            </div>

          </div>

          <div className="chat-messages">

            {messages.length === 0 && (
              <div className="chat-welcome">

                <div className="chat-welcome-icon">
                  <Sparkles size={32} />
                </div>

                <h2>How can I help you today?</h2>

                <p>
                  Ask anything about your uploaded documents.
                  I'll find relevant information and generate answers.
                </p>

                <div className="chat-suggestions">

                  <button
                    type="button"
                    onClick={() =>
                      setQuestion("Summarize my uploaded documents.")
                    }
                  >
                    Summarize my documents
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setQuestion("What are the main topics in my documents?")
                    }
                  >
                    Find main topics
                  </button>

                </div>

              </div>
            )}

            {messages.map((message, index) => (

              <div key={index}>

                <ChatMessage message={message} />

                {/* Deduplicated Sources */}
                {message.role === "assistant" &&
                  message.sources?.length > 0 && (

                    <div className="message-sources">

                      <h4>Sources</h4>

                      <div className="source-citations-list">

                        {[
                          ...new Map(
                            message.sources.map((source) => [
                              `${source.document_id || source.filename || source.name}-${source.page || "unknown"}`,
                              source
                            ])
                          ).values()
                        ].map((source, sourceIndex) => (

                          <SourceCitation
                            key={sourceIndex}
                            source={source}
                          />

                        ))}

                      </div>

                    </div>

                  )}

              </div>

            ))}

            {loading && (
              <div className="chat-message assistant-message">

                <div className="message-avatar">
                  <Bot size={18} />
                </div>

                <div className="message-content">
                  <strong>KnowFlow AI</strong>
                  <p>Thinking... Please wait.</p>
                </div>

              </div>
            )}

            {error && (
              <div className="chat-error">
                {error}
              </div>
            )}

          </div>

          <form
            className="chat-input-area"
            onSubmit={handleSend}
          >

            <div className="chat-input-wrapper">

              <MessageSquare size={19} />

              <input
                type="text"
                placeholder="Ask something about your documents..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={!question.trim() || loading}
                title="Send question"
              >
                <Send size={19} />
              </button>

            </div>

            <p>
              KnowFlow AI generates answers based on available document context.
            </p>

          </form>

        </section>

        <footer className="dashboard-footer">
          KnowFlow AI · Intelligent answers, grounded in your documents.
        </footer>

      </main>

    </div>
  );
}

export default Chat;
