require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const Faculty = require('./models/Faculty');
const Subject = require('./models/Subject');
const Attendance = require('./models/Attendance');
const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(),
    Student.deleteMany(),
    Faculty.deleteMany(),
    Subject.deleteMany(),
    Attendance.deleteMany(),
  ]);

  console.log('Cleared existing data');

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@college.edu',
    password: 'admin123',
    role: 'admin',
  });

  const students = await Student.insertMany([
    {
      studentId: 'STU001',
      name: 'Rahul Sharma',
      email: 'rahul@student.edu',
      phone: '9876543210',
      department: 'Computer Science',
      semester: 5,
      section: 'A',
    },
    {
      studentId: 'STU002',
      name: 'Priya Patel',
      email: 'priya@student.edu',
      phone: '9876543211',
      department: 'Computer Science',
      semester: 5,
      section: 'A',
    },
    {
      studentId: 'STU003',
      name: 'Amit Kumar',
      email: 'amit@student.edu',
      phone: '9876543212',
      department: 'Computer Science',
      semester: 5,
      section: 'B',
    },
    {
      studentId: 'STU004',
      name: 'Sneha Reddy',
      email: 'sneha@student.edu',
      phone: '9876543213',
      department: 'Electronics',
      semester: 3,
      section: 'A',
    },
  ]);

  const facultyMembers = await Faculty.insertMany([
    {
      facultyId: 'FAC001',
      name: 'Dr. Meera Iyer',
      email: 'meera@college.edu',
      phone: '9123456780',
      department: 'Computer Science',
      designation: 'Professor',
    },
    {
      facultyId: 'FAC002',
      name: 'Prof. Rajesh Gupta',
      email: 'rajesh@college.edu',
      phone: '9123456781',
      department: 'Electronics',
      designation: 'Associate Professor',
    },
  ]);

  const facultyUser = await User.create({
    name: facultyMembers[0].name,
    email: 'faculty@college.edu',
    password: 'faculty123',
    role: 'faculty',
    linkedId: facultyMembers[0]._id,
  });

  const studentUser = await User.create({
    name: students[0].name,
    email: 'student@college.edu',
    password: 'student123',
    role: 'student',
    linkedId: students[0]._id,
  });

  const subjects = await Subject.insertMany([
    {
      code: 'CS501',
      name: 'Database Management Systems',
      department: 'Computer Science',
      semester: 5,
      credits: 4,
      faculty: facultyMembers[0]._id,
    },
    {
      code: 'CS502',
      name: 'Computer Networks',
      department: 'Computer Science',
      semester: 5,
      credits: 3,
      faculty: facultyMembers[0]._id,
    },
    {
      code: 'EC301',
      name: 'Digital Signal Processing',
      department: 'Electronics',
      semester: 3,
      credits: 4,
      faculty: facultyMembers[1]._id,
    },
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendanceRecords = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    for (const student of students.slice(0, 3)) {
      attendanceRecords.push({
        student: student._id,
        subject: subjects[0]._id,
        faculty: facultyMembers[0]._id,
        date,
        status: Math.random() > 0.2 ? 'present' : 'absent',
      });
    }
  }

  await Attendance.insertMany(attendanceRecords);

  console.log('\n--- Seed completed ---');
  console.log('Admin:   admin@college.edu / admin123');
  console.log('Faculty: faculty@college.edu / faculty123');
  console.log('Student: student@college.edu / student123');
  console.log(`Created ${students.length} students, ${facultyMembers.length} faculty, ${subjects.length} subjects`);

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
