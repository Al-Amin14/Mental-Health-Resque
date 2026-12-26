import { API_URL } from "../config.js";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowLeft, FaEdit } from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import Avatar from "../components/avatar";
import { loginContext } from "../contex/logincontext";
import { authHeaders, chatSubtitle, chatTitle, myId, timeLabel } from "../utils/chat";

const preview = (chat) => {
  const latest = chat.latestmessage;
  if (!latest) return "No messages yet";
  if (latest.sender?._id === myId()) return "You: " + latest.message;
  if (chat.isgrouphchat && latest.sender) return `${latest.sender.fullname}: ${latest.message}`;
  return latest.message;
};

const ChatList = () => {
  const { socket, chats, setChats, loadChats, activeChatRef, markRead, chatiduser, setChatiduser } =
    useContext(loginContext);
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState("");
  const bottomRef = useRef(null);

  const chat = chats.find((item) => item._id === chatiduser);

  useEffect(() => {
    if (!localStorage.getItem("jwt")) {
      navigate("/login");
      return;
    }
    loadChats();
  }, []);

  // Load the open chat, then keep it up to date
  useEffect(() => {
    setMessages([]);
    setInput("");
    setRenaming(false);
    if (!chatiduser) return;

    let closed = false;
    activeChatRef.current = chatiduser;
    markRead(chatiduser);

    const addMessage = (message) =>
      setMessages((old) => (old.some((item) => item._id === message._id) ? old : [...old, message]));

    const loadMessages = () =>
      fetch(`${API_URL}/${chatiduser}`, { headers: authHeaders() })
        .then((res) => res.json())
        .then((result) => {
          if (!closed && Array.isArray(result)) {
            // Keep anything that arrived while this was loading
            setMessages((old) => [
              ...result,
              ...old.filter((item) => !result.some((saved) => saved._id === item._id)),
            ]);
          }
        })
        .catch(() => !closed && toast.error("Could not load messages"));

    const onMessage = (message) => {
      if (message.chat._id === chatiduser) addMessage(message);
    };

    loadMessages();
    socket?.on("message received", onMessage);
    socket?.on("connect", loadMessages);
    return () => {
      closed = true;
      activeChatRef.current = "";
      socket?.off("message received", onMessage);
      socket?.off("connect", loadMessages);
    };
  }, [chatiduser, socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const chatid = chatiduser;
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/sendmessage`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ content: input, chatid }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      if (activeChatRef.current === chatid) {
        setInput("");
        setMessages((old) => [...old, result]);
      }
      setChats((old) => {
        const current = old.find((item) => item._id === chatid);
        if (!current) return old;
        return [{ ...current, latestmessage: result }, ...old.filter((item) => item !== current)];
      });
    } catch {
      toast.error("Message not sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const renameGroup = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const res = await fetch(`${API_URL}/renameGrouph`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ chatid: chatiduser, name: newName }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setChats((old) =>
        old.map((item) => (item._id === result._id ? { ...item, chatname: result.chatname } : item))
      );
      setRenaming(false);
    } catch {
      toast.error("Could not rename the group");
    }
  };

  return (
    <div className="mx-auto flex h-[75vh] min-h-[420px] max-w-6xl p-3 sm:p-6">
      <div className="flex w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <div className={`${chat ? "hidden md:flex" : "flex"} w-full flex-col border-r border-gray-200 md:w-80 md:shrink-0`}>
          <h2 className="border-b border-gray-200 p-4 text-xl font-bold text-green-900">Chats</h2>
          <ul className="flex-1 overflow-y-auto">
            {chats.length === 0 && (
              <li className="p-6 text-center text-gray-500">No chats yet. Start one from New Chat.</li>
            )}
            {chats.map((item) => (
              <li key={item._id}>
                <button
                  onClick={() => setChatiduser(item._id)}
                  className={`flex w-full items-center gap-3 border-b border-gray-100 p-3 text-left ${
                    item._id === chatiduser
                      ? "bg-green-100"
                      : item.unreadcount > 0
                      ? "bg-green-50 hover:bg-green-100"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <Avatar name={chatTitle(item)} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate text-gray-900 ${item.unreadcount > 0 ? "font-bold" : "font-semibold"}`}>
                        {chatTitle(item)}
                      </span>
                      <span className="shrink-0 text-xs text-gray-500">{timeLabel(item.latestmessage?.createdAt)}</span>
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm ${item.unreadcount > 0 ? "font-semibold text-gray-900" : "text-gray-500"}`}>
                        {preview(item)}
                      </span>
                      {item.unreadcount > 0 && (
                        <span className="shrink-0 rounded-full bg-green-700 px-2 py-0.5 text-xs font-bold text-white">
                          {item.unreadcount} new
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {!chat ? (
          <div className="hidden flex-1 items-center justify-center bg-gray-50 text-gray-500 md:flex">
            Select a chat to read messages
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-3 border-b border-gray-200 p-3">
              <button onClick={() => setChatiduser("")} className="p-2 text-green-900 md:hidden" aria-label="Back to chats">
                <FaArrowLeft />
              </button>
              <Avatar name={chatTitle(chat)} />
              {renaming ? (
                <form onSubmit={renameGroup} className="flex min-w-0 flex-1 gap-2">
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    aria-label="Group name"
                    className="min-w-0 flex-1 rounded-md border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                  <button className="rounded-md bg-green-700 px-3 py-1 text-white hover:bg-green-800">Save</button>
                  <button type="button" onClick={() => setRenaming(false)} className="px-2 text-gray-600">
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-gray-900">{chatTitle(chat)}</p>
                  <p className="text-sm text-gray-500">{chatSubtitle(chat)}</p>
                </div>
              )}
              {chat.isgrouphchat && !renaming && (
                <button
                  onClick={() => {
                    setNewName(chat.chatname);
                    setRenaming(true);
                  }}
                  className="p-2 text-green-900"
                  aria-label="Rename group"
                >
                  <FaEdit />
                </button>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-gray-50 p-4">
              {messages.map((msg) => {
                const mine = msg.sender?._id === myId();
                return (
                  <div
                    key={msg._id}
                    className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                      mine
                        ? "self-end rounded-br-sm bg-green-700 text-white"
                        : "self-start rounded-bl-sm border border-gray-200 bg-white text-gray-900"
                    }`}
                  >
                    {chat.isgrouphchat && !mine && (
                      <p className="text-xs font-bold text-green-800">{msg.sender?.fullname || "Unknown user"}</p>
                    )}
                    <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                    <p className={`text-right text-xs ${mine ? "text-green-100" : "text-gray-500"}`}>{timeLabel(msg.createdAt)}</p>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={sendMessage} className="flex gap-2 border-t border-gray-200 p-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                aria-label="Message"
                className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
              />
              <button
                disabled={!input.trim() || sending}
                aria-label="Send"
                className="rounded-full bg-green-700 px-4 text-white hover:bg-green-800 disabled:opacity-50"
              >
                <IoSend />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;
