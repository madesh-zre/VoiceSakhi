
import { useEffect, useMemo, useRef, useState } from "react";
import "./index.css";
import "./App.css";

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "");

const examples = [
  "I am a farmer. What schemes can help me?",
  "Enakku scholarship venum",
  "எனக்கு மருத்துவ உதவி வேண்டும்",
  "I need a loan for my street business"
];

const icons = {
  Agriculture: "🌾",
  Healthcare: "🏥",
  "Women and Family": "👩‍👩‍👧",
  Education: "🎓",
  "Employment and Skills": "🛠️",
  "Small Business": "🏪"
};

function App() {
  const [schemes, setSchemes] = useState([]);
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState([]);
  const [language, setLanguage] = useState("en");
  const [responseLanguage, setResponseLanguage] = useState("en");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [backendOnline, setBackendOnline] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  const recognitionRef = useRef(null);
  const mountedRef = useRef(true);
  const audioRef = useRef(null);
  const audioUrlRef = useRef(null);
  const speechRequestRef = useRef(0);

  const tamil = language === "ta";

  useEffect(() => {
    mountedRef.current = true;

    async function loadSchemes() {
      try {
        const response = await fetch(`${API}/api/schemes`);

        if (!response.ok) {
          throw new Error("Could not load schemes");
        }

        const data = await response.json();

        if (!mountedRef.current) return;

        setSchemes(data.schemes || []);
        setBackendOnline(true);
        setError("");
      } catch {
        if (!mountedRef.current) return;

        setBackendOnline(false);
        setError(
          "Backend connection failed. Start VoiceSakhi backend on port 5000."
        );
      }
    }

    function loadVoices() {
      if (!window.speechSynthesis) return;
      setAvailableVoices(window.speechSynthesis.getVoices());
    }

    loadSchemes();
    loadVoices();

    if (window.speechSynthesis) {
      window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    }

    return () => {
      mountedRef.current = false;
      recognitionRef.current?.abort();
      recognitionRef.current = null;

      if (window.speechSynthesis) {
        window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
        window.speechSynthesis.cancel();
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(schemes.map(item => item.category))],
    [schemes]
  );

  const filteredSchemes = useMemo(() => {
    const query = search.toLowerCase().trim();

    return schemes.filter(scheme => {
      const matchesCategory =
        category === "All" || scheme.category === category;

      const searchableText = [
        scheme.name,
        scheme.nameTa,
        scheme.category,
        scheme.description,
        scheme.descriptionTa,
        scheme.benefits,
        scheme.benefitsTa
      ].join(" ").toLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [schemes, search, category]);

  async function askAssistant(event) {
    event?.preventDefault();

    if (!message.trim() || loading) return;

    stopListening();
    stopSpeaking();

    setLoading(true);
    setError("");
    setAnswer("");
    setResults([]);

    try {
      const response = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: message.trim(),
          language: language === "ta" ? "ta" : "en"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed");
      }

      setAnswer(data.answer || "No response received.");
      setResults(data.schemes || []);
      setResponseLanguage(data.language || (language === "ta" ? "ta" : "en"));
    } catch (err) {
      setError(
        err.message ||
        "Unable to contact VoiceSakhi. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  function stopListening() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Recognition may already have stopped.
      }

      recognitionRef.current = null;
    }

    setListening(false);
  }

  function startVoice() {
    if (listening) {
      stopListening();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Microphone speech recognition is not supported in this browser. Try Google Chrome or Microsoft Edge."
      );
      return;
    }

    setError("");

    const recognition = new SpeechRecognition();

    // Tamil uses Tamil recognition. English and Tanglish use English (India).
    recognition.lang = language === "ta" ? "ta-IN" : "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = event => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }

      if (transcript.trim()) {
        setMessage(transcript.trim());
      }
    };

    recognition.onerror = event => {
      setListening(false);
      recognitionRef.current = null;

      if (event.error === "not-allowed") {
        setError("Please allow microphone access in your browser.");
      } else if (event.error === "no-speech") {
        setError("No speech detected. Please try speaking again.");
      } else if (event.error === "network") {
        setError("Speech recognition network error. Check your internet connection.");
      } else if (event.error !== "aborted") {
        setError("Voice recognition failed. Please try again.");
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }

      setListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setError("Unable to start microphone. Please try again.");
    }
  }

  function getBestVoice(lang) {
    const voices = window.speechSynthesis?.getVoices() || availableVoices;

    if (lang === "ta") {
      return (
        voices.find(voice => voice.lang.toLowerCase() === "ta-in") ||
        voices.find(voice => voice.lang.toLowerCase().startsWith("ta")) ||
        null
      );
    }

    return (
      voices.find(voice => voice.lang.toLowerCase() === "en-in") ||
      voices.find(voice => voice.lang.toLowerCase().startsWith("en")) ||
      null
    );
  }

  async function speak(text, lang = responseLanguage) {
    if (!text?.trim()) return;

    stopSpeaking();
    setError("");

    // Tamil audio is generated by the backend with the confirmed gTTS setup.
    if (lang === "ta") {
      const requestId = speechRequestRef.current + 1;
      speechRequestRef.current = requestId;
      setSpeaking(true);

      try {
        const response = await fetch(`${API}/api/tts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text: text.trim(),
            language: "ta"
          })
        });

        if (!response.ok) {
          let message = "Tamil audio generation failed. Please try again.";
          try {
            const data = await response.json();
            message = data.message || message;
          } catch {
            // Keep the default error message if the server response is not JSON.
          }
          throw new Error(message);
        }

        const audioBlob = await response.blob();

        if (requestId !== speechRequestRef.current) return;

        const audioUrl = URL.createObjectURL(audioBlob);
        audioUrlRef.current = audioUrl;

        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        const cleanUpAudio = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
          }

          if (audioUrlRef.current === audioUrl) {
            URL.revokeObjectURL(audioUrl);
            audioUrlRef.current = null;
          }

          setSpeaking(false);
        };

        audio.onended = cleanUpAudio;
        audio.onerror = () => {
          cleanUpAudio();
          setError("Tamil audio could not be played. Please try again.");
        };

        await audio.play();
      } catch (err) {
        if (requestId === speechRequestRef.current) {
          setSpeaking(false);
          setError(err.message || "Unable to generate Tamil audio.");
        }
      }

      return;
    }

    // English continues to use the browser's speech engine.
    if (!("speechSynthesis" in window)) {
      setError("Speech output is not supported in this browser.");
      return;
    }

    const selectedVoice = getBestVoice("en");
    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 0.9;
    speech.pitch = 1;
    speech.volume = 1;

    if (selectedVoice) {
      speech.voice = selectedVoice;
    }

    speech.onstart = () => setSpeaking(true);
    speech.onend = () => setSpeaking(false);

    speech.onerror = event => {
      setSpeaking(false);

      if (!["canceled", "interrupted"].includes(event.error)) {
        setError("Unable to play speech. Please check your device's voice settings.");
      }
    };

    try {
      window.speechSynthesis.speak(speech);
    } catch {
      setSpeaking(false);
      setError("Unable to start speech output.");
    }
  }

  function stopSpeaking() {
    // Invalidate any Tamil audio request that is still being generated.
    speechRequestRef.current += 1;

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = "";
      audioRef.current = null;
    }

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    setSpeaking(false);
  }

  function askExample(example) {
    setMessage(example);
    setError("");
    document.getElementById("assistant-input")?.focus();
  }

  function clearSearch() {
    setSearch("");
    setCategory("All");
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="nav-container">
          <a className="brand" href="#">
            <span className="brand-icon">V</span>
            <span>
              Voice<span className="brand-highlight">Sakhi</span>
            </span>
          </a>

          <div className="nav-right">
            <span className="online">
              <i className={backendOnline ? "status-online" : "status-offline"} />
              {backendOnline ? "Assistant online" : "Connecting..."}
            </span>

            <select
              value={language}
              onChange={e => {
                stopListening();
                stopSpeaking();
                setLanguage(e.target.value);
                setError("");
              }}
              aria-label="Choose language"
              className="language-select"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
              <option value="tl">Tanglish</option>
            </select>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-tag">
            <span>✦</span> YOUR DIGITAL GOVERNMENT GUIDE
          </div>

          <h1>
            {tamil
              ? "அரசு உதவிகள் இனி உங்கள் குரலில்."
              : "Government benefits, made simple."}
          </h1>

          <p>
            {tamil
              ? "உங்கள் மொழியில் பேசுங்கள். உங்களுக்கு பொருத்தமான அரசு திட்டங்களைத் தெரிந்துகொள்ளுங்கள்."
              : "Speak naturally in your own language. Discover government schemes and find the support you need."}
          </p>

          <div className="trust-line">
            <span>✓ Voice-first assistance</span>
            <span>✓ Tamil & English support</span>
            <span>✓ Official source links</span>
          </div>
        </section>

        <section className="assistant-card" id="assistant">
          <div className="assistant-heading">
            <div>
              <div className="eyebrow">✦ VOICE ASSISTANT</div>
              <h2>{tamil ? "எப்படி உதவலாம்?" : "How can I help you?"}</h2>
              <p>
                {tamil
                  ? "உங்கள் கேள்வியைப் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள்."
                  : "Ask about government schemes using your voice or keyboard."}
              </p>
            </div>

            <div className="assistant-avatar">✦</div>
          </div>

          <form onSubmit={askAssistant}>
            <label className="input-label" htmlFor="assistant-input">
              YOUR QUESTION
            </label>

            <textarea
              id="assistant-input"
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder={
                tamil
                  ? "உங்கள் கேள்வியை இங்கே எழுதுங்கள்..."
                  : language === "tl"
                    ? "Example: Enakku scholarship venum..."
                    : "Example: I am a farmer. What schemes can help me?"
              }
              rows={4}
              maxLength={2000}
            />

            <div className="character-count">
              {message.length}/2000 characters
            </div>

            <div className="input-actions">
              <button
                type="button"
                className={`voice-button ${listening ? "recording" : ""}`}
                onClick={startVoice}
                disabled={loading}
              >
                {listening ? "■ Stop listening" : "🎙 Speak"}
              </button>

              <button
                type="submit"
                className="send-button"
                disabled={loading || !message.trim()}
              >
                {loading ? (
                  <>Searching <span className="spinner" /></>
                ) : (
                  <>Ask VoiceSakhi <span>→</span></>
                )}
              </button>
            </div>
          </form>

          <div className="examples">
            <span>TRY ASKING</span>

            <div className="example-list">
              {examples.map((example, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => askExample(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="error-message">
              <span>⚠</span> {error}
            </div>
          )}

          {answer && (
            <div className="answer-box">
              <div className="answer-title">
                <div>
                  <span className="answer-icon">✦</span>
                  <strong>VoiceSakhi's response</strong>
                </div>

                <div className="answer-actions">
                  <button
                    type="button"
                    onClick={() => speak(answer)}
                    className="speak-button"
                    disabled={speaking}
                  >
                    🔊 {speaking ? "Speaking..." : "Listen"}
                  </button>

                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="stop-button"
                  >
                    ■ Stop
                  </button>
                </div>
              </div>

              <p className="answer-text">{answer}</p>

              <div className="response-meta">
                <span>
                  Language: {responseLanguage === "ta" ? "தமிழ்" : "English"}
                </span>
                <span>{results.length} matching schemes</span>
              </div>

              {results.length > 0 && (
                <div className="matched-results">
                  <h3>Matching schemes</h3>

                  <div className="matched-list">
                    {results.map(scheme => (
                      <div className="matched-item" key={scheme.id}>
                        <span className="matched-icon">
                          {icons[scheme.category] || "🏛️"}
                        </span>

                        <div>
                          <strong>{scheme.name}</strong>
                          <span>{scheme.category}</span>
                        </div>

                        <a href={scheme.officialUrl} target="_blank" rel="noreferrer">
                          Official site ↗
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.length === 0 && (
                <p className="notice">
                  No matching schemes were confidently identified.
                  Try explaining your requirement in more detail.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="schemes-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">EXPLORE BENEFITS</div>
              <h2>Discover government schemes</h2>
              <p>
                Explore government support programs available in our database.
              </p>
            </div>

            <div className="count">
              <strong>{schemes.length}</strong> schemes
            </div>
          </div>

          <div className="catalogue-toolbar">
            <div className="search-box">
              <span>⌕</span>

              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search schemes, benefits or categories..."
                aria-label="Search government schemes"
              />

              {search && (
                <button type="button" onClick={() => setSearch("")}>
                  ✕
                </button>
              )}
            </div>

            <button type="button" className="clear-button" onClick={clearSearch}>
              Clear filters
            </button>
          </div>

          <div className="category-filters">
            {categories.map(item => (
              <button
                key={item}
                type="button"
                className={category === item ? "filter active" : "filter"}
                onClick={() => setCategory(item)}
              >
                {item === "All" ? "✦ All schemes" : item}
              </button>
            ))}
          </div>

          <div className="results-summary">
            Showing <strong>{filteredSchemes.length}</strong> of{" "}
            <strong>{schemes.length}</strong> schemes
          </div>

          {schemes.length === 0 ? (
            <div className="empty-state">
              <span>🏛️</span>
              <h3>Loading government schemes</h3>
              <p>Connect to the VoiceSakhi backend to see the schemes.</p>
            </div>
          ) : filteredSchemes.length === 0 ? (
            <div className="empty-state">
              <span>🔎</span>
              <h3>No schemes found</h3>
              <p>Try another search term or category.</p>
              <button type="button" onClick={clearSearch}>
                Show all schemes
              </button>
            </div>
          ) : (
            <div className="scheme-grid">
              {filteredSchemes.map(scheme => (
                <article className="scheme-card" key={scheme.id}>
                  <div className="scheme-top">
                    <div className="scheme-icon">
                      {icons[scheme.category] || "🏛️"}
                    </div>
                    <span className="category">{scheme.category}</span>
                  </div>

                  <h3>{scheme.name}</h3>

                  {scheme.nameTa && (
                    <p className="tamil-name">{scheme.nameTa}</p>
                  )}

                  <p className="scheme-description">{scheme.description}</p>

                  <div className="benefit">
                    <strong>✦ KEY BENEFIT</strong>
                    <span>{scheme.benefits}</span>
                  </div>

                  <div className="scheme-footer">
                    <a href={scheme.officialUrl} target="_blank" rel="noreferrer">
                      Visit official website ↗
                    </a>
                  </div>

                  <div className="verification">
                    <span>✓</span>
                    Last database check: {scheme.lastVerified || "Not specified"}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="disclaimer">
          <div className="disclaimer-icon">ⓘ</div>
          <div>
            <strong>Important information</strong>
            <p>
              VoiceSakhi is an informational prototype. A database check date
              does not mean that current eligibility, benefits or application
              status have been independently verified. Always confirm the
              latest rules with the relevant official government department.
              A scheme match does not guarantee eligibility or approval.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand">
          <span className="brand-icon">V</span>
          <strong>VoiceSakhi</strong>
        </div>

        <span>Technology for accessible public services.</span>
        <span>© 2026 VoiceSakhi</span>
      </footer>
    </div>
  );
}

export default App;
