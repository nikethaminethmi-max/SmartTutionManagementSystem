import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Eye,
  Save,
  Layers,
  BookOpen,
  Award,
  AlertCircle,
  Clock,
  Filter,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { marksService, studentService } from '../../services/api';

const TeacherMarks = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const assignedClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const assignedSubjects = user?.subjects || ['Mathematics', 'Science'];

  // Tabs: 'entry' (Direct teacher entry) | 'queue' (Student submissions verification)
  const [activeTab, setActiveTab] = useState('entry');

  // Direct Entry State
  const [selectedClass, setSelectedClass] = useState(assignedClasses[0]);
  const [selectedSubject, setSelectedSubject] = useState(assignedSubjects[0]);
  const [assessmentType, setAssessmentType] = useState('Monthly Test');
  const [testTitle, setTestTitle] = useState('Unit 3 Evaluation');
  const [maxScore, setMaxScore] = useState(100);
  const [students, setStudents] = useState([]);
  const [enteredMarks, setEnteredMarks] = useState({}); // { [studentId]: number }
  const [isSaving, setIsSaving] = useState(false);

  // Verification Queue State
  const [queueItems, setQueueItems] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [selectedPreviewImage, setSelectedPreviewImage] = useState(null);
  const [rejectModalItem, setRejectModalItem] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchClassStudents = async () => {
    try {
      const allStudents = await studentService.getAll();
      const filtered = allStudents.filter((s) => s.classGrade === selectedClass);
      setStudents(filtered);

      // Pre-fill initial marks
      const initialMap = {};
      filtered.forEach((s) => {
        initialMap[s.id] = s.marks || 75;
      });
      setEnteredMarks(initialMap);
    } catch {
      addToast('error', 'Failed to load class students.');
    }
  };

  const fetchVerificationQueue = async () => {
    try {
      setLoadingQueue(true);
      const items = await marksService.getVerificationQueue();
      // Filter for teacher's assigned classes
      const teacherQueue = items.filter((item) =>
        assignedClasses.includes(item.classGrade)
      );
      setQueueItems(teacherQueue);
    } catch {
      addToast('error', 'Failed to load verification queue.');
    } finally {
      setLoadingQueue(false);
    }
  };

  useEffect(() => {
    fetchClassStudents();
  }, [selectedClass]);

  useEffect(() => {
    fetchVerificationQueue();
  }, []);

  const handleMarkChange = (studentId, val) => {
    const num = Math.min(Number(maxScore), Math.max(0, Number(val) || 0));
    setEnteredMarks((prev) => ({ ...prev, [studentId]: num }));
  };

  const handleSaveMarks = async () => {
    try {
      setIsSaving(true);
      const payload = students.map((s) => ({
        studentId: s.id,
        studentName: s.fullName,
        subject: selectedSubject,
        assessmentType,
        testTitle,
        marks: enteredMarks[s.id] ?? s.marks,
        maxScore,
      }));

      await marksService.saveTeacherEnteredMarks(payload);
      addToast(
        'success',
        `Marks saved for ${selectedClass} (${selectedSubject})! Risk calculations re-evaluated.`
      );
    } catch {
      addToast('error', 'Failed to save marks.');
    } finally {
      setIsSaving(false);
    }
  };

  // Verification Actions
  const handleVerify = async (item) => {
    try {
      await marksService.verifyMark(item.id);
      setQueueItems((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'verified' } : q))
      );
      addToast(
        'success',
        `Verified mark of ${item.submittedMarks}% for ${item.studentName}! Profile updated.`
      );
    } catch {
      addToast('error', 'Failed to verify mark.');
    }
  };

  const handlePromptReject = (item) => {
    setRejectModalItem(item);
    setRejectionReason('Report card photo is illegible or does not match entered subject.');
  };

  const handleConfirmReject = async () => {
    if (!rejectModalItem) return;
    try {
      await marksService.rejectMark(rejectModalItem.id, rejectionReason);
      setQueueItems((prev) =>
        prev.map((q) =>
          q.id === rejectModalItem.id
            ? { ...q, status: 'rejected', rejectionReason }
            : q
        )
      );
      addToast('info', `Mark rejected for ${rejectModalItem.studentName}.`);
      setRejectModalItem(null);
    } catch {
      addToast('error', 'Failed to reject mark.');
    }
  };

  const pendingCount = queueItems.filter((i) => i.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Marks & Gradebook Management</h1>
          <p className="text-sm text-[#475569]">
            Enter monthly/term evaluation marks and verify student-submitted report card slips
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center rounded-lg border border-[#BAC9C1] bg-white p-1 shadow-xs">
          <button
            onClick={() => setActiveTab('entry')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'entry'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <FileText size={14} /> Enter Test Marks
          </button>
          <button
            onClick={() => setActiveTab('queue')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'queue'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Award size={14} /> Verification Queue
            {pendingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[13px] bg-[#B45309] text-white font-bold">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: Enter Test Marks */}
      {activeTab === 'entry' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex flex-wrap items-center gap-4">
            <div className="w-44">
              <FormField label="Class / Batch">
                <Select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  options={assignedClasses.map((c) => ({ value: c, label: c }))}
                />
              </FormField>
            </div>

            <div className="w-44">
              <FormField label="Subject">
                <Select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  options={assignedSubjects.map((s) => ({ value: s, label: s }))}
                />
              </FormField>
            </div>

            <div className="w-44">
              <FormField label="Assessment Type">
                <Select
                  value={assessmentType}
                  onChange={(e) => setAssessmentType(e.target.value)}
                  options={[
                    { value: 'Monthly Test', label: 'Monthly Test' },
                    { value: 'Term Exam', label: 'Term Exam' },
                    { value: 'Practical Assignment', label: 'Practical Assignment' },
                  ]}
                />
              </FormField>
            </div>

            <div className="w-52">
              <FormField label="Test / Exam Title">
                <Input
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  placeholder="e.g. Unit 3 Test"
                />
              </FormField>
            </div>

            <div className="ml-auto self-end">
              <Button
                onClick={handleSaveMarks}
                disabled={isSaving}
                className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
              >
                <Save size={15} /> {isSaving ? 'Saving...' : 'Save & Recalculate Risk'}
              </Button>
            </div>
          </div>

          {/* Student Marks Table */}
          <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
            <div className="p-4 border-b border-[#BAC9C1]/30 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Student Grade Sheet: {selectedClass} • {selectedSubject}
                </h2>
                <p className="text-xs text-[#475569]">
                  Entered marks contribute to the weighted average risk calculation
                </p>
              </div>
              <span className="text-xs text-[#475569] font-medium">
                Max Marks: <strong className="text-[#0F172A]">{maxScore}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Student ID</th>
                    <th className="py-3 px-4 font-semibold">Student Name</th>
                    <th className="py-3 px-4 font-semibold">Current Risk Status</th>
                    <th className="py-3 px-4 font-semibold text-center w-36">
                      Marks ({maxScore})
                    </th>
                    <th className="py-3 px-4 font-semibold text-center">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.map((student) => {
                    const score = enteredMarks[student.id] ?? 0;
                    const gradeLetter =
                      score >= 75 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'S' : 'F';

                    return (
                      <tr key={student.id} className="hover:bg-gray-50/70 transition">
                        <td className="py-3 px-4 font-sans tabular-nums font-medium text-[#2E5A88]">
                          {student.id}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#0F172A]">
                          {student.fullName}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[13px] font-semibold uppercase ${
                              student.riskStatus === 'safe'
                                ? 'bg-[#E3EDD8] text-[#4A7123]'
                                : student.riskStatus === 'warning'
                                ? 'bg-[#FEF3C7] text-[#B45309]'
                                : 'bg-[#FEE2E2] text-[#B91C1C]'
                            }`}
                          >
                            {student.riskStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            min="0"
                            max={maxScore}
                            value={enteredMarks[student.id] ?? ''}
                            onChange={(e) =>
                              handleMarkChange(student.id, e.target.value)
                            }
                            className="w-24 text-center py-1 px-2 text-xs font-bold rounded border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A]"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block w-6 text-center font-bold text-xs py-0.5 rounded ${
                              gradeLetter === 'A'
                                ? 'bg-[#E3EDD8] text-[#4A7123]'
                                : gradeLetter === 'B' || gradeLetter === 'C'
                                ? 'bg-[#CADCF7]/50 text-[#2E5A88]'
                                : 'bg-red-100 text-[#B91C1C]'
                            }`}
                          >
                            {gradeLetter}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Verification Queue */}
      {activeTab === 'queue' && (
        <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
          <div className="p-4 border-b border-[#BAC9C1]/30 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">
                Student Submission Verification Queue
              </h2>
              <p className="text-xs text-[#475569]">
                Only verified marks count towards a student's official progress record and risk rating
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#CADCF7] text-[#2E5A88]">
              {queueItems.length} Submissions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                <tr>
                  <th className="py-3 px-4 font-semibold">Student</th>
                  <th className="py-3 px-4 font-semibold">Assessment</th>
                  <th className="py-3 px-4 font-semibold text-center">Submitted Score</th>
                  <th className="py-3 px-4 font-semibold text-center">Report Card Proof</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {queueItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0F172A]">{item.studentName}</div>
                      <div className="text-[13px] text-[#475569] font-sans tabular-nums">
                        {item.studentId} • {item.classGrade}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#0F172A]">{item.testName}</div>
                      <div className="text-[13px] text-[#2E5A88]">
                        {item.subject} ({item.assessmentType})
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-sm text-[#0F172A]">
                        {item.submittedMarks}
                      </span>{' '}
                      <span className="text-[#475569]">/ {item.maxMarks}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setSelectedPreviewImage(item)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#BAC9C1] text-xs font-semibold text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
                      >
                        <Eye size={13} /> View Slip
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          item.status === 'verified'
                            ? 'bg-[#E3EDD8] text-[#4A7123]'
                            : item.status === 'rejected'
                            ? 'bg-[#FEE2E2] text-[#B91C1C]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {item.status === 'verified' && <CheckCircle size={12} />}
                        {item.status === 'rejected' && <XCircle size={12} />}
                        {item.status === 'pending' && <Clock size={12} />}
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.status === 'pending' ? (
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleVerify(item)}
                            className="bg-[#4A7123] text-white hover:bg-[#3d5e1c] text-xs py-1 px-2.5"
                          >
                            Verify
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePromptReject(item)}
                            className="border-red-200 text-[#B91C1C] hover:bg-red-50 text-xs py-1 px-2.5"
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs italic">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Preview Report Card Image */}
      <Modal
        isOpen={!!selectedPreviewImage}
        onClose={() => setSelectedPreviewImage(null)}
        title={`Report Card Proof: ${selectedPreviewImage?.studentName}`}
        size="lg"
      >
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden border border-[#BAC9C1] bg-gray-900 flex items-center justify-center max-h-[460px]">
            <img
              src={selectedPreviewImage?.reportCardUrl}
              alt="Report card slip proof"
              className="object-contain max-h-[460px] w-auto"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-[#475569] bg-gray-50 p-3 rounded-lg border">
            <div>
              <strong>Assessment:</strong> {selectedPreviewImage?.testName} (
              {selectedPreviewImage?.subject})
            </div>
            <div>
              <strong>Reported Marks:</strong>{' '}
              <span className="text-[#2E5A88] font-bold text-sm">
                {selectedPreviewImage?.submittedMarks}%
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => setSelectedPreviewImage(null)}
            >
              Close Preview
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: Reject Submission */}
      <Modal
        isOpen={!!rejectModalItem}
        onClose={() => setRejectModalItem(null)}
        title="Reject Mark Submission"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#475569]">
            Provide feedback explaining why the submitted mark for{' '}
            <strong>{rejectModalItem?.studentName}</strong> is rejected. The student will be notified.
          </p>

          <FormField label="Rejection Reason" required>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-2.5 text-xs rounded-lg border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A]"
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setRejectModalItem(null)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmReject}
              className="bg-[#B91C1C] text-white hover:bg-red-800"
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TeacherMarks;
