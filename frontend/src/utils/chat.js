export const myId = () => localStorage.getItem("user");

export const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + localStorage.getItem("jwt"),
});

// The other person in a one-to-one chat
export const otherUser = (chat) =>
  (chat?.users || []).find((user) => user && user._id !== myId());

export const chatTitle = (chat) => {
  if (!chat) return "";
  if (chat.isgrouphchat) return chat.chatname || "Group chat";
  return otherUser(chat)?.fullname || "Unknown user";
};

export const chatSubtitle = (chat) => {
  if (!chat) return "";
  if (chat.isgrouphchat) return `Group, ${chat.users.length} members`;
  return otherUser(chat)?.role || "";
};

export const timeLabel = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const today = date.toDateString() === new Date().toDateString();
  return today
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" });
};
