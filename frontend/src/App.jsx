import { API_URL } from "./config.js";
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from './components/navbar';

import SideBar from './components/SideBar';
import Home from './screens/home';
import Activity from './screens/activity';
import Physchologist from './screens/physchologist';
import Education from './screens/resourceshub';
import Report from './screens/report';
import LoginPage from './screens/login';
import SignUp from './screens/signup';
import Chat from './screens/chat';
import ChatList from './screens/chatlist'
import { ToastContainer, toast } from 'react-toastify'
import { authHeaders } from './utils/chat'
import { loginContext } from './contex/logincontext';
import NotificationList from './components/notification';
import Allreports from './components/allreports'
import Companion from './screens/companion'
import Mood from './screens/mood'

import io from 'socket.io-client'


function App() {

  const [loged, setLoged] = useState(false);
  const [slideShow, setSlideShow] = useState(true);
  const [tochatlist, setTochatlist] = useState(true);
  const [vlogshome, setVlogshome] = useState(true);
  const [vlogpost, setVlogpost] = useState(false);
  const [myposts, setMyposts] = useState(false);
  const [notification, setNotification] = useState([]);
  const [totalchat, setTotalchat] = useState([]);
  const [notifcounting,setNotifcounting]=useState(0)
  const [chatiduser, setChatiduser] = useState("");
  const [checkAnother, setCheckAnother] = useState(true);
  const [ioresult, setIoresult] = useState("");
  const [socket, setSocket] = useState(null);
  const [report,setreport]=useState([]);
  const [reportNotify,setReportNotify]=useState(0)
 
  const [chats, setChats] = useState([]);
  const activeChatRef = useRef(""); // the chat that is open on screen
  const unreadTotal = chats.reduce((total, chat) => total + (chat.unreadcount || 0), 0);

  const loadChats = () =>
    fetch(`${API_URL}/fetchAllchat`, { headers: authHeaders() })
      .then((res) => res.json())
      .then((result) => {
        if (Array.isArray(result)) {
          setChats(result.map((chat) => (chat._id === activeChatRef.current ? { ...chat, unreadcount: 0 } : chat)));
        }
      })
      .catch((error) => console.log(error));

  const markRead = (chatid) => {
    setChats((old) => old.map((chat) => (chat._id === chatid ? { ...chat, unreadcount: 0 } : chat)));
    fetch(`${API_URL}/readchat`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ chatid }),
    }).catch((error) => console.log(error));
  };

  useEffect(() => {
    if (localStorage.getItem('jwt')) setLoged(true)

    // Another account signed in or out in another tab of this browser
    const onStorage = (e) => {
      if (e.key === null || e.key === 'user') window.location.reload()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, []);

  // Stay connected for as long as the user is signed in
  useEffect(() => {
    if (!loged) return;

    const connection = io(API_URL, { auth: { token: localStorage.getItem('jwt') } });

    connection.on("connect", loadChats);
    connection.on("message received", (message) => {
      const chatid = message.chat._id;
      if (chatid === activeChatRef.current) {
        markRead(chatid);
      } else {
        toast.info(`New message from ${message.sender.fullname}`, { toastId: chatid });
      }
      loadChats();
    });
    connection.on("report found", () => setReportNotify((old) => old + 1));
    setSocket(connection);

    return () => {
      connection.disconnect();
      setSocket(null);
      setChats([]);
      setNotification([]);
      setChatiduser("");
    };
  }, [loged]);

  const toggleing=()=>{
    
    if(slideShow){
      setSlideShow(false)

    }else{
      setSlideShow(true)
    }
  }

  return (
    <BrowserRouter>
      <div>

        <loginContext.Provider value={{chats,setChats,loadChats,markRead,activeChatRef,unreadTotal,reportNotify,setReportNotify,report,setreport,socket, setSocket,ioresult, setIoresult,checkAnother,setCheckAnother,notifcounting,setNotifcounting,loged,setLoged,totalchat,setTotalchat,tochatlist,setTochatlist,vlogshome,setVlogshome,vlogpost,setVlogpost,myposts,setMyposts,notification,setNotification,chatiduser, setChatiduser}} >

        <Navbar toggleing={toggleing} />
        <div className='flex w-[100%] min-h-screen'>
          {
            slideShow &&
          (<div className='w-[20%] bg-slate-200 h-auto flex justify-center items-start'>
            <SideBar  />
          </div>)
          }
            {slideShow ? (<div className='h-auto bg-gray-100 w-[80%] '> <Routes>
              <Route path="/" element={<Home/>} ></Route>
              <Route path="/Activity" element={<Activity/>} ></Route>
              <Route path="/Education" element={<Education/>} ></Route>
              <Route path="/Physchologist" element={<Physchologist/>} ></Route>
              <Route path="/Report" element={<Report/>} ></Route>
              <Route path='/login' element={<LoginPage/>}> </Route>
              <Route path='/signup' element={<SignUp/>}></Route>
              <Route path='/chat' element={<Chat/>}>  </Route>
              <Route path='/chatlist' element={<ChatList/>} ></Route>
              <Route path='/notifications' element={<NotificationList/>} ></Route>
              <Route path='/allreport' element={<Allreports/>} ></Route>
              <Route path='/companion' element={<Companion/>} ></Route>
              <Route path='/mood' element={<Mood/>} ></Route>
            </Routes>
          </div>): (<div className='h-auto bg-gray-100 w-[100%] '> <Routes>
              <Route path="/" element={<Home/>} ></Route>
              <Route path="/Activity" element={<Activity/>} ></Route>
              <Route path="/Education" element={<Education/>} ></Route>
              <Route path="/Physchologist" element={<Physchologist/>} ></Route>
              <Route path="/Report" element={<Report/>} ></Route>
              <Route path='/login' element={<LoginPage/>}> </Route>
              <Route path='/signup' element={<SignUp/>}></Route>
              <Route path='/chat' element={<Chat/>}>  </Route>
              <Route path='/chatlist' element={<ChatList/>} ></Route>
              <Route path='/notifications' element={<NotificationList/>} ></Route>
              <Route path='/allreport' element={<Allreports/>} ></Route>
              <Route path='/companion' element={<Companion/>} ></Route>
              <Route path='/mood' element={<Mood/>} ></Route>
            </Routes>
          </div>)}
            
        </div>
        <ToastContainer theme='dark' position='top-center' autoClose={2000} />
        </loginContext.Provider>
      </div>
    </BrowserRouter>
  )
}

export default App