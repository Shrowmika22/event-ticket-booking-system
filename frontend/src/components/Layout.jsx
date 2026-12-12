import { CalendarDays, LogIn, LogOut, Ticket, User } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header className="nav">
        <Link className="brand" to="/"><CalendarDays size={22} /> Evently</Link>
        <nav>
          <NavLink to="/events">Discover</NavLink>
          {user && <NavLink to="/bookings">My Tickets</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <Link className="profile" to="/profile"><User size={17} /> {user.name}</Link>
              <button className="icon-button" onClick={signOut} aria-label="Log out"><LogOut size={18} /></button>
            </>
          ) : (
            <Link className="button secondary" to="/login"><LogIn size={17} /> Sign in</Link>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer><Ticket size={16} /> Evently - unforgettable moments start here.</footer>
    </div>
  );
}
