import { LogOut, Mail, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate("/");
  };
  return (
    <div className="page profile-page">
      <div className="profile-card">
        <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
        <h1>{user?.name}</h1>
        <p><Mail size={16} /> {user?.email}</p>
        <p><Shield size={16} /> {user?.role} account</p>
        <button className="button danger" onClick={signOut}><LogOut size={17} /> Log out</button>
      </div>
    </div>
  );
}
