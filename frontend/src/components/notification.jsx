import { API_URL } from "../config.js";
import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginContext } from "../contex/logincontext";
import { authHeaders, timeLabel } from "../utils/chat";

const NotificationList = () => {
  const { notification, setNotification, setTochatlist, setChatiduser, unreadTotal } = useContext(loginContext);
  const navigate = useNavigate();

  // Runs again when a new message changes the unread total
  useEffect(() => {
    if (!localStorage.getItem("jwt")) {
      navigate("/login");
      return;
    }
    fetch(`${API_URL}/notifying/allnotification`, { headers: authHeaders() })
      .then((res) => res.json())
      .then((result) => {
        if (Array.isArray(result)) setNotification(result);
      })
      .catch((error) => console.log(error));
  }, [unreadTotal]);

  const openChat = (chatid) => {
    setChatiduser(chatid);
    setTochatlist(true);
    navigate("/chat");
  };

  return (
    <div className="mx-auto mt-10 max-w-lg p-3">
      <h2 className="mb-4 text-2xl font-semibold text-gray-800">Notifications</h2>
      {notification.length === 0 && <p className="text-gray-500">No notifications yet.</p>}
      <ul className="space-y-3">
        {notification.map((item) => (
          <li key={item._id}>
            <button onClick={() => openChat(item.chat)} className="w-full rounded-lg bg-white p-4 text-left shadow-md hover:bg-green-50">
              <span className="flex justify-between gap-3">
                <span className="font-semibold text-gray-900">{item.sender?.fullname || "Unknown user"}</span>
                <span className="text-sm text-gray-500">{timeLabel(item.updatedAt)}</span>
              </span>
              <span className="block truncate text-gray-600">{item.content}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NotificationList;
