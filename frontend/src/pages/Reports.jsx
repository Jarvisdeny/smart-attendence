import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import api from '../services/api';

const COLORS = ['#16a34a', '#dc2626', '#d97706'];

export default function Reports() {
  const [subjects, setSubjects] = useState([]);
  const [summary, setSummary] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [filters, setFilters] = useState({ subject: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/subjects').then((res) => setSubjects(res.data)).catch(console.error);
    api.get('/reports/analytics').then((res) => setAnalytics(res.data)).catch(console.error);
  }, []);

  const fetchSummary = () => {
    setLoading(true);
    const params = {};
    if (filters.subject) params.subject = filters.subject;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    api.get('/reports/summary', { params })
      .then((res) => setSummary(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSummary(); }, [filters]);

  const statusPie = analytics?.statusDistribution?.map((s) => ({
    name: s._id,
    value: s.count,
  })) || [];

  return (
    <div>
      <div className="page-header">
        <h1>Reports & Analytics</h1>
      </div>

      <div className="chart-grid">
        {analytics?.subjectStats?.length > 0 && (
          <div className="card">
            <div className="card-title">Attendance by Subject (%)</div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.subjectStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="code" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="percentage" fill="#2563eb" name="Attendance %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {statusPie.length > 0 && (
          <div className="card">
            <div className="card-title">Overall Status Distribution</div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={statusPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {statusPie.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="search-bar">
        <select value={filters.subject} onChange={(e) => setFilters({ ...filters, subject: e.target.value })}>
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>{s.code} — {s.name}</option>
          ))}
        </select>
        <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
      </div>

      <div className="card">
        <div className="card-title">Attendance Summary Report</div>
        {loading ? (
          <div className="loading">Loading report...</div>
        ) : summary.length === 0 ? (
          <div className="empty-state">No data for selected filters</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th><th>Student Name</th><th>Subject</th>
                  <th>Present</th><th>Absent</th><th>Late</th><th>Total</th><th>%</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((row, i) => (
                  <tr key={i}>
                    <td>{row.studentId}</td>
                    <td>{row.studentName}</td>
                    <td>{row.subjectCode} — {row.subjectName}</td>
                    <td>{row.present}</td>
                    <td>{row.absent}</td>
                    <td>{row.late}</td>
                    <td>{row.total}</td>
                    <td>
                      <span className={`badge ${row.percentage >= 75 ? 'badge-present' : 'badge-absent'}`}>
                        {row.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
