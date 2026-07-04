import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const canMark = user?.role === 'admin' || user?.role === 'faculty';
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [viewMode, setViewMode] = useState(canMark ? 'mark' : 'view');

  useEffect(() => {
    api.get('/subjects').then((res) => setSubjects(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (viewMode === 'view') {
      setLoading(true);
      const params = {};
      if (selectedSubject) params.subject = selectedSubject;
      if (selectedDate) params.date = selectedDate;
      api.get('/attendance', { params })
        .then((res) => setRecords(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [viewMode, selectedSubject, selectedDate]);

  useEffect(() => {
    if (viewMode === 'mark' && selectedSubject) {
      setLoading(true);
      api.get(`/attendance/students-for-subject/${selectedSubject}`, { params: { date: selectedDate } })
        .then((res) => {
          setStudents(res.data);
          const map = {};
          res.data.forEach((s) => {
            map[s._id] = s.attendanceStatus || 'present';
          });
          setAttendanceMap(map);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [viewMode, selectedSubject, selectedDate]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceMap({ ...attendanceMap, [studentId]: status });
  };

  const handleMarkAll = (status) => {
    const map = {};
    students.forEach((s) => { map[s._id] = status; });
    setAttendanceMap(map);
  };

  const handleSubmit = async () => {
    if (!selectedSubject) return;
    setMessage('');
    try {
      const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
        studentId,
        status,
      }));
      await api.post('/attendance/mark', {
        subjectId: selectedSubject,
        date: selectedDate,
        records,
      });
      setMessage('Attendance saved successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save attendance');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Attendance Module</h1>
        {canMark && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className={`btn ${viewMode === 'mark' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('mark')}>
              Mark Attendance
            </button>
            <button className={`btn ${viewMode === 'view' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('view')}>
              View Records
            </button>
          </div>
        )}
      </div>

      <div className="search-bar">
        <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>{s.code} — {s.name}</option>
          ))}
        </select>
        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
      </div>

      {message && (
        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>{message}</div>
      )}

      {viewMode === 'mark' && canMark ? (
        <div className="card">
          {!selectedSubject ? (
            <div className="empty-state">Select a subject to mark attendance</div>
          ) : loading ? (
            <div className="loading">Loading students...</div>
          ) : students.length === 0 ? (
            <div className="empty-state">No students found for this subject</div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleMarkAll('present')}>Mark All Present</button>
                <button className="btn btn-secondary btn-sm" onClick={() => handleMarkAll('absent')}>Mark All Absent</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Name</th><th>Department</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s._id}>
                        <td>{s.studentId}</td>
                        <td>{s.name}</td>
                        <td>{s.department}</td>
                        <td>
                          <select
                            value={attendanceMap[s._id] || 'present'}
                            onChange={(e) => handleStatusChange(s._id, e.target.value)}
                          >
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="late">Late</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <button className="btn btn-primary" onClick={handleSubmit}>Save Attendance</button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="card">
          {loading ? (
            <div className="loading">Loading records...</div>
          ) : records.length === 0 ? (
            <div className="empty-state">No attendance records found</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th><th>Student</th><th>Subject</th><th>Faculty</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r._id}>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                      <td>{r.student?.name} ({r.student?.studentId})</td>
                      <td>{r.subject?.code}</td>
                      <td>{r.faculty?.name}</td>
                      <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
