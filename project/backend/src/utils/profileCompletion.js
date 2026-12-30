/**
 * Computes a student's profile completion percentage and missing items.
 */
function calculateProfileCompletion(profile) {
  if (!profile) {
    return {
      percentage: 0,
      missingFields: ['Roll Number', 'Branch', 'Graduation Year', 'CGPA', 'Skills', 'PDF Resume'],
    };
  }

  const checks = [
    { label: 'Roll Number', done: Boolean(profile.rollNumber?.trim()) },
    { label: 'Branch', done: Boolean(profile.branch?.trim()) },
    { label: 'Graduation Year', done: Number.isInteger(profile.graduationYear) },
    { label: 'CGPA', done: typeof profile.cgpa === 'number' },
    { label: 'Phone', done: Boolean(profile.phone?.trim()) },
    { label: 'Bio', done: Boolean(profile.bio?.trim()) },
    { label: 'Skills', done: Array.isArray(profile.skills) && profile.skills.length > 0 },
    { label: 'PDF Resume', done: Boolean(profile.resume?.storedName) },
  ];

  const completedCount = checks.filter((item) => item.done).length;
  const percentage = Math.round((completedCount / checks.length) * 100);
  const missingFields = checks.filter((item) => !item.done).map((item) => item.label);

  return { percentage, missingFields };
}

module.exports = { calculateProfileCompletion };
