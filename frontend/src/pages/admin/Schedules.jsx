import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Plus,
  Edit2,
  Trash2,
  List,
  Grid,
  Filter,
  CheckCircle,
  BookOpen,
} from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { scheduleService, gradesClassesService, teacherService } from '../../services/api';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
];

const Schedules = () => {
  const { addToast } = useToast();
  const [schedules, setSchedules] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // View Mode: 'timetable' or 'list'
  const [viewMode, setViewMode] = useState('timetable');

  // Filters
  const [filterClass, setFilterClass] = useState('all');
  const [filterDay, setFilterDay] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentScheduleId, setCurrentScheduleId] = useState(null);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    className: 'Grade 10-A',
    subject: 'Mathematics',
    teacherName: '',
    day: 'Monday',
    startTime: '08:30',
    endTime: '10:30',
    location: 'Hall A (1st Floor)',
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [schedData, gradesClassesData, teachersData] = await Promise.all([
        scheduleService.getAll(),
        gradesClassesService.getAll(),
        teacherService.getAll(),
      ]);
      setSchedules(schedData);
      setClasses(gradesClassesData.classes || []);
      setSubjects(gradesClassesData.subjects || []);
      setTeachers(teachersData || []);

      if (teachersData.length > 0 && !formData.teacherName) {
        setFormData((prev) => ({ ...prev, teacherName: teachersData[0].fullName }));
      }
    } catch {
      addToast('error', 'Failed to load schedule data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered schedules
  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      const matchClass = filterClass === 'all' || s.className === filterClass;
      const matchDay = filterDay === 'all' || s.day === filterDay;
      return matchClass && matchDay;
    });
  }, [schedules, filterClass, filterDay]);

  // Handle Form Validation
  const validateForm = () => {
    const errors = {};
    if (!formData.className) errors.className = 'Class is required';
    if (!formData.subject) errors.subject = 'Subject is required';
    if (!formData.teacherName.trim()) errors.teacherName = 'Teacher is required';
    if (!formData.day) errors.day = 'Day is required';
    if (!formData.startTime) errors.startTime = 'Start time is required';
    if (!formData.endTime) errors.endTime = 'End time is required';
    if (formData.startTime >= formData.endTime) {
      errors.endTime = 'End time must be after start time';
    }
    if (!formData.location.trim()) errors.location = 'Room or hall is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setCurrentScheduleId(null);
    setFormData({
      className: classes[0]?.name || 'Grade 10-A',
      subject: subjects[0]?.name || 'Mathematics',
      teacherName: teachers[0]?.fullName || '',
      day: 'Monday',
      startTime: '08:30',
      endTime: '10:30',
      location: 'Hall A (1st Floor)',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sched) => {
    setModalMode('edit');
    setCurrentScheduleId(sched.id);
    setFormData({
      className: sched.className,
      subject: sched.subject,
      teacherName: sched.teacherName,
      day: sched.day,
      startTime: sched.startTime,
      endTime: sched.endTime,
      location: sched.location,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      if (modalMode === 'create') {
        const created = await scheduleService.create(formData);
        setSchedules((prev) => [...prev, created]);
        addToast('success', `Schedule created for ${created.className} (${created.subject})!`);
      } else {
        const updated = await scheduleService.update(currentScheduleId, formData);
        setSchedules((prev) =>
          prev.map((s) => (s.id === currentScheduleId ? updated : s))
        );
        addToast('success', `Schedule updated!`);
      }
      setIsModalOpen(false);
    } catch {
      addToast('error', 'Failed to save schedule session.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePromptDelete = (sched) => {
    setDeleteTarget(sched);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsSubmitting(true);
      await scheduleService.delete(deleteTarget.id);
      setSchedules((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      addToast('info', 'Schedule session removed.');
      setIsDeleteConfirmOpen(false);
      setDeleteTarget(null);
    } catch {
      addToast('error', 'Failed to remove schedule.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group schedules by Day for Timetable view
  const schedulesByDay = useMemo(() => {
    const map = {};
    DAYS_OF_WEEK.forEach((d) => (map[d] = []));
    filteredSchedules.forEach((s) => {
      if (map[s.day]) {
        map[s.day].push(s);
      }
    });
    // Sort by startTime
    Object.keys(map).forEach((d) => {
      map[d].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return map;
  }, [filteredSchedules]);

  // List View Columns
  const listColumns = [
    {
      key: 'day',
      label: 'Day',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
          <CalendarIcon size={14} className="text-[#4F7CBC]" />
          {row.day}
        </span>
      ),
    },
    {
      key: 'time',
      label: 'Time Slot',
      render: (row) => (
        <div className="flex items-center gap-1 text-xs text-[#2E5A88] font-sans tabular-nums font-medium">
          <Clock size={12} /> {row.startTime} – {row.endTime}
        </div>
      ),
    },
    {
      key: 'className',
      label: 'Class & Batch',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#CADCF7]/50 text-[#0C263B]">
          {row.className}
        </span>
      ),
    },
    {
      key: 'subject',
      label: 'Subject',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-[#0F172A] text-xs">{row.subject}</span>
      ),
    },
    {
      key: 'teacherName',
      label: 'Teacher',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-[#475569]">
          <User size={13} className="text-[#4F7CBC]" />
          <span>{row.teacherName}</span>
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Room / Hall',
      render: (row) => (
        <div className="flex items-center gap-1 text-xs text-[#475569]">
          <MapPin size={12} className="text-gray-400" />
          <span>{row.location}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
            title="Edit Session"
            aria-label="Edit Session"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={() => handlePromptDelete(row)}
            className="p-1.5 rounded-lg border border-gray-200 text-[#B91C1C] hover:bg-red-50 transition"
            title="Delete Session"
            aria-label="Delete Session"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Class Schedules & Timetable</h1>
          <p className="text-sm text-[#475569]">
            Manage weekly recurring class schedules, teacher hall assignments, and time slots
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Switch View Toggle */}
          <div className="flex items-center rounded-lg border border-[#BAC9C1] bg-white p-1 shadow-xs">
            <button
              onClick={() => setViewMode('timetable')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === 'timetable'
                  ? 'bg-[#2E5A88] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Grid size={14} /> Weekly View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === 'list'
                  ? 'bg-[#2E5A88] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <List size={14} /> List View
            </button>
          </div>

          <Button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
          >
            <Plus size={16} /> New Session
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-[#475569]" />
          <span className="text-xs font-semibold text-[#0F172A]">Filters:</span>
        </div>

        <div className="w-48">
          <Select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            options={[
              { value: 'all', label: 'All Classes' },
              ...classes.map((c) => ({ value: c.name, label: c.name })),
            ]}
          />
        </div>

        <div className="w-44">
          <Select
            value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
            options={[
              { value: 'all', label: 'All Days' },
              ...DAYS_OF_WEEK.map((d) => ({ value: d, label: d })),
            ]}
          />
        </div>

        {(filterClass !== 'all' || filterDay !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilterClass('all');
              setFilterDay('all');
            }}
            className="text-xs text-[#475569]"
          >
            Reset Filters
          </Button>
        )}

        <div className="ml-auto text-xs text-[#475569]">
          Showing <span className="font-semibold text-[#0F172A]">{filteredSchedules.length}</span> sessions
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'timetable' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
          {DAYS_OF_WEEK.map((day) => {
            const daySessions = schedulesByDay[day] || [];
            const isToday =
              new Date().toLocaleDateString('en-US', { weekday: 'long' }) === day;

            return (
              <div
                key={day}
                className={`rounded-card bg-white p-3 shadow-xs border transition flex flex-col ${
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
                    {day}
                  </span>
                  <span className="text-[13px] text-[#475569] font-medium bg-gray-100 px-1.5 py-0.5 rounded-full">
                    {daySessions.length}
                  </span>
                </div>

                {/* Day Sessions List */}
                <div className="space-y-2.5 flex-1">
                  {daySessions.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-[#64748B] italic">
                      No sessions
                    </div>
                  ) : (
                    daySessions.map((session) => (
                      <div
                        key={session.id}
                        className="rounded-lg border border-[#CADCF7] bg-[#EEF4FC]/50 p-2.5 shadow-2xs hover:shadow-xs transition group relative"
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

                        <div className="mt-1 text-[13px] text-[#475569] flex items-center gap-1">
                          <User size={10} className="text-[#4F7CBC]" />
                          <span className="truncate">{session.teacherName}</span>
                        </div>

                        <div className="mt-1 text-[13px] text-[#64748B] flex items-center gap-1">
                          <MapPin size={9} />
                          <span className="truncate">{session.location}</span>
                        </div>

                        {/* Quick edit buttons on hover */}
                        <div className="absolute top-1.5 right-1.5 hidden group-hover:flex items-center gap-1 bg-white/90 rounded px-1 shadow-xs">
                          <button
                            onClick={() => handleOpenEdit(session)}
                            className="p-1 text-[#2E5A88] hover:text-[#0C263B]"
                            title="Edit"
                          >
                            <Edit2 size={11} />
                          </button>
                          <button
                            onClick={() => handlePromptDelete(session)}
                            className="p-1 text-[#B91C1C] hover:text-red-700"
                            title="Delete"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
          <DataTable
            columns={listColumns}
            data={filteredSchedules}
            loading={loading}
            pagination={true}
            pageSize={10}
            emptyMessage="No class schedules found matching selected criteria."
          />
        </div>
      )}

      {/* Modal: Create / Edit Session */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Add Schedule Session' : 'Edit Schedule Session'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Class / Batch" required error={formErrors.className}>
              <Select
                value={formData.className}
                onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                options={classes.map((c) => ({ value: c.name, label: c.name }))}
              />
            </FormField>

            <FormField label="Subject" required error={formErrors.subject}>
              <Select
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                options={subjects.map((s) => ({ value: s.name, label: s.name }))}
              />
            </FormField>
          </div>

          <FormField label="Assigned Teacher" required error={formErrors.teacherName}>
            <Select
              value={formData.teacherName}
              onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
              options={teachers.map((t) => ({ value: t.fullName, label: t.fullName }))}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormField label="Day of Week" required error={formErrors.day}>
              <Select
                value={formData.day}
                onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                options={DAYS_OF_WEEK.map((d) => ({ value: d, label: d }))}
              />
            </FormField>

            <FormField label="Start Time" required error={formErrors.startTime}>
              <Input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </FormField>

            <FormField label="End Time" required error={formErrors.endTime}>
              <Input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </FormField>
          </div>

          <FormField label="Location (Hall or Room)" required error={formErrors.location}>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g. Hall A (1st Floor) or Science Lab 1"
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              {isSubmitting
                ? 'Saving...'
                : modalMode === 'create'
                ? 'Create Session'
                : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Schedule Session"
        message={`Are you sure you want to remove the ${deleteTarget?.className} ${deleteTarget?.subject} session on ${deleteTarget?.day} (${deleteTarget?.startTime} - ${deleteTarget?.endTime})?`}
        confirmText="Delete Session"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default Schedules;
