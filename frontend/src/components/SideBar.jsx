import { useContext } from 'react'
import { FaHome } from "react-icons/fa";
import { FaBookMedical, FaFaceSmile, FaLeaf, FaLocationDot, FaUserDoctor } from "react-icons/fa6";
import { FiActivity } from "react-icons/fi";
import { IoMdChatboxes } from "react-icons/io";
import { NavLink } from 'react-router-dom';
import { loginContext } from '../contex/logincontext';

const pages = [
  { to: '/', label: 'Home', Icon: FaHome },
  { to: '/companion', label: 'AI Companion', Icon: FaLeaf },
  { to: '/mood', label: 'Mood Journal', Icon: FaFaceSmile },
  { to: '/Education', label: 'vlogs', Icon: FaBookMedical },
  { to: '/Report', label: 'Report', Icon: FaLocationDot },
  { to: '/Activity', label: 'Activity', Icon: FiActivity },
  { to: '/Physchologist', label: 'Psychologist', Icon: FaUserDoctor },
  { to: '/chat', label: 'Chat List', Icon: IoMdChatboxes },
];

const SideBar = () => {
  const { unreadTotal, setTochatlist } = useContext(loginContext);

  return (
    <nav className='flex w-full flex-col gap-2 px-1 pt-10 font-bold sm:px-2 sm:pt-20 lg:px-4'>
      {pages.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={() => to === '/chat' && setTochatlist(true)}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] sm:flex-row sm:gap-2 sm:px-2 sm:text-sm lg:gap-3 lg:px-4 lg:py-3 lg:text-lg ${
              isActive ? 'bg-green-800 text-white' : 'text-gray-900 hover:bg-slate-300'
            }`
          }
        >
          <Icon className='shrink-0 text-lg' />
          <span className='whitespace-nowrap'>{label}</span>
          {to === '/chat' && unreadTotal > 0 && (
            <span className='rounded-full bg-red-600 px-2 text-xs text-white'>{unreadTotal}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default SideBar;
