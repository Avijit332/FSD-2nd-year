/**
 * Evaluates whether a student meets a job's eligibility criteria and deadline.
 * Returns a detailed checklist so the UI can explain each requirement clearly.
 */
function checkEligibility(job, studentProfile) {
  const checks = [];
  const now = new Date();
  const deadlineDate = new Date(job.deadline);
  const deadlineEnd = new Date(deadlineDate);
  deadlineEnd.setHours(23, 59, 59, 999);

  // 1. Job status & deadline
  const isOpen = job.status === 'open';
  checks.push({
    key: 'status',
    label: 'Opportunity Open',
    required: 'Open',
    actual: isOpen ? 'Open' : 'Closed',
    passed: isOpen,
  });

  const beforeDeadline = deadlineEnd >= now;
  checks.push({
    key: 'deadline',
    label: 'Application Deadline',
    required: deadlineDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    actual: beforeDeadline ? 'Before deadline' : 'Deadline passed',
    passed: beforeDeadline,
  });

  const minCgpa = job.eligibility?.minCgpa ?? 0;
  const allowedBranches = (job.eligibility?.allowedBranches || []).map((b) => b.trim().toUpperCase());
  const graduationYears = job.eligibility?.graduationYears || [];
  const maxBacklogs = job.eligibility?.maxBacklogs ?? 0;

  if (!studentProfile) {
    return {
      isEligible: false,
      profileMissing: true,
      checks: [
        ...checks,
        {
          key: 'profile',
          label: 'Student Profile',
          required: 'Completed profile',
          actual: 'Not created yet',
          passed: false,
        },
      ],
      reasons: ['Please complete your student profile before checking eligibility or applying.'],
    };
  }

  // 2. CGPA check
  const studentCgpa = typeof studentProfile.cgpa === 'number' ? studentProfile.cgpa : null;
  const cgpaPassed = studentCgpa !== null && studentCgpa >= minCgpa;
  checks.push({
    key: 'cgpa',
    label: 'Minimum CGPA',
    required: minCgpa > 0 ? `${minCgpa.toFixed(1)} CGPA` : 'No minimum',
    actual: studentCgpa !== null ? `${studentCgpa.toFixed(2)} CGPA` : 'Not provided',
    passed: cgpaPassed,
  });

  // 3. Branch check (empty allowedBranches means all branches eligible)
  const studentBranch = (studentProfile.branch || '').trim().toUpperCase();
  const branchPassed = allowedBranches.length === 0 || allowedBranches.includes(studentBranch);
  checks.push({
    key: 'branch',
    label: 'Eligible Branch',
    required: allowedBranches.length > 0 ? allowedBranches.join(', ') : 'All Branches',
    actual: studentBranch || 'Not provided',
    passed: branchPassed,
  });

  // 4. Graduation year check (empty graduationYears means all years eligible)
  const studentGradYear = studentProfile.graduationYear;
  const yearPassed = graduationYears.length === 0 || graduationYears.includes(studentGradYear);
  checks.push({
    key: 'graduationYear',
    label: 'Graduation Year',
    required: graduationYears.length > 0 ? graduationYears.join(', ') : 'All Years',
    actual: studentGradYear ? String(studentGradYear) : 'Not provided',
    passed: yearPassed,
  });

  // 5. Active backlogs check
  const studentBacklogs = studentProfile.activeBacklogs ?? 0;
  const backlogsPassed = studentBacklogs <= maxBacklogs;
  checks.push({
    key: 'backlogs',
    label: 'Active Backlogs',
    required: `Max ${maxBacklogs}`,
    actual: String(studentBacklogs),
    passed: backlogsPassed,
  });

  const failedChecks = checks.filter((c) => !c.passed);
  const reasons = failedChecks.map((c) => {
    if (c.key === 'status') return 'This opportunity is currently closed.';
    if (c.key === 'deadline') return 'The application deadline has passed.';
    if (c.key === 'cgpa') return `Minimum CGPA required is ${minCgpa.toFixed(1)} (yours: ${c.actual}).`;
    if (c.key === 'branch') return `Eligible branches: ${c.required} (yours: ${c.actual}).`;
    if (c.key === 'graduationYear') return `Eligible graduation years: ${c.required} (yours: ${c.actual}).`;
    if (c.key === 'backlogs') return `Maximum allowed active backlogs: ${maxBacklogs} (yours: ${studentBacklogs}).`;
    return `${c.label} requirement not met.`;
  });

  return {
    isEligible: failedChecks.length === 0,
    profileMissing: false,
    checks,
    reasons,
  };
}

/**
 * Normalizes comma-separated or array skill inputs into a clean deduplicated list.
 */
function normalizeSkills(input) {
  const rawList = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];

  const seen = new Set();
  const result = [];

  for (const item of rawList) {
    const trimmed = String(item || '').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }

  return result;
}

module.exports = { checkEligibility, normalizeSkills };
