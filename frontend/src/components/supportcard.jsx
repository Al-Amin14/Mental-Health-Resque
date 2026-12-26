import { useNavigate } from "react-router-dom";

const SupportCard = () => {
  const navigate = useNavigate();
  return (
    <div role="alert" className="rounded-xl border-2 border-red-300 bg-red-50 p-4 text-gray-900">
      <p className="font-bold">You deserve support from a real person right now.</p>
      <p className="mt-1">
        If you might be in danger, call your local emergency number now (999 in Bangladesh), or stay with someone you trust.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href="https://findahelpline.com"
          target="_blank"
          rel="noreferrer"
          className="rounded-md bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"
        >
          Find a free helpline
        </a>
        <button
          onClick={() => navigate("/Physchologist")}
          className="rounded-md border border-red-700 px-4 py-2 font-semibold text-red-800 hover:bg-red-100"
        >
          Message a psychologist
        </button>
      </div>
    </div>
  );
};

export default SupportCard;
