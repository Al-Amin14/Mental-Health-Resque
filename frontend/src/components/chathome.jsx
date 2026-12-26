import { API_URL } from "../config.js";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ImCross } from "react-icons/im";
import Avatar from "./avatar";
import { loginContext } from "../contex/logincontext";
import { authHeaders, myId } from "../utils/chat";

const ChatHome = () => {
  const navigate = useNavigate();
  const { setTochatlist, setChatiduser } = useContext(loginContext);
  const [search, setSearch] = useState("");
  const [allusers, setAllusers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [groupName, setGroupName] = useState("");

  const isGroup = selected.length >= 2;

  useEffect(() => {
    if (!localStorage.getItem("jwt")) {
      navigate("/login");
      return;
    }
    fetch(`${API_URL}/usersDetails`, { headers: authHeaders() })
      .then((res) => res.json())
      .then((result) => {
        if (Array.isArray(result)) setAllusers(result.filter((user) => user._id !== myId()));
      })
      .catch(() => toast.error("Could not load users"));
  }, []);

  const toggleUser = (user) =>
    setSelected((old) =>
      old.some((item) => item._id === user._id) ? old.filter((item) => item._id !== user._id) : [...old, user]
    );

  const startChat = async () => {
    if (isGroup && !groupName.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    const ids = selected.map((user) => user._id);
    try {
      const res = await fetch(`${API_URL}/${isGroup ? "createGrouphs" : "accessChat"}`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(isGroup ? { users: JSON.stringify(ids), name: groupName.trim() } : { userid: ids[0] }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setChatiduser(result._id);
      setTochatlist(true);
    } catch {
      toast.error("Could not start the chat");
    }
  };

  return (
    <div className="mx-auto max-w-xl p-4 sm:p-6">
      <h2 className="text-xl font-bold text-green-900">Start a new chat</h2>
      <p className="mb-4 text-gray-600">Choose one person, or several for a group.</p>

      {selected.length > 0 && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3">
          <div className="flex flex-wrap gap-2">
            {selected.map((user) => (
              <span key={user._id} className="flex items-center gap-2 rounded-full bg-green-700 px-3 py-1 text-sm text-white">
                {user.fullname}
                <button onClick={() => toggleUser(user)} aria-label={`Remove ${user.fullname}`}>
                  <ImCross className="text-xs" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            {isGroup && (
              <input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Group name"
                className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
              />
            )}
            <button onClick={startChat} className="rounded-md bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800">
              {isGroup ? "Create group" : "Start chat"}
            </button>
          </div>
        </div>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name..."
        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
      />
      <ul className="mt-4 divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white">
        {allusers
          .filter((user) => user.fullname.toLowerCase().includes(search.toLowerCase()))
          .map((user) => {
            const picked = selected.some((item) => item._id === user._id);
            return (
              <li key={user._id}>
                <button
                  onClick={() => toggleUser(user)}
                  className={`flex w-full items-center gap-3 p-3 text-left ${picked ? "bg-green-50" : "hover:bg-gray-50"}`}
                >
                  <Avatar name={user.fullname} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-gray-900">{user.fullname}</span>
                    <span className="text-sm text-gray-500">{user.role}</span>
                  </span>
                  <span className="text-sm font-semibold text-green-800">{picked ? "Selected" : "Select"}</span>
                </button>
              </li>
            );
          })}
      </ul>
    </div>
  );
};

export default ChatHome;
