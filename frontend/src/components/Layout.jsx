import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'faculty', 'student'] },
  { path: '/students', label: 'Students', icon: '👨‍🎓', roles: ['admin', 'faculty'] },
  { path: '/faculty', label: 'Faculty', icon: '👩‍🏫', roles: ['admin', 'faculty'] },
  { path: '/subjects', label: 'Subjects', icon: '📚', roles: ['admin', 'faculty', 'student'] },
  { path: '/attendance', label: 'Attendance', icon: '✅', roles: ['admin', 'faculty', 'student'] },
  { path: '/reports', label: 'Reports', icon: '📋', roles: ['admin', 'faculty'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredNav = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          Smart <span>Attendance</span>
        </div>
        <nav className="sidebar-nav">
          {filteredNav.map((item) => (
            <NavLink key={item.path} to={item.path}>
              <span>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="name">{user?.name}</div>
            <div className="role">{user?.role}</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ width: '100%' }}>
            Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
