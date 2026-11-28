import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { dashboardService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const cardClass = 'rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm';

function Metric({ label, value, detail }) {
  return (
    <section className={cardClass}>
      <p className="text-sm font-medium text-[#64748B]">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#0C263B]">{value}</p>
      {detail && <p className="mt-1 text-sm text-[#64748B]">{detail}</p>}
    </section>
  );
}

function Section({ title, children }) {
  return (
    <section className={cardClass}>
      <h2 className="mb-4 text-lg font-semibold text-[#0C263B]">{title}</h2>
      {children}
    </section>
  );
}

function EmptyList({ children }) {
  return <p className="text-sm text-[#64748B]">{children}</p>;
}

function DashboardContent({ role, data }) {
  if (role === 'admin') {
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <Metric label="Teachers" value={data.teachers.length} detail="Registered teacher profiles" />
          <Metric label="Classes" value={data.classes.length} detail="Class batches in the system" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Teachers">
            {data.teachers.length ? (
              <ul className="divide-y divide-slate-100">
                {data.teachers.map((teacher) => (
                  <li key={teacher.id} className="flex justify-between gap-4 py-3 text-sm">
                    <span className="font-medium text-slate-800">{teacher.full_name}</span>
                    <span className="text-slate-500">{teacher.phone || teacher.dob || '—'}</span>
                  </li>
                ))}
              </ul>
            ) : <EmptyList>No teacher profiles found.</EmptyList>}
          </Section>
          <Section title="Classes">
            {data.classes.length ? (
              <ul className="divide-y divide-slate-100">
                {data.classes.map((item) => (
                  <li key={item.class_id} className="py-3 text-sm">
                    <p className="font-medium text-slate-800">{item.subject_name} · {item.grade_level}</p>
                    <p className="mt-1 text-slate-500">Class ID {item.class_id} · Teacher ID {item.teacher_id}</p>
                  </li>
                ))}
              </ul>
            ) : <EmptyList>No classes found.</EmptyList>}
          </Section>
        </div>
      </>
    );
  }

  if (role === 'teacher') {
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-3">
          <Metric label="Enrolled students" value={data.total_students} />
          <Metric label="Students needing attention" value={data.at_risk_students.length} />
          <Metric label="Upcoming sessions" value={data.upcoming_schedules.length} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Students needing attention">
            {data.at_risk_students.length ? (
              <ul className="divide-y divide-slate-100">
                {data.at_risk_students.map((student) => (
                  <li key={student.student_id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span className="font-medium text-slate-800">{student.student_name}</span>
                    <span className="text-slate-600">{student.safe_box_status}</span>
                  </li>
                ))}
              </ul>
            ) : <EmptyList>No students are currently flagged.</EmptyList>}
          </Section>
          <ScheduleList schedules={data.upcoming_schedules} />
        </div>
      </>
    );
  }

  if (role === 'student') {
    const box = data.safe_box;
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-3">
          <Metric label="SAFE Box status" value={box.status} detail={box.reasons?.join(', ') || 'No risk reasons reported'} />
          <Metric label="Recent attendance" value={percentage(data.recent_attendance_pct)} />
          <Metric label="Average term marks" value={percentage(box.avg_term_marks)} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <ScheduleList schedules={data.upcoming_schedules} />
          <Section title="Study materials">
            {data.downloadable_tutes.length ? (
              <ul className="divide-y divide-slate-100">
                {data.downloadable_tutes.map((tute) => (
                  <li key={tute.id} className="py-3 text-sm">
                    <p className="font-medium text-slate-800">{tute.title}</p>
                    <p className="mt-1 text-slate-500">{tute.subject_name}</p>
                    <a className="mt-2 inline-block text-[#2E5A88] underline" href={tute.file_url} target="_blank" rel="noreferrer">
                      Open material
                    </a>
                  </li>
                ))}
              </ul>
            ) : <EmptyList>No study materials are available.</EmptyList>}
          </Section>
        </div>
      </>
    );
  }

  const box = data.safe_box;
  const attendance = data.attendance_summary;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Linked student" value={data.child.student_name} detail={data.child.grade || 'Grade not specified'} />
        <Metric label="SAFE Box status" value={box.status} detail={box.reasons?.join(', ') || 'No risk reasons reported'} />
        <Metric label="Attendance" value={percentage(attendance.attendance_pct)} detail={`${attendance.present_count} present of ${attendance.total_sessions} sessions`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Term marks">
          {data.term_marks.length ? (
            <ul className="divide-y divide-slate-100">
              {data.term_marks.map((mark, index) => (
                <li key={`${mark.term_number}-${mark.subject_name}-${index}`} className="flex justify-between gap-4 py-3 text-sm">
                  <span>{mark.subject_name} · Term {mark.term_number}</span>
                  <span className="font-semibold">{mark.marks}%</span>
                </li>
              ))}
            </ul>
          ) : <EmptyList>No term marks have been recorded.</EmptyList>}
        </Section>
        <Section title="Fee payments">
          {data.fee_payments.length ? (
            <ul className="divide-y divide-slate-100">
              {data.fee_payments.map((fee) => (
                <li key={fee.id} className="flex justify-between gap-4 py-3 text-sm">
                  <span>{fee.month} · {fee.status}</span>
                  <span className="font-semibold">{fee.formatted_amount}</span>
                </li>
              ))}
            </ul>
          ) : <EmptyList>No fee payments have been recorded.</EmptyList>}
        </Section>
      </div>
    </>
  );
}

function ScheduleList({ schedules = [] }) {
  return (
    <Section title="Upcoming sessions">
      {schedules.length ? (
        <ul className="divide-y divide-slate-100">
          {schedules.map((schedule) => (
            <li key={schedule.schedule_id} className="py-3 text-sm">
              <p className="font-medium text-slate-800">{schedule.subject_name} · {schedule.grade_level}</p>
              <p className="mt-1 text-slate-500">{schedule.session_date} at {schedule.start_time}</p>
            </li>
          ))}
        </ul>
      ) : <EmptyList>No upcoming sessions.</EmptyList>}
    </Section>
  );
}

function percentage(value) {
  return value == null ? '—' : `${Number(value).toFixed(1)}%`;
}

export default function BackendDashboard({ role }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const loaders = {
        admin: dashboardService.getAdmin,
        teacher: dashboardService.getTeacher,
        student: dashboardService.getStudent,
        parent: dashboardService.getParent,
      };
      setData(await loaders[role]());
    } catch (loadError) {
      setError(loadError.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const title = role === 'parent' ? 'Parent dashboard' : `${role[0].toUpperCase()}${role.slice(1)} dashboard`;
  const welcome = data?.teacher_name || data?.student_name || data?.parent_name || user?.name || user?.email;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0C263B]">{title}</h1>
          {welcome && <p className="mt-1 text-sm text-slate-600">Welcome, {welcome}</p>}
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </header>

      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <ShieldCheck size={18} />
        Dashboard data is loaded from the FastAPI backend.
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading && !data ? (
        <p className="text-sm text-slate-600" role="status">Loading live dashboard data…</p>
      ) : data ? (
        <div className="space-y-6">
          <DashboardContent role={role} data={data} />
        </div>
      ) : null}
    </div>
  );
}
