const express = require('express');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Subject = require('../models/Subject');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/dashboard', async (req, res) => {
  try {
    const [totalStudents, totalFaculty, totalSubjects, totalRecords] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Faculty.countDocuments({ isActive: true }),
      Subject.countDocuments({ isActive: true }),
      Attendance.countDocuments(),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayRecords = await Attendance.find({
      date: { $gte: today, $lt: tomorrow },
    });

    const todayPresent = todayRecords.filter((r) => r.status === 'present').length;
    const todayAbsent = todayRecords.filter((r) => r.status === 'absent').length;
    const todayLate = todayRecords.filter((r) => r.status === 'late').length;

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);

      const dayRecords = await Attendance.find({ date: { $gte: d, $lt: next } });
      last7Days.push({
        date: d.toISOString().split('T')[0],
        present: dayRecords.filter((r) => r.status === 'present').length,
        absent: dayRecords.filter((r) => r.status === 'absent').length,
        late: dayRecords.filter((r) => r.status === 'late').length,
        total: dayRecords.length,
      });
    }

    const deptStats = await Student.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totals: { students: totalStudents, faculty: totalFaculty, subjects: totalSubjects, records: totalRecords },
      today: { present: todayPresent, absent: todayAbsent, late: todayLate, total: todayRecords.length },
      weeklyTrend: last7Days,
      departmentStats: deptStats.map((d) => ({ department: d._id, count: d.count })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/summary', authorize('admin', 'faculty'), async (req, res) => {
  try {
    const { subject, student, startDate, endDate } = req.query;
    const match = {};

    if (subject) match.subject = subject;
    if (student) match.student = student;
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setDate(end.getDate() + 1);
        match.date.$lt = end;
      }
    }

    const summary = await Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: { student: '$student', subject: '$subject' },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id.student',
          foreignField: '_id',
          as: 'studentInfo',
        },
      },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id.subject',
          foreignField: '_id',
          as: 'subjectInfo',
        },
      },
      { $unwind: '$studentInfo' },
      { $unwind: '$subjectInfo' },
      {
        $project: {
          studentName: '$studentInfo.name',
          studentId: '$studentInfo.studentId',
          subjectName: '$subjectInfo.name',
          subjectCode: '$subjectInfo.code',
          present: 1,
          absent: 1,
          late: 1,
          total: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1],
          },
        },
      },
      { $sort: { studentId: 1 } },
    ]);

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/analytics', authorize('admin', 'faculty'), async (req, res) => {
  try {
    const subjectStats = await Attendance.aggregate([
      {
        $group: {
          _id: '$subject',
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$subject' },
      {
        $project: {
          name: '$subject.name',
          code: '$subject.code',
          present: 1,
          absent: 1,
          total: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1],
          },
        },
      },
      { $sort: { percentage: -1 } },
    ]);

    const statusDistribution = await Attendance.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({ subjectStats, statusDistribution });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
