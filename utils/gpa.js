const points = (s) => s >= 90 ? 4 : s >= 85 ? 3.7 : s >= 80 ? 3.3 : s >= 75 ? 3 : s >= 70 ? 2.7 : s >= 65 ? 2.3 : s >= 60 ? 2 : 0;

// items: [{ score, hours }] -> GPA out of 4 (ungraded courses are ignored)
function gpa(items) {
  const graded = items.filter((i) => i.score !== null && i.score !== undefined);
  const hours = graded.reduce((a, i) => a + i.hours, 0);
  return hours ? graded.reduce((a, i) => a + points(i.score) * i.hours, 0) / hours : 0;
}
const passedHours = (items) => items.filter((i) => i.score !== null && i.score >= 60).reduce((a, i) => a + i.hours, 0);

module.exports = { points, gpa, passedHours };
