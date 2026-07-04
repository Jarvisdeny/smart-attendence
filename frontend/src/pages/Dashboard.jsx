import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#16a34a', '#dc2626', '#d97706'];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!data) return <div className="empty-state">Unable to load dashboard data</div>;

  const pieData = [
    { name: 'Present', value: data.today.present },
    { name: 'Absent', value: data.today.absent },
    { name: 'Late', value: data.today.late },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <span style={{ color: 'var(--text-muted)' }}>Welcome, {user?.name}</span>
      </div>

      <div className="stat-grid">
        <div className="stat-card blue">
          <div className="label">Total Students</div>
          <div className="value">{data.totals.students}</div>
        </div>
        <div className="stat-card green">
          <div className="label">Total Faculty</div>
          <div className="value">{data.totals.faculty}</div>
        </div>
        <div className="stat-card orange">
          <div className="label">Total Subjects</div>
          <div className="value">{data.totals.subjects}</div>
        </div>
        <div className="stat-card red">
          <div className="label">Attendance Records</div>
          <div className="value">{data.totals.records}</div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card green">
          <div className="label">Today Present</div>
          <div className="value">{data.today.present}</div>
        </div>
        <div className="stat-card red">
          <div className="label">Today Absent</div>
          <div className="value">{data.today.absent}</div>
        </div>
        <div className="stat-card orange">
          <div className="label">Today Late</div>
          <div className="value">{data.today.late}</div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <div className="card-title">Weekly Attendance Trend</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="present" fill="#16a34a" name="Present" />
              <Bar dataKey="absent" fill="#dc2626" name="Absent" />
              <Bar dataKey="late" fill="#d97706" name="Late" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {pieData.length > 0 && (
          <div className="card">
            <div className="card-title">Today's Attendance</div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {data.departmentStats.length > 0 && (
          <div className="card">
            <div className="card-title">Students by Department</div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.departmentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
