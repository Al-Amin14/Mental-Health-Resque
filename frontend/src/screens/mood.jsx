import { API_URL } from "../config.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Breathing from "../components/breathing";
import SupportCard from "../components/supportcard";
import { authHeaders } from "../utils/chat";

const MOODS = [
  { value: 1, face: "😞", label: "Very low" },
  { value: 2, face: "😕", label: "Low" },
  { value: 3, face: "😐", label: "Okay" },
  { value: 4, face: "🙂", label: "Good" },
  { value: 5, face: "😄", label: "Great" },
];
const moodOf = (value) => MOODS[value - 1];

const lastDays = (entries) =>
  Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    // Entries are newest first, so this is the latest mood of that day
    const entry = entries.find((item) => new Date(item.createdAt).toDateString() === date.toDateString());
    return { date, entry };
  });

const Reflection = ({ entry }) => (
  <div className="space-y-3">
    <p className="text-gray-800">{entry.reflection}</p>
    {entry.feelings.length > 0 && (
      <div className="flex flex-wrap gap-2">
        {entry.feelings.map((feeling) => (
          <span key={feeling} className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-900">{feeling}</span>
        ))}
      </div>
    )}
    {entry.steps.length > 0 && (
      <div>
        <p className="font-semibold text-gray-900">Small steps for today</p>
        <ul className="list-disc pl-5 text-gray-800">
          {entry.steps.map((step) => <li key={step}>{step}</li>)}
        </ul>
      </div>
    )}
    {entry.affirmation && <p className="text-lg font-semibold text-green-800">{entry.affirmation}</p>}
  </div>
);

