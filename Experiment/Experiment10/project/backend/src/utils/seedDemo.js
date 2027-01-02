/**
 * Demo Seed Script (MOCK/DEMO DATA ONLY — for local college demo presentation).
 * Run with: npm run seed
 *
 * Creates idempotently:
 *  - 1 demo Recruiter/TPO account: recruiter@cogniplace.demo / Demo@123
 *  - 1 demo Student account:       student@cogniplace.demo / Demo@123
 *  - 1 CompanyProfile (NovaTech Solutions — Demo)
 *  - 1 StudentProfile (without a fake PDF so you test real PDF upload yourself!)
 *  - 4 sample Job / Internship postings
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

async function seedDemo() {
  await connectDB();

  const passwordHash = await bcrypt.hash('Demo@123', 10);

  // 1. Demo Recruiter / TPO
  let recruiter = await User.findOne({ email: 'recruiter@cogniplace.demo' });
  if (!recruiter) {
    recruiter = await User.create({
      name: 'Priya Sharma (Demo TPO)',
      email: 'recruiter@cogniplace.demo',
      passwordHash,
      role: 'recruiter',
    });
    console.log('Created demo recruiter: recruiter@cogniplace.demo / Demo@123');
  } else {
    console.log('Demo recruiter already exists.');
  }

  let company = await CompanyProfile.findOne({ user: recruiter._id });
  if (!company) {
    company = await CompanyProfile.create({
      user: recruiter._id,
      companyName: 'NovaTech Solutions',
      industry: 'Software & Cloud Engineering',
      location: 'Bengaluru, India',
      website: 'https://novatech.example.com',
      hrContactEmail: 'recruiter@cogniplace.demo',
      description:
        'NovaTech Solutions (demo campus recruiter) builds scalable web, cloud, and data platforms and partners with universities for internships and graduate engineering roles.',
      verificationStatus: 'verified',
    });
    console.log('Created demo company profile: NovaTech Solutions');
  }

  // 2. Demo Student
  let student = await User.findOne({ email: 'student@cogniplace.demo' });
  if (!student) {
    student = await User.create({
      name: 'Aarav Patel (Demo Student)',
      email: 'student@cogniplace.demo',
      passwordHash,
      role: 'student',
    });
    console.log('Created demo student: student@cogniplace.demo / Demo@123');
  } else {
    console.log('Demo student already exists.');
  }

  let studentProfile = await StudentProfile.findOne({ user: student._id });
  if (!studentProfile) {
    studentProfile = await StudentProfile.create({
      user: student._id,
      rollNumber: 'CSE2026042',
      branch: 'CSE',
      graduationYear: 2026,
      cgpa: 8.4,
      activeBacklogs: 0,
      phone: '9876543210',
      bio: 'Final-year Computer Science student passionate about full-stack web development, REST APIs, and problem solving.',
      skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Git', 'SQL'],
      links: {
        linkedin: 'https://linkedin.com/in/aarav-patel-demo',
        github: 'https://github.com/aarav-patel-demo',
        portfolio: '',
      },
    });
    console.log('Created demo student profile (upload a real PDF resume from Profile page).');
  }

  // 3. Demo Jobs / Internships
  const sampleJobs = [
    {
      title: 'Full-Stack Developer Intern (MERN)',
      type: 'internship',
      workMode: 'hybrid',
      location: 'Bengaluru',
      compensation: '₹30,000 / month',
      openings: 5,
      requiredSkills: ['React', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'REST APIs', 'Git'],
      eligibility: {
        minCgpa: 7.0,
        allowedBranches: ['CSE', 'IT', 'ECE'],
        graduationYears: [2026, 2027],
        maxBacklogs: 0,
      },
      deadline: daysFromNow(25),
      description:
        'Work with our product engineering team to build responsive React interfaces and scalable Node.js/Express backend services backed by MongoDB. Responsibilities include designing REST APIs, writing clean modular JavaScript, participating in code reviews, and integrating third-party cloud APIs. Candidates should have strong fundamentals in data structures, Git workflows, and building full-stack web applications.',
    },
    {
      title: 'Associate Software Engineer',
      type: 'full-time',
      workMode: 'onsite',
      location: 'Pune',
      compensation: '9 LPA',
      openings: 8,
      requiredSkills: ['Java', 'Python', 'SQL', 'Data Structures', 'Algorithms', 'OOP', 'Spring Boot'],
      eligibility: {
        minCgpa: 7.5,
        allowedBranches: ['CSE', 'IT'],
        graduationYears: [2026],
        maxBacklogs: 0,
      },
      deadline: daysFromNow(18),
      description:
        'Join our core engineering cohort as an Associate Software Engineer. You will design, test, and maintain reliable backend microservices and relational databases. Ideal candidates have solid problem-solving skills in Data Structures and Algorithms, strong OOP foundations in Java or Python, SQL query tuning experience, and familiarity with Spring Boot or similar backend frameworks.',
    },
    {
      title: 'Frontend Engineering Intern',
      type: 'internship',
      workMode: 'remote',
      location: 'Remote',
      compensation: '₹22,000 / month',
      openings: 3,
      requiredSkills: ['HTML', 'CSS', 'Tailwind CSS', 'React', 'JavaScript', 'Accessibility', 'Figma'],
      eligibility: {
        minCgpa: 6.5,
        allowedBranches: [],
        graduationYears: [2026, 2027, 2028],
        maxBacklogs: 1,
      },
      deadline: daysFromNow(30),
      description:
        'Help craft clean, accessible, mobile-first web experiences using React and Tailwind CSS. You will collaborate closely with designers to translate Figma mocks into smooth UI components, improve page responsiveness, and ensure semantic HTML and keyboard accessibility across browsers.',
    },
    {
      title: 'Data & Analytics Trainee',
      type: 'full-time',
      workMode: 'hybrid',
      location: 'Hyderabad',
      compensation: '7.5 LPA',
      openings: 4,
      requiredSkills: ['Python', 'SQL', 'Excel', 'Pandas', 'Power BI', 'Statistics'],
      eligibility: {
        minCgpa: 8.8,
        allowedBranches: ['CSE', 'IT', 'ECE', 'ME'],
        graduationYears: [2026],
        maxBacklogs: 0,
      },
      deadline: daysFromNow(14),
      description:
        'Analyze business and product datasets to uncover actionable insights for engineering and leadership teams. Responsibilities include writing optimized SQL queries, building automated Python/Pandas data pipelines, applying statistical methods, and designing clear dashboards in Power BI or Tableau. (Note: higher CGPA threshold demonstrates eligibility checking.)',
    },
  ];

  let createdCount = 0;
  for (const jobData of sampleJobs) {
    const exists = await Job.exists({ recruiter: recruiter._id, title: jobData.title });
    if (!exists) {
      await Job.create({
        ...jobData,
        recruiter: recruiter._id,
        company: company._id,
        approvalStatus: 'approved',
        status: 'open',
      });
      createdCount += 1;
    }
  }

  console.log(`Seed complete! Created ${createdCount} new demo opportunities.`);
  await mongoose.disconnect();
}

seedDemo().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
