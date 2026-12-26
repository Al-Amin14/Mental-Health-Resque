import { API_URL } from "../config.js";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaLeaf } from "react-icons/fa6";
import { IoSend } from "react-icons/io5";
import Breathing from "../components/breathing";
import SupportCard from "../components/supportcard";
import { authHeaders } from "../utils/chat";

const STARTERS = [
  "I feel stressed about my studies",
  "I can't switch my mind off at night",
  "I feel lonely lately",
  "Help me calm down",
];

const Companion = () => {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(localStorage.getItem("aiConsent") === "yes");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [support, setSupport] = useState(false);
  const [error, setError] = useState("");
  const [breathing, setBreathing] = useState(false);
  const bottomRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    if (!localStorage.getItem("jwt")) navigate("/login");
    return () => requestRef.current?.abort();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, error]);

  const ask = async (text) => {
    const question = text.trim();
    if (!question || busy) return;
    const history = [...messages, { role: "user", text: question }];
    setMessages([...history, { role: "ai", text: "" }]);
    setInput("");
    setError("");
    setBusy(true);

    const request = new AbortController();
    requestRef.current = request;
    let answer = "";
    let problem = "";

    const readLine = (line) => {
      if (!line.trim()) return;
      const data = JSON.parse(line);
      if (data.support) setSupport(true);
      if (data.error) problem = data.error;
      if (data.text) {
        answer += data.text;
        setMessages([...history, { role: "ai", text: answer }]);
      }
    };

    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ messages: history }),
        signal: request.signal,
      });
      if (!res.ok) {
        problem = (await res.json()).error;
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop();
          lines.forEach(readLine);
        }
        readLine(buffer);
      }
    } catch {
      problem = "Could not reach Leaf. Please try again.";
    }
    if (request.signal.aborted) return;
    if (problem) {
      setError(problem);
      if (!answer) {
        // Give the message back so it can be sent again
        setMessages(messages);
        setInput(question);
      }
    }
    setBusy(false);
  };

  const agree = () => {
    localStorage.setItem("aiConsent", "yes");
    setAgreed(true);
  };

  if (!agreed) {
    return (
      <div className="mx-auto max-w-xl p-4 sm:p-10">
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <FaLeaf className="text-5xl text-green-700" />
          <h1 className="mt-3 text-2xl font-bold text-green-900">Meet Leaf, your AI companion</h1>
          <p className="mt-2 text-gray-700">A calm place to put your thoughts into words, any time of day.</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-gray-700">
            <li>Leaf is an AI. It can be wrong and does not replace a psychologist.</li>
            <li>Your messages are sent to Google Gemini to get a reply, and Google may review them. Leave out names and private details.</li>
            <li>This app does not save the conversation. It disappears when you leave the page.</li>
          </ul>
          <button onClick={agree} className="mt-6 rounded-md bg-green-700 px-5 py-2 font-semibold text-white hover:bg-green-800">
            I understand, start
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[85vh] min-h-[460px] max-w-3xl p-3 sm:p-6">
      {breathing && <Breathing onClose={() => setBreathing(false)} />}
      <div className="flex w-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <div className="flex items-center gap-3 border-b border-gray-200 p-3">
          <FaLeaf className="shrink-0 text-3xl text-green-700" />
          <div className="min-w-0 flex-1">
            <h1 className="font-bold text-gray-900">Leaf</h1>
            <p className="text-sm text-gray-500">AI companion, not a therapist</p>
          </div>
          <button onClick={() => setBreathing(true)} className="rounded-md bg-green-100 px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-200">
            Breathe
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-gray-50 p-4">
          {messages.length === 0 && (
            <div className="m-auto text-center">
              <p className="text-xl font-bold text-green-900">What's on your mind today?</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {STARTERS.map((text) => (
                  <button
                    key={text}
                    onClick={() => ask(text)}
                    className="rounded-full border border-green-700 bg-white px-4 py-2 text-sm text-green-900 hover:bg-green-50"
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 ${
                msg.role === "user"
                  ? "self-end rounded-br-sm bg-green-700 text-white"
                  : "self-start rounded-bl-sm border border-gray-200 bg-white text-gray-900"
              }`}
            >
              {msg.text || <span className="animate-pulse text-gray-500">Leaf is thinking...</span>}
            </div>
          ))}
          {error && <p role="alert" className="text-center text-sm text-red-700">{error}</p>}
          <div ref={bottomRef} />
        </div>

        {support && (
          <div className="border-t border-gray-200 p-3">
            <SupportCard />
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-2 border-t border-gray-200 p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={2000}
            placeholder="Write to Leaf..."
            aria-label="Message to Leaf"
            className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
          />
          <button disabled={busy || !input.trim()} aria-label="Send" className="rounded-full bg-green-700 px-4 text-white hover:bg-green-800 disabled:opacity-50">
            <IoSend />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Companion;
