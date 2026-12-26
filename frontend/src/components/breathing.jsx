import { useEffect, useRef, useState } from "react";

const PHASES = [
  { label: "Breathe in", seconds: 4, scale: 1 },
  { label: "Hold", seconds: 4, scale: 1 },
  { label: "Breathe out", seconds: 6, scale: 0.55 },
];
const ROUNDS = 6;
const CYCLE = PHASES.reduce((total, phase) => total + phase.seconds, 0);

const Breathing = ({ onClose }) => {
  const [elapsed, setElapsed] = useState(-3); // three seconds to get ready
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const timer = setInterval(() => setElapsed((old) => old + 1), 1000);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const done = elapsed >= CYCLE * ROUNDS;
  let label = "Get comfortable";
  let count = -elapsed;
  let scale = 0.55;
  let seconds = 1;
  if (done) {
    label = "Well done";
    count = "";
  } else if (elapsed >= 0) {
    let left = elapsed % CYCLE;
    const phase = PHASES.find((item) => {
      if (left < item.seconds) return true;
      left -= item.seconds;
      return false;
    });
    ({ label, scale, seconds } = phase);
    count = phase.seconds - left;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Breathing exercise"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-green-950 p-6 text-white"
    >
      <div className="relative flex h-72 w-72 items-center justify-center">
        <div
          className="absolute inset-0 rounded-full bg-green-600 ease-in-out motion-reduce:transition-none"
          style={{ transform: `scale(${scale})`, transitionProperty: "transform", transitionDuration: `${seconds}s` }}
        />
        <div className="relative text-center">
          <p className="text-2xl font-bold" aria-live="polite">{label}</p>
          <p className="text-5xl font-bold" aria-hidden="true">{count}</p>
        </div>
      </div>
      <p className="text-green-100">
        {done ? "Notice how your body feels now." : `Round ${Math.max(1, Math.floor(elapsed / CYCLE) + 1)} of ${ROUNDS}. Stop if you feel dizzy.`}
      </p>
      <button ref={closeRef} onClick={onClose} className="rounded-full bg-white px-6 py-2 font-bold text-green-900">
        {done ? "Finish" : "Stop"}
      </button>
    </div>
  );
};

export default Breathing;
