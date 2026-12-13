
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import {
  MessageSquare,
  Send,
  Bot,
  Sparkles,
  Trash2,
  Plus,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import ChatMessage from "../components/ChatMessage";
import SourceCitation from "../components/SourceCitation";

const API_URL = "http://127.0.0.1:8000";

// Group sources belonging to the same document
const groupSourcesByDocument = (sources = []) => {
  const grouped = new Map();

  sources.forEach((source) => {
    const documentKey =
      source.document_id ||
      source.filename ||
      source.name;

    if (!documentKey) return;

    if (!grouped.has(documentKey)) {
      grouped.set(documentKey, {
        ...source,
        pages: []
      });
    }

    const existing = grouped.get(documentKey);
    const page = source.page;

    if (page != null && !existing.pages.includes(page)) {
      existing.pages.push(page);
    }
  });

  return Array.from(grouped.values()).map((source) => ({
    ...source,
    pages: source.pages.sort((a, b) => Number(a) - Number(b))
  }));
};

function Chat() {
  const navigate = useNavigate();

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");

  const [historyOpen, setHistoryOpen] = useState(true);

  // Get JWT token from localStorage
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    return {
      Authorization: `Bearer ${token}`
    };
  }, [navigate]);

  // Handle unauthorized requests
  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  }, [navigate]);

  // Fetch all conversations
  const fetchConversations = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_URL}/chat-history/conversations`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load conversation history.");
      }

      const data = await response.json();

      setConversations(Array.isArray(data) ? data : []);

      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  }, [getAuthHeaders, handleUnauthorized]);

  // Load conversation history when page opens
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Start a new chat
  const handleNewChat = () => {
    if (loading) return;

    setActiveConversationId(null);
    setMessages([]);
    setQuestion("");
    setError("");
  };

  // Load messages from selected conversation
  const handleSelectConversation = async (conversationId) => {
    if (loading) return;

    if (conversationId === activeConversationId) return;

    setLoading(true);
    setError("");
    setQuestion("");

    try {
      const response = await fetch(
        `${API_URL}/chat-history/${conversationId}`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to load conversation."
        );
      }

      // Restore messages and saved PDF citations
      setMessages(
        Array.isArray(data)
          ? data.map((message) => ({
              id: message.id,
              role: message.role,
              content: message.content,
              sources: Array.isArray(message.sources)
                ? message.sources
                : []
            }))
          : []
      );

      setActiveConversationId(conversationId);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Send a question
  const handleSend = async (e) => {
    e.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion || loading) return;

    setQuestion("");
    setError("");

    const temporaryUserMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: userQuestion
    };

    setMessages((previous) => [
      ...previous,
      temporaryUserMessage
    ]);

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          question: userQuestion,
          conversation_id: activeConversationId
        })
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate an answer."
        );
      }

      // Store conversation ID returned by backend
      if (data.conversation_id) {
        setActiveConversationId(data.conversation_id);
      }

      const answer =
        data.answer ||
        data.response ||
        data.message ||
        "No answer was returned by the AI.";

      // Replace temporary question and add AI response
      setMessages((previous) => [
        ...previous.filter(
          (message) => message.id !== temporaryUserMessage.id
        ),
        {
          id: `user-${Date.now()}`,
          role: "user",
          content: userQuestion
        },
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: answer,
          sources: Array.isArray(data.sources)
            ? data.sources
            : []
        }
      ]);

      // Refresh conversation list
      await fetchConversations();

    } catch (err) {
      setMessages((previous) =>
        previous.filter(
          (message) => message.id !== temporaryUserMessage.id
        )
      );

      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  // Delete a conversation from SQLite
  const handleDeleteConversation = async (e, conversationId) => {
    e.stopPropagation();

    if (loading) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/chat-history/${conversationId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to delete conversation."
        );
      }

      setConversations((previous) =>
        previous.filter(
          (conversation) => conversation.id !== conversationId
        )
      );

      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([]);
        setQuestion("");
      }

      setError("");

    } catch (err) {
      setError(err.message);
    }
  };

  // Delete currently selected chat
  const handleClearChat = async () => {
    if (!activeConversationId || loading) {
      handleNewChat();
      return;
    }

    const confirmed = window.confirm(
      "Delete this conversation permanently?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/chat-history/${activeConversationId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to delete conversation."
        );
      }

      setConversations((previous) =>
        previous.filter(
          (conversation) =>
            conversation.id !== activeConversationId
        )
      );

      setActiveConversationId(null);
      setMessages([]);
      setQuestion("");
      setError("");

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main chat-main">

        <Navbar
          title="AI Assistant"
          subtitle="Ask questions and explore your documents with AI."
        />

        <section className="chat-container">

          {/* Conversation History Panel */}
          <aside
            className={`chat-history-panel ${
              historyOpen ? "" : "history-collapsed"
            }`}
          >

            <div className="history-header">
              <h3>Conversations</h3>

              <button
                type="button"
                className="history-toggle-btn"
                onClick={() => setHistoryOpen(false)}
                title="Close history"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>

            {/* New Chat Button */}
            <button
              type="button"
              className="new-chat-btn"
              onClick={handleNewChat}
              disabled={loading}
            >
              <Plus size={18} />
              New Chat
            </button>

            {/* Saved Conversations */}
            <div className="conversation-list">

              {historyLoading ? (
                <p className="history-empty">
                  Loading conversations...
                </p>
              ) : conversations.length === 0 ? (
                <p className="history-empty">
                  No conversations yet.
                </p>
              ) : (

                conversations.map((conversation) => (

                  <div
                    key={conversation.id}
                    className={`conversation-item ${
                      activeConversationId === conversation.id
                        ? "active-conversation"
                        : ""
                    }`}
                    onClick={() =>
                      handleSelectConversation(conversation.id)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectConversation(conversation.id);
                      }
                    }}
                  >

                    <MessageSquare size={17} />

                    <div className="conversation-details">

                      <span className="conversation-title">
                        {conversation.title || "New Conversation"}
                      </span>

                      <span className="conversation-date">
                        {conversation.created_at
                          ? new Date(
                              conversation.created_at
                            ).toLocaleDateString()
                          : ""}
                      </span>

                    </div>

                    {/* Delete Individual Conversation */}
                    <button
                      type="button"
                      className="delete-conversation-btn"
                      title="Delete conversation"
                      onClick={(e) =>
                        handleDeleteConversation(
                          e,
                          conversation.id
                        )
                      }
                      disabled={loading}
                    >
                      <Trash2 size={15} />
                    </button>

                  </div>

                ))

              )}

            </div>
          </aside>

          {/* Main Chat Area */}
          <div className="chat-workspace">

            {!historyOpen && (
              <button
                className="history-open-btn"
                type="button"
                onClick={() => setHistoryOpen(true)}
                title="Open history"
              >
                <PanelLeftOpen size={19} />
              </button>
            )}

            {/* Assistant Header */}
            <div className="chat-heading">

              <div className="chat-assistant-info">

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

              <button
                className="clear-chat-btn"
                onClick={handleClearChat}
                disabled={messages.length === 0 || loading}
                type="button"
              >
                <Trash2 size={16} />
                Delete Chat
              </button>

            </div>

            {/* Chat Messages */}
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
                        setQuestion(
                          "Summarize my uploaded documents."
                        )
                      }
                    >
                      Summarize my documents
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setQuestion(
                          "What are the main topics in my documents?"
                        )
                      }
                    >
                      Find main topics
                    </button>

                  </div>

                </div>

              )}

              {/* Conversation Messages */}
              {messages.map((message, index) => (

                <div key={message.id || index}>

                  <ChatMessage message={message} />

                  {/* PDF Sources */}
                  {message.role === "assistant" &&
                    message.sources?.length > 0 && (

                      <div className="message-sources">

                        <h4>Sources</h4>

                        <div className="source-citations-list">

                          {groupSourcesByDocument(
                            message.sources
                          ).map((source) => (

                            <SourceCitation
                              key={
                                source.document_id ||
                                source.filename ||
                                source.name
                              }
                              source={source}
                            />

                          ))}

                        </div>

                      </div>

                    )}

                </div>

              ))}

              {/* Loading Indicator */}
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

              {/* Error Message */}
              {error && (
                <div className="chat-error">
                  {error}
                </div>
              )}

            </div>

            {/* Chat Input */}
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
                  onChange={(e) =>
                    setQuestion(e.target.value)
                  }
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

          </div>
        </section>

        <footer className="dashboard-footer">
          KnowFlow AI · Intelligent answers, grounded in your documents.
        </footer>

      </main>
    </div>
  );
}

export default Chat;
