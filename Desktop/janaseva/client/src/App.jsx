
import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("budugu_history")) || [];
    } catch {
      return [];
    }
  });

  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(true);
  const [listening, setListening] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const restartTimerRef = useRef(null);
  const shouldListenRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const baseMessageRef = useRef("");

  const questions = [
    "What government schemes are available?",
    "Am I eligible for any schemes?",
    "What documents are required?",
    "How can I apply for a scheme?"
  ];

  // Save chat history
  useEffect(() => {
    localStorage.setItem("budugu_history", JSON.stringify(messages));
  }, [messages]);

  // Stop speech and recording when component unmounts
  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      window.speechSynthesis?.cancel();
      clearTimeout(silenceTimerRef.current);
      clearTimeout(restartTimerRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  // Text to speech
  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      alert("Speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = language === "Telugu" ? "te-IN" : "en-IN";
    speech.rate = 0.9;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
  }

  // Mute / Unmute
  function toggleMute() {
    if (muted) {
      setMuted(false);
    } else {
      setMuted(true);
      window.speechSynthesis.cancel();
    }
  }

  // Voice input with automatic 2-second silence detection
  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported. Please use Google Chrome.");
      return;
    }

    // Manual stop
    if (shouldListenRef.current) {
      shouldListenRef.current = false;

      clearTimeout(silenceTimerRef.current);
      clearTimeout(restartTimerRef.current);

      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    // Start recording
    shouldListenRef.current = true;
    baseMessageRef.current = message.trim();
    finalTranscriptRef.current = "";

    function createRecognition() {
      if (!shouldListenRef.current) return;

      const recognition = new SpeechRecognition();

      recognition.lang = language === "Telugu" ? "te-IN" : "en-IN";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
      };

      recognition.onresult = (event) => {
        let interimTranscript = "";
        let speechDetected = false;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;

          if (transcript.trim()) {
            speechDetected = true;
          }

          if (result.isFinal) {
            finalTranscriptRef.current += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }

        const completeText = [
          baseMessageRef.current,
          finalTranscriptRef.current.trim(),
          interimTranscript.trim()
        ]
          .filter(Boolean)
          .join(" ");

        setMessage(completeText);

        // Reset timer whenever speech is detected
        if (speechDetected) {
          clearTimeout(silenceTimerRef.current);

          silenceTimerRef.current = setTimeout(() => {
            shouldListenRef.current = false;
            recognitionRef.current?.stop();
          }, 2000);
        }
      };

      recognition.onerror = (event) => {
        console.error("Voice recognition error:", event.error);

        if (
          event.error === "not-allowed" ||
          event.error === "service-not-allowed" ||
          event.error === "audio-capture"
        ) {
          shouldListenRef.current = false;
          clearTimeout(silenceTimerRef.current);
          clearTimeout(restartTimerRef.current);
          setListening(false);
        }
      };

      // Restart if Chrome automatically ends the session
      recognition.onend = () => {
        if (shouldListenRef.current) {
          restartTimerRef.current = setTimeout(() => {
            createRecognition();
          }, 300);
        } else {
          setListening(false);
          clearTimeout(silenceTimerRef.current);
        }
      };

      recognitionRef.current = recognition;

      try {
        recognition.start();
      } catch (error) {
        console.error("Recognition start error:", error);
        shouldListenRef.current = false;
        setListening(false);
      }
    }

    createRecognition();
  }

  // Gemini API
  async function sendMessage(text) {
    if (!text.trim() || loading) return;

    // Stop voice input before sending
    shouldListenRef.current = false;
    clearTimeout(silenceTimerRef.current);
    clearTimeout(restartTimerRef.current);
    recognitionRef.current?.stop();
    setListening(false);

    const userMessage = {
      role: "user",
      text,
      time: new Date().toLocaleString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          lang: language
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.answer || "Request failed");
      }

      const botMessage = {
        role: "bot",
        text: data.answer,
        officialLink: data.officialLink,
        time: new Date().toLocaleString()
      };

      setMessages((prev) => [...prev, botMessage]);

      if (!muted) {
        speakText(data.answer);
      }
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Unable to connect to Budugu. Please try again.",
          time: new Date().toLocaleString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  // Delete history
  function deleteHistory() {
    const confirmed = window.confirm(
      "Are you sure you want to delete all chat history?"
    );

    if (confirmed) {
      setMessages([]);
      localStorage.removeItem("budugu_history");
      setShowHistory(false);
      window.speechSynthesis?.cancel();
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>JanaSeva AI</h1>
        <p>Your Government Schemes Assistant</p>
      </header>

      <main className="welcome">
        <div className="budugu" onClick={() => setIsOpen(true)}>
          <div className="antenna"></div>
          <div className="robot-head">
            <div className="robot-eyes">
              <span></span>
              <span></span>
            </div>
            <div className="robot-mouth"></div>
          </div>
          <div className="orb-glow"></div>
        </div>

        <h2>Hi! I'm Budugu 👋</h2>
        <p>Ask me about Andhra Pradesh government schemes.</p>
        <button onClick={() => setIsOpen(true)}>
          Start Chatting
        </button>
      </main>

      {isOpen && (
        <section className="chat-window">
          <div className="chat-header">
            <div className="chat-profile">
              <div className="mini-budugu">🤖</div>
              <div>
                <h3>Budugu AI</h3>
                <span>● Online Assistant</span>
              </div>
            </div>

            <div className="chat-actions">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option>English</option>
                <option>Telugu</option>
              </select>

              <button
                title="Chat History"
                onClick={() => setShowHistory(!showHistory)}
              >
                🕘
              </button>

              <button
                title={muted ? "Unmute" : "Mute"}
                onClick={toggleMute}
              >
                {muted ? "🔇" : "🔊"}
              </button>

              <button onClick={() => setIsOpen(false)}>
                ✕
              </button>
            </div>
          </div>

          {showHistory ? (
            <div className="history-panel">
              <div className="history-heading">
                <h3>Chat History</h3>
                <button onClick={() => setShowHistory(false)}>
                  Back to Chat
                </button>
              </div>

              {messages.length === 0 ? (
                <p>No chat history available.</p>
              ) : (
                messages.map((item, index) => (
                  <div className="history-item" key={index}>
                    <strong>
                      {item.role === "user" ? "You" : "Budugu"}
                    </strong>
                    <p>{item.text}</p>
                    <small>{item.time || ""}</small>
                  </div>
                ))
              )}

              <button
                className="delete-history"
                onClick={deleteHistory}
              >
                🗑️ Delete All History
              </button>
            </div>
          ) : (
            <>
              <div className="chat-body">
                <div className="bot-message">
                  Hello! I'm Budugu. How can I help you with government schemes?
                  <button
                    className="speak-button"
                    onClick={() =>
                      speakText(
                        "Hello! I'm Budugu. How can I help you with government schemes?"
                      )
                    }
                  >
                    🔊 Speak
                  </button>
                </div>

                {messages.map((item, index) => (
                  <div
                    className={
                      item.role === "user"
                        ? "user-message"
                        : "bot-message"
                    }
                    key={index}
                  >
                    {item.text}

                    {item.role === "bot" && (
                      <button
                        className="speak-button"
                        onClick={() => speakText(item.text)}
                      >
                        🔊 Speak
                      </button>
                    )}

                    {item.officialLink && (
                      <p>
                        <a
                          href={item.officialLink}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Official Website
                        </a>
                      </p>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="bot-message">
                    Budugu is thinking...
                  </div>
                )}

                <p className="suggestion-title">Quick Questions</p>

                {questions.map((question, index) => (
                  <button
                    className="quick-question"
                    key={index}
                    disabled={loading}
                    onClick={() => sendMessage(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>

              <form
                className="chat-input"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(message);
                }}
              >
                <button
                  type="button"
                  className={listening ? "mic-button listening" : "mic-button"}
                  onClick={startVoiceInput}
                  title="Voice Input"
                >
                  {listening ? "🔴" : "🎙️"}
                </button>

                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    listening
                      ? "Listening..."
                      : "Ask Budugu anything..."
                  }
                />

                <button type="submit" disabled={loading}>
                  ➤
                </button>
              </form>
            </>
          )}
        </section>
      )}

      {!isOpen && (
        <button
          className="floating-budugu"
          onClick={() => setIsOpen(true)}
          aria-label="Open Budugu chat"
        >
          🤖
          <span className="online-dot"></span>
        </button>
      )}
    </div>
  );
}

export default App;
