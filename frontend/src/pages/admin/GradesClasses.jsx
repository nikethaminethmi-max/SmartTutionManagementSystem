import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Users,
  Layers,
  GraduationCap,
  Calendar,
  CheckCircle,
} from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { useToast } from '../../context/ToastContext';
import { gradesClassesService, teacherService } from '../../services/api';

const GradesClasses = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('classes'); // 'classes' | 'subjects' | 'grades'

  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalType, setModalType] = useState(null); // 'class' | 'subject' | 'grade' | 'assignTeacher'
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentEditId, setCurrentEditId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forms State
  const [classForm, setClassForm] = useState({
    name: '',
    grade: 'Grade 10',
    room: '',
    primaryTeacher: '',
    capacity: 30,
  });

  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
  });

  const [gradeForm, setGradeForm] = useState({
    name: '',
    level: 10,
  });

  const [assignForm, setAssignForm] = useState({
    classId: '',
    subject: '',
    teacher: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [structData, teacherList] = await Promise.all([
        gradesClassesService.getData(),
        teacherService.getAll(),
      ]);
      setGrades(structData.grades);
      setSubjects(structData.subjects);
      setClasses(structData.classes);
      setTeachers(teacherList);
    } catch {
      addToast('error', 'Failed to load academic structure.');
    } finally {
      setLoading(false);
    }
  };

  // --- Class Handlers ---
  const handleOpenAddClass = () => {
    setModalType('class');
    setModalMode('create');
    setCurrentEditId(null);
    setClassForm({
      name: '',
      grade: grades[0]?.name || 'Grade 10',
      room: '',
      primaryTeacher: teachers[0]?.name || '',
      capacity: 30,
    });
  };

  const handleOpenEditClass = (cls) => {
    setModalType('class');
    setModalMode('edit');
    setCurrentEditId(cls.id);
    setClassForm({
      name: cls.name,
      grade: cls.grade,
      room: cls.room,
      primaryTeacher: cls.primaryTeacher,
      capacity: cls.capacity,
    });
  };

  const handleDeleteClass = async (id) => {
    try {
      await gradesClassesService.deleteClass(id);
      setClasses((prev) => prev.filter((c) => c.id !== id));
      addToast('success', 'Class removed successfully.');
    } catch {
      addToast('error', 'Failed to remove class.');
    }
  };

  // --- Subject Handlers ---
  const handleOpenAddSubject = () => {
    setModalType('subject');
    setModalMode('create');
    setCurrentEditId(null);
    setSubjectForm({ name: '', code: '' });
  };

  const handleOpenEditSubject = (subj) => {
    setModalType('subject');
    setModalMode('edit');
    setCurrentEditId(subj.id);
    setSubjectForm({ name: subj.name, code: subj.code });
  };

  const handleDeleteSubject = async (id) => {
    try {
      await gradesClassesService.deleteSubject(id);
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      addToast('success', 'Subject removed successfully.');
    } catch {
      addToast('error', 'Failed to remove subject.');
    }
  };

  // --- Grade Handlers ---
  const handleOpenAddGrade = () => {
    setModalType('grade');
    setModalMode('create');
    setCurrentEditId(null);
    setGradeForm({ name: '', level: 10 });
  };

  const handleDeleteGrade = async (id) => {
    try {
      await gradesClassesService.deleteGrade(id);
      setGrades((prev) => prev.filter((g) => g.id !== id));
      addToast('success', 'Grade removed successfully.');
    } catch {
      addToast('error', 'Failed to remove grade.');
    }
  };

  // --- Assign Teacher to Class Subject ---
  const handleOpenAssignTeacher = (cls) => {
    setModalType('assignTeacher');
    setAssignForm({
      classId: cls.id,
      subject: subjects[0]?.name || '',
      teacher: teachers[0]?.name || '',
    });
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (modalType === 'class') {
        if (modalMode === 'create') {
          const created = await gradesClassesService.createClass(classForm);
          setClasses((prev) => [...prev, created]);
          addToast('success', `Class ${created.name} created!`);
        } else {
          const updated = await gradesClassesService.updateClass(currentEditId, classForm);
          setClasses((prev) => prev.map((c) => (c.id === currentEditId ? updated : c)));
          addToast('success', `Class ${updated.name} updated!`);
        }
      } else if (modalType === 'subject') {
        if (modalMode === 'create') {
          const created = await gradesClassesService.createSubject(subjectForm);
          setSubjects((prev) => [...prev, created]);
          addToast('success', `Subject ${created.name} created!`);
        } else {
          const updated = await gradesClassesService.updateSubject(currentEditId, subjectForm);
          setSubjects((prev) => prev.map((s) => (s.id === currentEditId ? updated : s)));
          addToast('success', `Subject ${updated.name} updated!`);
        }
      } else if (modalType === 'grade') {
        const created = await gradesClassesService.createGrade(gradeForm);
        setGrades((prev) => [...prev, created]);
        addToast('success', `Grade ${created.name} created!`);
      } else if (modalType === 'assignTeacher') {
        const targetClass = classes.find((c) => c.id === assignForm.classId);
        if (targetClass) {
          const existing = targetClass.subjectAssignments || [];
          const updatedAssignments = [
            ...existing.filter((a) => a.subject !== assignForm.subject),
            { subject: assignForm.subject, teacher: assignForm.teacher },
          ];
          const updated = await gradesClassesService.updateClass(targetClass.id, {
            ...targetClass,
            subjectAssignments: updatedAssignments,
          });
          setClasses((prev) => prev.map((c) => (c.id === targetClass.id ? updated : c)));
          addToast(
            'success',
            `Assigned ${assignForm.teacher} to ${assignForm.subject} for ${targetClass.name}!`
          );
        }
      }
      setModalType(null);
    } catch {
      addToast('error', 'Operation failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Grades, Subjects & Classes</h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Configure tuition academic divisions and assign subject teachers to specific classes.
          </p>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex border-b border-gray-200 gap-2">
        {[
          { key: 'classes', label: 'Classes & Batches', icon: BookOpen, count: classes.length },
          { key: 'subjects', label: 'Subjects Curriculum', icon: Layers, count: subjects.length },
          { key: 'grades', label: 'Grade Levels', icon: GraduationCap, count: grades.length },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-semibold text-sm transition ${
                activeTab === t.key
                  ? 'border-[#2E5A88] text-[#2E5A88]'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Icon size={16} />
              <span>{t.label}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-[#0F172A]">
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Classes & Batches */}
      {activeTab === 'classes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-[#0F172A]">Active Tuition Batches</h2>
            <Button variant="primary" icon={Plus} size="sm" onClick={handleOpenAddClass}>
              Create New Class
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="rounded-card-lg bg-white p-5 shadow-sm border border-[#BAC9C1]/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#2E5A88] uppercase tracking-wider">
                        {cls.grade}
                      </span>
                      <h3 className="text-lg font-bold text-[#0F172A] mt-0.5">{cls.name}</h3>
                      <p className="text-xs text-[#475569] mt-1 flex items-center gap-2">
                        <span>Room: <strong className="text-[#0F172A]">{cls.room}</strong></span>
                        <span>•</span>
                        <span>Class Teacher: <strong className="text-[#0F172A]">{cls.primaryTeacher}</strong></span>
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleOpenEditClass(cls)}
                        className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
                        title="Edit Class Info"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteClass(cls.id)}
                        className="p-1.5 rounded-lg border border-gray-200 text-[#B91C1C] hover:bg-red-50 transition"
                        title="Delete Class"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Enrollment Progress */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="flex justify-between text-xs text-[#475569] mb-1">
                      <span>Enrollment</span>
                      <span className="font-semibold text-[#0F172A]">
                        {cls.enrolledCount} / {cls.capacity} Students
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-[#2E5A88] h-2 rounded-full"
                        style={{ width: `${Math.min(100, (cls.enrolledCount / cls.capacity) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Subject Teachers Assignments */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#0F172A]">Subject Instructors</span>
                      <button
                        onClick={() => handleOpenAssignTeacher(cls)}
                        className="text-xs text-[#2E5A88] font-semibold underline hover:text-[#254b73]"
                      >
                        + Assign Teacher
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {cls.subjectAssignments && cls.subjectAssignments.length > 0 ? (
                        cls.subjectAssignments.map((a, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs p-2 rounded-lg bg-gray-50 border border-gray-100"
                          >
                            <span className="font-medium text-[#0F172A]">{a.subject}</span>
                            <span className="text-[#2E5A88] font-semibold">{a.teacher}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-[#475569] italic">No subject instructors assigned yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Subjects Curriculum */}
      {activeTab === 'subjects' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-[#0F172A]">Curriculum Subjects</h2>
            <Button variant="primary" icon={Plus} size="sm" onClick={handleOpenAddSubject}>
              Add Subject
            </Button>
          </div>

          <div className="rounded-card-lg bg-white overflow-hidden shadow-sm border border-[#BAC9C1]/30">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-[#475569] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Subject Code</th>
                  <th className="px-5 py-3.5">Subject Name</th>
                  <th className="px-5 py-3.5">Grades Covered</th>
                  <th className="px-5 py-3.5">Assigned Faculty</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {subjects.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3.5 font-bold text-[#2E5A88]">{s.code}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#0F172A]">{s.name}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1 flex-wrap">
                        {s.grades?.map((g) => (
                          <span key={g} className="px-2 py-0.5 rounded bg-gray-100 text-[#475569] font-medium">
                            {g}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1 flex-wrap">
                        {s.assignedTeachers && s.assignedTeachers.length > 0 ? (
                          s.assignedTeachers.map((t) => (
                            <span key={t} className="px-2 py-0.5 rounded-full bg-[#E3EDD8] text-[#4A7123] font-semibold">
                              {t}
                            </span>
                          ))
                        ) : (
                          <span className="text-[#475569] italic">Unassigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditSubject(s)}
                          className="p-1 rounded text-[#2E5A88] hover:bg-gray-100"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteSubject(s.id)}
                          className="p-1 rounded text-[#B91C1C] hover:bg-gray-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Grades */}
      {activeTab === 'grades' && (
        <div className="space-y-4 max-w-2xl">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-[#0F172A]">Grade Levels</h2>
            <Button variant="primary" icon={Plus} size="sm" onClick={handleOpenAddGrade}>
              Add Grade Level
            </Button>
          </div>

          <div className="rounded-card-lg bg-white overflow-hidden shadow-sm border border-[#BAC9C1]/30">
            <div className="divide-y divide-gray-100">
              {grades.map((g) => (
                <div key={g.id} className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <h3 className="font-bold text-[#0F172A]">{g.name}</h3>
                    <p className="text-xs text-[#475569]">Level: Grade {g.level} • {g.studentCount} Students Enrolled</p>
                  </div>
                  <button
                    onClick={() => handleDeleteGrade(g.id)}
                    className="p-1.5 rounded text-[#B91C1C] hover:bg-red-50 transition"
                    title="Delete Grade"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal - Class / Subject / Grade / Assign Teacher */}
      <Modal
        isOpen={!!modalType}
        onClose={() => setModalType(null)}
        title={
          modalType === 'class'
            ? modalMode === 'create' ? 'Create Class Batch' : 'Edit Class Batch'
            : modalType === 'subject'
            ? modalMode === 'create' ? 'Add Subject' : 'Edit Subject'
            : modalType === 'grade'
            ? 'Add Grade Level'
            : 'Assign Teacher to Class Subject'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalType(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveModal} loading={isSubmitting}>
              Save
            </Button>
          </>
        }
      >
        {/* Class Form */}
        {modalType === 'class' && (
          <form className="space-y-4">
            <FormField label="Class Name" required>
              <Input
                placeholder="e.g. Grade 10-C"
                value={classForm.name}
                onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Grade Level" required>
                <Select
                  value={classForm.grade}
                  onChange={(e) => setClassForm({ ...classForm, grade: e.target.value })}
                  options={grades.map((g) => ({ value: g.name, label: g.name }))}
                />
              </FormField>
              <FormField label="Room / Hall" required>
                <Input
                  placeholder="e.g. Room 204"
                  value={classForm.room}
                  onChange={(e) => setClassForm({ ...classForm, room: e.target.value })}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Class In-Charge Teacher">
                <Select
                  value={classForm.primaryTeacher}
                  onChange={(e) => setClassForm({ ...classForm, primaryTeacher: e.target.value })}
                  options={teachers.map((t) => ({ value: t.name, label: t.name }))}
                />
              </FormField>
              <FormField label="Student Capacity">
                <Input
                  type="number"
                  value={classForm.capacity}
                  onChange={(e) => setClassForm({ ...classForm, capacity: Number(e.target.value) })}
                />
              </FormField>
            </div>
          </form>
        )}

        {/* Subject Form */}
        {modalType === 'subject' && (
          <form className="space-y-4">
            <FormField label="Subject Name" required>
              <Input
                placeholder="e.g. Sinhala Language"
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
              />
            </FormField>
            <FormField label="Subject Code" required>
              <Input
                placeholder="e.g. SIN"
                value={subjectForm.code}
                onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value.toUpperCase() })}
              />
            </FormField>
          </form>
        )}

        {/* Grade Form */}
        {modalType === 'grade' && (
          <form className="space-y-4">
            <FormField label="Grade Name" required>
              <Input
                placeholder="e.g. Grade 12"
                value={gradeForm.name}
                onChange={(e) => setGradeForm({ ...gradeForm, name: e.target.value })}
              />
            </FormField>
            <FormField label="Grade Numeric Level" required>
              <Input
                type="number"
                value={gradeForm.level}
                onChange={(e) => setGradeForm({ ...gradeForm, level: Number(e.target.value) })}
              />
            </FormField>
          </form>
        )}

        {/* Assign Teacher Form */}
        {modalType === 'assignTeacher' && (
          <form className="space-y-4">
            <p className="text-xs text-[#475569]">
              Assign an instructor to handle a specific subject curriculum for this batch.
            </p>
            <FormField label="Select Subject" required>
              <Select
                value={assignForm.subject}
                onChange={(e) => setAssignForm({ ...assignForm, subject: e.target.value })}
                options={subjects.map((s) => ({ value: s.name, label: s.name }))}
              />
            </FormField>
            <FormField label="Assign Faculty Teacher" required>
              <Select
                value={assignForm.teacher}
                onChange={(e) => setAssignForm({ ...assignForm, teacher: e.target.value })}
                options={teachers.map((t) => ({ value: t.name, label: t.name }))}
              />
            </FormField>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default GradesClasses;
