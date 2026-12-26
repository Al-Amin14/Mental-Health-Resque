import { API_URL } from "../config.js";
import React, { useContext, useEffect, useState } from "react";
import { loginContext } from "../contex/logincontext";
import { useNavigate } from "react-router-dom";
import { authHeaders } from "../utils/chat";


const reportList = () => {
  const {report,setreport}=useContext(loginContext)
  const {setTochatlist}=useContext(loginContext)
  const navigate=useNavigate()
  const [problem,setProblem]=useState("")
    useEffect(() => {
      if(!localStorage.getItem('jwt')){
        navigate('/login')
        return
      }
      setreport([])
      fetch(`${API_URL}/reports/totalreports`,{headers:authHeaders()}).then(res=>res.json()).then(result=>{
        if(Array.isArray(result)) setreport(result)
        else setProblem(result.error)
      }).catch(()=>setProblem("Could not load reports"))

    }, []);

    const navigating=()=>{
      setTochatlist(true)
      navigate()
      navigate('/chat')
    }

  
  return (
    <div className="max-w-lg mx-auto mt-10">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">reports</h2>
      {problem && <p role="alert" className="text-gray-700">{problem}</p>}
      <ul className="space-y-4">
        {report.map((report) => (
          <li onClick={navigating}
            key={report._id}
            className={`p-4 rounded-lg shadow-md "bg-blue-100 text-blue-800"
            `}
        >
            <div className="flex justify-between items-center">
          <span className="font-medium">{report.condition}</span>
                <span className="text-sm text-gray-500">{
                    report.user?._id==localStorage.getItem('user')?"You":(report.user?.fullname || "Unknown user")
                }</span>
            </div>
          </li>
    ))}
      </ul>
    </div>
  );
};

export default reportList;
