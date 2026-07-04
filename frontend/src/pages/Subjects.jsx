import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  code: '', name: '', department: '', semester: 1, credits: 3, faculty: '',
};

export default function Subjects() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [subjects, setSubjects] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get('/subjects', { params: search ? { search } : {} }),
      isAdmin ? api.get('/faculty') : Promise.resolve({ data: [] }),
    ])
      .then(([subRes, facRes]) => {
        setSubjects(subRes.data);
        setFacultyList(facRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [search]);

  const openAdd = () => {
    setForm(emptyForm);
    setEditId(null);
    setError('');
    setShowModal(true);
  };

  const openEdit = (s) => {
    setForm({
      code: s.code,
      name: s.name,
      department: s.department,
      semester: s.semester,
      credits: s.credits,
      faculty: s.faculty?._id || s.faculty || '',
    });
    setEditId(s._id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await api.put(`/subjects/${editId}`, form);
      } else {
        await api.post('/subjects', form);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this subject?')) return;
    try {
      await api.delete(`/subjects/${id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Subject Management</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openAdd}>+ Add Subject</button>
        )}
      </div>

      <div className="search-bar">
        <input placeholder="Search by name or code..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : subjects.length === 0 ? (
          <div className="empty-state">No subjects found</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th><th>Name</th><th>Department</th><th>Semester</th>
                  <th>Credits</th><th>Faculty</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s._id}>
                    <td>{s.code}</td>
                    <td>{s.name}</td>
                    <td>{s.department}</td>
                    <td>{s.semester}</td>
                    <td>{s.credits}</td>
                    <td>{s.faculty?.name || '—'}</td>
                    {isAdmin && (
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>{' '}
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s._id)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editId ? 'Edit Subject' : 'Add Subject'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Subject Code</label>
                  <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required disabled={!!editId} />
                </div>
                <div className="form-group">
                  <label>Subject Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required>
                    <option value="">Select</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Semester</label>
                  <input type="number" min="1" max="8" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })} required />
                </div>
                <div className="form-group">
                  <label>Credits</label>
                  <input type="number" min="1" max="6" value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Assigned Faculty</label>
                <select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} required>
                  <option value="">Select Faculty</option>
                  {facultyList.map((f) => (
                    <option key={f._id} value={f._id}>{f.name} ({f.facultyId})</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
