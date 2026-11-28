import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  BookOpen,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Select from '../../components/ui/Select';
import { scheduleService, studentService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const ParentSchedule = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [linkedStudents, setLinkedStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchParentStudents = async () => {
      try {
        setLoading(true);
        const allStudents = await studentService.getAll();
        const allSchedules = await scheduleService.getAll();

        // Linked students for parent
        const children = allStudents.filter(
          (s) =>
            s.id === 'ST-2026-0001' ||
            s.id === 'ST-2026-0002' ||
            s.guardian?.email === (user?.email || 'parent@classcore.lk')
        );

        setLinkedStudents(children);
        if (children.length > 0) {
          setSelectedStudentId(children[0].id);
        }
        setSchedules(allSchedules);
      } catch {
        addToast('error', 'Failed to load schedule.');
      } finally {
        setLoading(false);
      }
    };

    fetchParentStudents();
  }, [user]);

  const currentChild = linkedStudents.find((s) => s.id === selectedStudentId);
  const childClass = currentChild?.classGrade || 'Grade 10-A';
  const childSchedules = schedules.filter((s) => s.className === childClass);

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="space-y-6">
      {/* Header and Child Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Class Schedules & Timetable</h1>
          <p className="text-sm text-[#475569]">
            Weekly lecture timetable and room assignments for your children
          </p>
        </div>

        {linkedStudents.length > 1 && (
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#BAC9C1]/50 shadow-xs">
            <User size={16} className="text-[#2E5A88]" />
            <span className="text-xs font-semibold text-[#475569]">Select Child:</span>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="text-xs font-bold text-[#0F172A] bg-transparent focus:outline-none cursor-pointer"
            >
              {linkedStudents.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.fullName} ({child.classGrade})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Timetable Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
        {DAYS_OF_WEEK.map((day) => {
          const isToday = day === todayName;
          const daySessions = childSchedules.filter((s) => s.day === day);
          daySessions.sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <div
              key={day}
              className={`rounded-card bg-white p-3.5 shadow-xs border transition flex flex-col ${
                isToday
                  ? 'border-[#2E5A88] ring-1 ring-[#2E5A88]/20 bg-[#CADCF7]/10'
                  : 'border-[#BAC9C1]/40'
              }`}
            >
              {/* Day Header */}
              <div className="pb-2 mb-2 border-b border-[#BAC9C1]/30 flex items-center justify-between">
                <span
                  className={`text-xs font-bold ${
                    isToday ? 'text-[#2E5A88]' : 'text-[#0F172A]'
                  }`}
                >
                  {day} {isToday && '(Today)'}
                </span>
                <span className="text-[13px] text-[#475569] font-medium bg-gray-100 px-1.5 py-0.5 rounded-full">
                  {daySessions.length}
                </span>
              </div>

              {/* Day Sessions List */}
              <div className="space-y-2.5 flex-1">
                {daySessions.length === 0 ? (
                  <div className="py-8 text-center text-[13px] text-[#64748B] italic">
                    No classes
                  </div>
                ) : (
                  daySessions.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-lg border border-[#CADCF7] bg-[#EEF4FC]/50 p-2.5 shadow-2xs hover:shadow-xs transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#2E5A88]">
                          {session.subject}
                        </span>
                        <span className="text-[13px] font-sans tabular-nums font-semibold text-[#0C263B]">
                          {session.startTime}
                        </span>
                      </div>

                      <div className="mt-1 text-[13px] text-[#475569] flex items-center gap-1 font-medium">
                        <User size={10} className="text-[#4F7CBC]" />
                        <span className="truncate">{session.teacherName}</span>
                      </div>

                      <div className="mt-1 text-[13px] text-[#475569] font-sans tabular-nums flex items-center gap-1">
                        <Clock size={10} className="text-[#4F7CBC]" />
                        <span>
                          {session.startTime} – {session.endTime}
                        </span>
                      </div>

                      <div className="mt-1 text-[13px] text-[#64748B] flex items-center gap-1">
                        <MapPin size={10} />
                        <span className="truncate">{session.location}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ParentSchedule;
