import { useContext } from "react";
import ChatNavbar from "./chatnav";
import Chathome from "../components/chathome";
import Chatlist from "./chatlist";
import { loginContext } from "../contex/logincontext";

const Chat = () => {
  const { tochatlist } = useContext(loginContext);

  return (
    <div>
      <ChatNavbar />
      {tochatlist ? <Chatlist /> : <Chathome />}
    </div>
  );
};

export default Chat;
