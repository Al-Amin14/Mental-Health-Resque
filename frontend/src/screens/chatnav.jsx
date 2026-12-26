import { useContext } from "react";
import { loginContext } from "../contex/logincontext";

const ChatNavbar = () => {
  const { tochatlist, setTochatlist, unreadTotal } = useContext(loginContext);

  const tab = (active) =>
    `rounded-lg px-5 py-2 font-bold ${active ? "bg-white text-green-900" : "text-white hover:bg-green-800"}`;

  return (
    <nav className="flex justify-center gap-3 bg-green-900 p-3">
      <button onClick={() => setTochatlist(true)} className={tab(tochatlist)}>
        Chat List
        {unreadTotal > 0 && (
          <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">{unreadTotal}</span>
        )}
      </button>
      <button onClick={() => setTochatlist(false)} className={tab(!tochatlist)}>
        New Chat
      </button>
    </nav>
  );
};

export default ChatNavbar;
