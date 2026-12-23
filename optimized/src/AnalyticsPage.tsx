import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PROGRAMMES, type Student } from '@shared/types';

const average = (values: number[]) => Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2));

export function AnalyticsPage({ students }: { students: Student[] }) {
  const byProgramme = PROGRAMMES.map((programme) => ({
    programme,
    gpa: average(students.filter((student) => student.programme === programme).map((student) => student.gpa)),
  }));
  const byGpa = Array.from({ length: 8 }, (_, i) => ({
    range: `${(i / 2).toFixed(1)}–${((i + 1) / 2).toFixed(1)}`,
    count: students.filter((student) => Math.min(7, Math.floor(student.gpa * 2)) === i).length,
  }));
  const byAttendance = [50, 60, 70, 80, 90, 100].map((top) => ({
    attendance: `${top === 50 ? 'under 50' : `${top - 10}–${top}`}%`,
    gpa: average(
      students
        .filter(({ attendance }) => (top === 50 || attendance >= top - 10) && (top === 100 || attendance < top))
        .map((student) => student.gpa),
    ),
  }));

  return (
    <main className="page">
      <h1>Analytics</h1>
      <div className="charts">
        <section className="panel">
          <h2>Average GPA by programme</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byProgramme} layout="vertical" margin={{ left: 60, right: 16 }}>
              <CartesianGrid horizontal={false} stroke="var(--line)" />
              <XAxis type="number" domain={[0, 4]} />
              <YAxis type="category" dataKey="programme" width={90} />
              <Tooltip />
              <Bar dataKey="gpa" name="Average GPA" fill="var(--accent)" barSize={16} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="panel">
          <h2>Students by GPA</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byGpa}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="range" />
              <YAxis width={44} />
              <Tooltip />
              <Bar dataKey="count" name="Students" fill="var(--accent)" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="panel">
          <h2>Average GPA by attendance</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={byAttendance}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="attendance" />
              <YAxis domain={[0, 4]} width={44} />
              <Tooltip />
              <Line dataKey="gpa" name="Average GPA" stroke="var(--accent)" strokeWidth={2} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>
      </div>
    </main>
  );
}
