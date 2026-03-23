import React, { useContext, useState , useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../context/userContext";
import { SIDE_MENU_DATA, SIDE_MENU_USER_DATA } from "../../utils/data";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const SideMenu = ({ activeMenu }) => {
  const { user, clearUser } = useContext(UserContext);
  const [sideMenuData, setSideMenuData] = useState([]);
  const navigate = useNavigate();

  const handleClick = (route) => {
    if (route === "logout") {
      handleLogout();
      return;
    }
    navigate(route);
  };

  // const handleLogout = () => {
  //   localStorage.clear();
  //   clearUser();
  //   navigate("/login");
  // };

  const handleLogout = async () => {
    try {
      await axiosInstance.post(API_PATHS.AUTH.LOGOUT);
      clearUser();
      localStorage.clear();
      navigate("/login");
    } catch (error) {
      console.error("failed to logout", error);
    } 
  };

  useEffect(() => {
    if (user) {
      setSideMenuData(user?.role === "admin" ? SIDE_MENU_DATA : SIDE_MENU_USER_DATA)
    }
    return () => {};
  }, [user]);
  
  return (
    <div className="w-64 h-[calc(100vh-61px)] bg-white shadow-md border-r border-gray-200 sticky top-[61px] z-20">
      <div className="flex flex-col items-center justify-center mb-7 pt-5">
        <div className="relative">
          <img
            src={user?.profileImageUrl || ""}
            alt="Profile Image"
            className="w-20 h-20 bg-slate-400 rounded-full object-cover"
          />
          {user?.role === "admin" && (
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-white bg-primary px-3 py-1 rounded-full text-xs font-semibold shadow">
              Admin
            </div>
          )}
        </div>
        <h5 className="text-gray-950 font-medium leading-6 mt-8">{user?.name || ""}</h5>
        <p className="text-sm text-gray-500">{user?.email || ""}</p>
      </div>

      {sideMenuData.map((item, index) => (
        <button
          key={`menu_${index}`}
          className={`w-full flex items-center gap-4 text-[15px] ${activeMenu === item.label
              ? "text-primary bg-blue-50 border-r-4 border-primary"
              : "text-gray-700 hover:bg-gray-50"
            } py-3 px-6 mb-3 cursor-pointer transition-all`}
          onClick={() => handleClick(item.path)}
        >
          <item.icon className="text-xl" />
          {item.label}
        </button>
      ))}
    </div>
  );
};

export default SideMenu;
