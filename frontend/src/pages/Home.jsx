import { Link } from 'react-router-dom';
import './Home.css';

export default function Home() {
  return (
    <div className="home">
      <nav className="home-nav">
        <div className="brand">
          Smart <span>Attendance</span>
        </div>
        <div className="links">
          <Link to="/login" className="login-link">Login</Link>
          <Link to="/register" className="register-link">Register</Link>
        </div>
      </nav>

      <section className="hero">
        <h1>Smart Attendance System</h1>
        <p>
          A complete digital solution for managing student attendance, faculty records,
          subjects, and analytics — built for college mini-projects with role-based access
          for Admin, Faculty, and Students.
        </p>
        <div className="hero-actions">
          <Link to="/login" className="primary">Get Started</Link>
          <Link to="/register" className="secondary">Create Account</Link>
        </div>
      </section>

      <section className="features">
        <h2>Key Features</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="icon">👨‍🎓</div>
            <h3>Student Management</h3>
            <p>Add, edit, search and manage student records with department and semester filters.</p>
          </div>
          <div className="feature-card">
            <div className="icon">👩‍🏫</div>
            <h3>Faculty Management</h3>
            <p>Manage faculty profiles, departments, and assign subjects to instructors.</p>
          </div>
          <div className="feature-card">
            <div className="icon">✅</div>
            <h3>Attendance Tracking</h3>
            <p>Mark daily attendance by subject with present, absent, and late status.</p>
          </div>
          <div className="feature-card">
            <div className="icon">📊</div>
            <h3>Reports & Analytics</h3>
            <p>View attendance summaries, charts, and weekly trends with search filters.</p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        Smart Attendance System — jarvis deny © 2026
      </footer>
    </div>
  );
}