const Mood = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [mood, setMood] = useState(0);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState("");
  const [latest, setLatest] = useState(null);
  const [insight, setInsight] = useState(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [breathing, setBreathing] = useState(false);

  const sharedCount = entries.filter((item) => item.shared).length;

  useEffect(() => {
    if (!localStorage.getItem("jwt")) {
      navigate("/login");
      return;
    }
    fetch(`${API_URL}/ai/journal`, { headers: authHeaders() })
      .then((res) => res.json())
      .then((result) => Array.isArray(result) && setEntries(result))
      .catch(() => toast.error("Could not load your journal"));
  }, []);

  const save = async (shared) => {
    if (!mood) return toast.error("Choose how you feel first");
    if (shared && !text.trim()) return toast.error("Write a few words first");
    setSaving(shared ? "ai" : "private");
    try {
      const res = await fetch(`${API_URL}/ai/journal`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ mood, text, shared }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setEntries((old) => [result.entry, ...old]);
      setLatest(result.entry);
      setMood(0);
      setText("");
      if (result.aiFailed) toast.info("Saved. The AI reflection is not available right now.");
      else toast.success("Saved to your journal");
    } catch (error) {
      toast.error(error.message || "Could not save your entry");
    } finally {
      setSaving("");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    try {
      const res = await fetch(`${API_URL}/ai/journal/${id}`, { method: "DELETE", headers: authHeaders() });
      if (!(await res.json()).success) throw new Error();
      setEntries((old) => old.filter((item) => item._id !== id));
      setLatest((old) => (old?._id === id ? null : old));
    } catch {
      toast.error("Could not delete the entry");
    }
  };

  const getInsight = async () => {
    setLoadingInsight(true);
    try {
      const res = await fetch(`${API_URL}/ai/insight`, { method: "POST", headers: authHeaders() });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setInsight(result);
    } catch (error) {
      toast.error(error.message || "Insights are not available right now");
    } finally {
      setLoadingInsight(false);
    }
  };

  const card = "rounded-xl bg-white p-5 shadow-md";

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-3 sm:p-6">
      {breathing && <Breathing onClose={() => setBreathing(false)} />}

      <section className={card}>
        <h1 className="text-2xl font-bold text-green-900">How are you feeling?</h1>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {MOODS.map((item) => (
            <button
              key={item.value}
              onClick={() => setMood(item.value)}
              aria-pressed={mood === item.value}
              className={`rounded-xl border-2 py-3 text-center ${
                mood === item.value ? "border-green-700 bg-green-100" : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <span className="block text-3xl sm:text-4xl">{item.face}</span>
              <span className="text-xs text-gray-700 sm:text-sm">{item.label}</span>
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          rows={4}
          aria-label="Journal entry"
          placeholder="What happened today? What is on your mind?"
          className="mt-4 w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-green-600"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => save(true)} disabled={!!saving} className="rounded-md bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:opacity-60">
            {saving === "ai" ? "Reflecting..." : "Save with AI reflection"}
          </button>
          <button onClick={() => save(false)} disabled={!!saving} className="rounded-md border border-green-700 px-4 py-2 font-semibold text-green-900 hover:bg-green-50 disabled:opacity-60">
            {saving === "private" ? "Saving..." : "Save without AI"}
          </button>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          AI reflection sends this entry to Google Gemini, and Google may review it. Without AI, it is only saved in this app.
        </p>
      </section>

      {latest?.support && <SupportCard />}
      {latest?.reflection && (
        <section className={card} aria-live="polite">
          <h2 className="mb-3 text-xl font-bold text-green-900">Your reflection</h2>
          <Reflection entry={latest} />
          <button onClick={() => setBreathing(true)} className="mt-4 rounded-md bg-green-100 px-4 py-2 font-semibold text-green-900 hover:bg-green-200">
            Take a breathing break
          </button>
        </section>
      )}

      <section className={card}>
        <h2 className="text-xl font-bold text-green-900">Your last 14 days</h2>
        <div className="mt-3 grid grid-cols-7 gap-2">
          {lastDays(entries).map(({ date, entry }) => (
            <div key={date.toDateString()} className={`rounded-lg py-2 text-center ${entry ? "bg-green-50" : "bg-gray-100"}`}>
              <span className="block h-8 text-2xl" title={entry && moodOf(entry.mood).label}>{entry && moodOf(entry.mood).face}</span>
              <span className="text-xs text-gray-600">{date.getDate()}</span>
            </div>
          ))}
        </div>
        <button onClick={getInsight} disabled={loadingInsight || sharedCount < 3} className="mt-4 rounded-md bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:opacity-50">
          {loadingInsight ? "Looking for patterns..." : "Find my patterns with AI"}
        </button>
        <p className="mt-2 text-sm text-gray-600">
          {sharedCount < 3
            ? `Save ${3 - sharedCount} more with an AI reflection to unlock this.`
            : "Uses only the entries you saved with an AI reflection."}
        </p>
        {insight && (
          <dl className="mt-4 space-y-3" aria-live="polite">
            {[["A pattern", insight.pattern], ["A strength", insight.strength], ["Try this week", insight.experiment]].map(([title, body]) => (
              <div key={title} className="rounded-lg bg-green-50 p-3">
                <dt className="font-bold text-green-900">{title}</dt>
                <dd className="text-gray-800">{body}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold text-green-900">Past entries</h2>
        {entries.length === 0 && <p className="mt-2 text-gray-600">Your entries will appear here.</p>}
        <ul className="divide-y divide-gray-200">
          {entries.map((entry) => (
            <li key={entry._id} className="py-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{moodOf(entry.mood).face}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-600">
                    {new Date(entry.createdAt).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-gray-900">{entry.text || moodOf(entry.mood).label}</p>
                  {entry.reflection && (
                    <details className="mt-1">
                      <summary className="cursor-pointer text-sm font-semibold text-green-800">AI reflection</summary>
                      <div className="mt-2"><Reflection entry={entry} /></div>
                    </details>
                  )}
                </div>
                <button onClick={() => remove(entry._id)} className="text-sm text-red-700 hover:underline">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default Mood;
