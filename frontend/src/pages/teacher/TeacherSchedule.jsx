import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  BookOpen,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { scheduleService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TeacherSchedule = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const teacherClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const allSchedules = await scheduleService.getAll();
      // Filter for teacher's assigned classes or teacher's name
      const mySchedule = allSchedules.filter(
        (s) =>
          teacherClasses.includes(s.className) ||
          (user?.name && s.teacherName.toLowerCase().includes(user.name.toLowerCase()))
      );
      setSchedules(mySchedule);
    } catch {
      addToast('error', 'Failed to load teaching schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Weekly Teaching Timetable</h1>
          <p className="text-sm text-[#475569]">
            Assigned lecture schedules, assigned halls, and batch time slots for {teacherClasses.join(' & ')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#CADCF7] text-[#2E5A88]">
            {schedules.length} Weekly Sessions
          </span>
        </div>
      </div>

      {/* Timetable Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
        {DAYS_OF_WEEK.map((day) => {
          const isToday = day === todayName;
          const daySessions = schedules.filter((s) => s.day === day);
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
                    Free day
                  </div>
                ) : (
                  daySessions.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-lg border border-[#CADCF7] bg-[#EEF4FC]/50 p-2.5 shadow-2xs hover:shadow-xs transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-bold text-[#0C263B]">
                          {session.className}
                        </span>
                        <span className="text-[13px] font-sans tabular-nums font-semibold text-[#2E5A88]">
                          {session.startTime}
                        </span>
                      </div>

                      <div className="mt-1 text-xs font-semibold text-[#2E5A88] flex items-center gap-1">
                        <BookOpen size={11} /> {session.subject}
                      </div>

                      <div className="mt-1.5 text-[13px] text-[#475569] font-sans tabular-nums flex items-center gap-1">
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

export default TeacherSchedule;
