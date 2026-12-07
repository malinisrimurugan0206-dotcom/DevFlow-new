import { useState } from "react";
import {
  Sparkles,
  Send,
  Bot,
  Copy,
  Trash2,
  Check,
  MessageSquare,
  LoaderCircle
} from "lucide-react";

import { generateAIResponse } from "../services/aiServices";
import { useLanguage } from "../context/LanguageContext";

function formatAIResponse(response) {
  return response.split("\n").map((line, index) => {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      return <div key={index} className="ai-empty-line" />;
    }

    if (
      trimmedLine.startsWith("#") ||
      (trimmedLine.startsWith("**") && trimmedLine.endsWith("**"))
    ) {
      const heading = trimmedLine
        .replace(/^#+\s*/, "")
        .replace(/\*\*/g, "");

      return (
        <h3 key={index} className="ai-response-heading">
          {heading}
        </h3>
      );
    }

    if (/^[-*•]\s/.test(trimmedLine)) {
      return (
        <div key={index} className="ai-bullet">
          <span>•</span>
          <p>{trimmedLine.replace(/^[-*•]\s*/, "")}</p>
        </div>
      );
    }

    if (/^\d+[.)]\s/.test(trimmedLine)) {
      return (
        <div key={index} className="ai-numbered">
          <span>{trimmedLine.match(/^\d+[.)]/)[0]}</span>
          <p>{trimmedLine.replace(/^\d+[.)]\s*/, "")}</p>
        </div>
      );
    }

    return (
      <p key={index} className="ai-response-paragraph">
        {trimmedLine}
      </p>
    );
  });
}

function AI() {
  const { language } = useLanguage();
  const isTamil = language === "Tamil";

  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(response);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError(
        isTamil
          ? "பதிலை நகலெடுக்க முடியவில்லை"
          : "Unable to copy response"
      );
    }
  };

  const handleClear = () => {
    setPrompt("");
    setResponse("");
    setError("");
    setCopied(false);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    try {
      setLoading(true);
      setError("");
      setResponse("");
      setCopied(false);

      const formattedPrompt = `
${prompt}

Please provide the answer in a well-structured format.
Use clear headings, bullet points, and numbered steps.
Include examples wherever useful.
Avoid long continuous paragraphs.
Reply in the same language as the user's question.
`;

      const result = await generateAIResponse(formattedPrompt);
      setResponse(result);
    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "ஏதோ தவறு ஏற்பட்டுள்ளது" : "Something went wrong")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-page">

      {/* AI HERO HEADER */}
      <div className="ai-hero">
        <div className="ai-hero-content">
          <div className="ai-hero-icon">
            <Sparkles size={30} />
          </div>

          <div>
            <span className="ai-eyebrow">
              DEVFLOW INTELLIGENCE
            </span>

            <h1>
              {isTamil ? "AI உதவியாளர்" : "AI Assistant"}
            </h1>

            <p>
              {isTamil
                ? "உங்கள் புத்திசாலித்தனமான திட்ட மேலாண்மை உதவியாளர்"
                : "Your intelligent project management assistant"}
            </p>
          </div>
        </div>

        <div className="ai-status">
          <span className="ai-status-dot"></span>
          {isTamil ? "AI தயாராக உள்ளது" : "AI Ready"}
        </div>
      </div>

      {/* MAIN AI CARD */}
      <div className="ai-main-card">

        <div className="ai-card-heading">
          <div className="ai-bot-icon">
            <Bot size={27} />
          </div>

          <div>
            <h2>
              {isTamil
                ? "DevFlow AI-யிடம் கேளுங்கள்"
                : "Ask DevFlow AI"}
            </h2>

            <p>
              {isTamil
                ? "உங்கள் கேள்விகளுக்கு புத்திசாலித்தனமான பதில்கள்"
                : "Get smart answers for your questions"}
            </p>
          </div>
        </div>

        {/* QUESTION BOX */}
        <div className="ai-input-section">
          <label>
            {isTamil ? "உங்கள் கேள்வி" : "Your Question"}
          </label>

          <div className="ai-textarea-wrapper">
            <MessageSquare size={20} />

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                isTamil
                  ? "திட்டங்கள், பணிகள், Coding பற்றி எதையும் கேளுங்கள்..."
                  : "Ask anything about projects, tasks, coding..."
              }
            />
          </div>

          <div className="ai-input-footer">
            <span>
              {isTamil
                ? "உங்கள் கேள்வியை தெளிவாக எழுதுங்கள்"
                : "Write your question clearly"}
            </span>

            <span>{prompt.length} characters</span>
          </div>
        </div>

        {/* GENERATE BUTTON */}
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="ai-generate-btn"
        >
          {loading ? (
            <LoaderCircle size={20} className="ai-spinner" />
          ) : (
            <Sparkles size={20} />
          )}

          {loading
            ? isTamil
              ? "பதில் உருவாக்கப்படுகிறது..."
              : "Generating Response..."
            : isTamil
              ? "பதிலை உருவாக்கு"
              : "Generate Response"}

          {!loading && <Send size={18} />}
        </button>

        {/* ERROR */}
        {error && (
          <div className="ai-error">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="ai-loading">
            <div className="ai-loading-icon">
              <Bot size={30} />
            </div>

            <h3>
              {isTamil
                ? "DevFlow AI யோசித்துக்கொண்டிருக்கிறது..."
                : "DevFlow AI is thinking..."}
            </h3>

            <p>
              {isTamil
                ? "உங்கள் கேள்விக்கான சிறந்த பதிலை உருவாக்குகிறது"
                : "Preparing the best answer for your question"}
            </p>

            <div className="ai-loading-track">
              <div></div>
            </div>
          </div>
        )}

        {/* AI RESPONSE */}
        {response && (
          <div className="ai-response-card">

            <div className="ai-response-header">
              <div className="ai-response-title">
                <div className="ai-response-icon">
                  <Bot size={25} />
                </div>

                <div>
                  <h3>
                    {isTamil ? "AI பதில்" : "AI Response"}
                  </h3>

                  <p>
                    {isTamil
                      ? "DevFlow AI உருவாக்கிய பதில்"
                      : "Generated by DevFlow AI"}
                  </p>
                </div>
              </div>

              <Sparkles size={24} />
            </div>

            <div className="ai-response-content">
              {formatAIResponse(response)}
            </div>

            <div className="ai-response-footer">
              <span>
                <span className="ai-status-dot"></span>
                {isTamil ? "பதில் உருவாக்கப்பட்டது" : "Response generated"}
              </span>

              <div className="ai-action-buttons">

                <button
                  onClick={handleCopy}
                  className="ai-copy-btn"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}

                  {copied
                    ? isTamil ? "நகலெடுக்கப்பட்டது" : "Copied"
                    : isTamil ? "நகலெடு" : "Copy"}
                </button>

                <button
                  onClick={handleClear}
                  className="ai-clear-btn"
                >
                  <Trash2 size={17} />

                  {isTamil ? "அழி" : "Clear"}
                </button>

              </div>
            </div>

          </div>
        )}

      </div>

      {/* BOTTOM NOTE */}
      {!response && !loading && (
        <div className="ai-bottom-note">
          <Sparkles size={17} />
          <span>
            {isTamil
              ? "DevFlow AI உங்கள் Project மற்றும் Coding கேள்விகளுக்கு உதவ தயாராக உள்ளது."
              : "DevFlow AI is ready to help with your project and coding questions."}
          </span>
        </div>
      )}

    </div>
  );
}

export default AI;