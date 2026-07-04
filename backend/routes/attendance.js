const express = require('express');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const { subject, student, date, startDate, endDate, status } = req.query;
    const filter = {};

    if (subject) filter.subject = subject;
    if (student) filter.student = student;
    if (status) filter.status = status;

    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      filter.date = { $gte: d, $lt: next };
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setDate(end.getDate() + 1);
        filter.date.$lt = end;
      }
    }

    if (req.user.role === 'student' && req.user.linkedId) {
      filter.student = req.user.linkedId;
    }

    const records = await Attendance.find(filter)
      .populate('student', 'name studentId department semester')
      .populate('subject', 'name code')
      .populate('faculty', 'name facultyId')
      .sort({ date: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/mark', authorize('admin', 'faculty'), async (req, res) => {
  try {
    const { subjectId, date, records } = req.body;

    if (!subjectId || !date || !records?.length) {
      return res.status(400).json({ message: 'Subject, date, and records are required' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    const facultyId =
      req.user.role === 'faculty' && req.user.linkedId
        ? req.user.linkedId
        : subject.faculty;

    const attendanceDate = new Date(date);
    const results = [];

    for (const record of records) {
      const attendance = await Attendance.findOneAndUpdate(
        {
          student: record.studentId,
          subject: subjectId,
          date: attendanceDate,
        },
        {
          student: record.studentId,
          subject: subjectId,
          faculty: facultyId,
          date: attendanceDate,
          status: record.status || 'present',
          remarks: record.remarks || '',
        },
        { upsert: true, new: true, runValidators: true }
      );
      results.push(attendance);
    }

    res.status(201).json({ message: 'Attendance marked successfully', count: results.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/students-for-subject/:subjectId', authorize('admin', 'faculty'), async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    const students = await Student.find({
      department: subject.department,
      semester: subject.semester,
      isActive: true,
    }).sort({ studentId: 1 });

    const date = req.query.date ? new Date(req.query.date) : new Date();
    const next = new Date(date);
    next.setDate(next.getDate() + 1);

    const existing = await Attendance.find({
      subject: subject._id,
      date: { $gte: date, $lt: next },
    });

    const attendanceMap = {};
    existing.forEach((a) => {
      attendanceMap[a.student.toString()] = a.status;
    });

    const result = students.map((s) => ({
      ...s.toObject(),
      attendanceStatus: attendanceMap[s._id.toString()] || null,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authorize('admin', 'faculty'), async (req, res) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Attendance record not found' });
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
