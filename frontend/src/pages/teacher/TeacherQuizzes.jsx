import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  Calendar,
  Layers,
  Award,
  Clock,
  CheckCircle,
  Eye,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { quizService } from '../../services/api';

const TeacherQuizzes = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const teacherClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const teacherSubjects = user?.subjects || ['Mathematics', 'Science'];

  // Tabs: 'quizzes' (Scheduled quizzes) | 'bank' (Question bank CRUD) | 'results' (Submissions by class)
  const [activeTab, setActiveTab] = useState('quizzes');

  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter for results view
  const [resultQuizFilter, setResultQuizFilter] = useState('all');

  // Modal: Create Quiz
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizForm, setQuizForm] = useState({
    title: '',
    subject: teacherSubjects[0],
    topic: 'Algebra',
    classGrade: teacherClasses[0],
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    durationMins: 30,
    totalMarks: 20,
  });

  // Modal: Question Bank (Add/Edit)
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [questionModalMode, setQuestionModalMode] = useState('create');
  const [currentQuestionId, setCurrentQuestionId] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    subject: teacherSubjects[0],
    topic: 'Algebra',
    question: '',
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    marks: 4,
  });

  // Confirm delete
  const [deleteTargetQuestion, setDeleteTargetQuestion] = useState(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [quizData, questionData, submissionData] = await Promise.all([
        quizService.getQuizzes(),
        quizService.getQuestionBank(),
        quizService.getQuizSubmissions(),
      ]);
      setQuizzes(quizData);
      setQuestions(questionData);
      setSubmissions(submissionData);
    } catch {
      addToast('error', 'Failed to load quizzes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Create Quiz
  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!quizForm.title.trim()) {
      addToast('error', 'Quiz title is required.');
      return;
    }

    try {
      const created = await quizService.createQuiz(quizForm);
      setQuizzes((prev) => [created, ...prev]);
      addToast('success', `Quiz "${created.title}" scheduled for ${created.classGrade}!`);
      setIsQuizModalOpen(false);
      setQuizForm({
        title: '',
        subject: teacherSubjects[0],
        topic: 'Algebra',
        classGrade: teacherClasses[0],
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        durationMins: 30,
        totalMarks: 20,
      });
    } catch {
      addToast('error', 'Failed to schedule quiz.');
    }
  };

  // Handle Question CRUD
  const handleOpenAddQuestion = () => {
    setQuestionModalMode('create');
    setCurrentQuestionId(null);
    setQuestionForm({
      subject: teacherSubjects[0],
      topic: 'Algebra',
      question: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      marks: 4,
    });
    setIsQuestionModalOpen(true);
  };

  const handleOpenEditQuestion = (q) => {
    setQuestionModalMode('edit');
    setCurrentQuestionId(q.id);
    setQuestionForm({
      subject: q.subject,
      topic: q.topic,
      question: q.question,
      options: [...q.options],
      correctOptionIndex: q.correctOptionIndex,
      marks: q.marks,
    });
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!questionForm.question.trim()) {
      addToast('error', 'Question text is required.');
      return;
    }
    if (questionForm.options.some((opt) => !opt.trim())) {
      addToast('error', 'All 4 multiple-choice options must be filled.');
      return;
    }

    try {
      if (questionModalMode === 'create') {
        const created = await quizService.createQuestion(questionForm);
        setQuestions((prev) => [created, ...prev]);
        addToast('success', 'Question added to Question Bank!');
      } else {
        const updated = await quizService.updateQuestion(
          currentQuestionId,
          questionForm
        );
        setQuestions((prev) =>
          prev.map((q) => (q.id === currentQuestionId ? updated : q))
        );
        addToast('success', 'Question updated!');
      }
      setIsQuestionModalOpen(false);
    } catch {
      addToast('error', 'Failed to save question.');
    }
  };

  const handleConfirmDeleteQuestion = async () => {
    if (!deleteTargetQuestion) return;
    try {
      await quizService.deleteQuestion(deleteTargetQuestion.id);
      setQuestions((prev) => prev.filter((q) => q.id !== deleteTargetQuestion.id));
      addToast('info', 'Question removed from question bank.');
      setIsDeleteConfirmOpen(false);
      setDeleteTargetQuestion(null);
    } catch {
      addToast('error', 'Failed to remove question.');
    }
  };

  const filteredSubmissions =
    resultQuizFilter === 'all'
      ? submissions
      : submissions.filter((s) => s.quizId === resultQuizFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Quiz & Question Bank Hub</h1>
          <p className="text-sm text-[#475569]">
            Manage modular question banks, schedule auto-graded quizzes, and monitor class results
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center rounded-lg border border-[#BAC9C1] bg-white p-1 shadow-xs">
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'quizzes'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Clock size={14} /> Active Quizzes ({quizzes.length})
          </button>
          <button
            onClick={() => setActiveTab('bank')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'bank'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <HelpCircle size={14} /> Question Bank ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'results'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Award size={14} /> Class Results
          </button>
        </div>
      </div>

      {/* TAB 1: Scheduled Quizzes */}
      {activeTab === 'quizzes' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button
              onClick={() => setIsQuizModalOpen(true)}
              className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              <Plus size={16} /> Schedule New Quiz
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {quizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#BAC9C1]/30">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#CADCF7]/60 text-[#2E5A88]">
                      {quiz.classGrade}
                    </span>
                    <span
                      className={`text-[13px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        quiz.status === 'active'
                          ? 'bg-[#E3EDD8] text-[#4A7123]'
                          : 'bg-gray-100 text-[#475569]'
                      }`}
                    >
                      {quiz.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0F172A] mt-3">{quiz.title}</h3>
                  <div className="text-xs text-[#2E5A88] font-medium mt-0.5">
                    {quiz.subject} • Topic: {quiz.topic}
                  </div>

                  <div className="mt-4 space-y-1 text-xs text-[#475569]">
                    <div className="flex items-center justify-between">
                      <span>Available Dates:</span>
                      <strong className="text-[#0F172A]">
                        {quiz.startDate} to {quiz.endDate}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Duration & Marks:</span>
                      <strong className="text-[#0F172A]">
                        {quiz.durationMins} mins • {quiz.totalMarks} Marks
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Questions Included:</span>
                      <strong className="text-[#0F172A]">{quiz.questionsCount} items</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#BAC9C1]/30 flex items-center justify-between">
                  <span className="text-[13px] text-[#475569]">Auto-graded</span>
                  <button
                    onClick={() => {
                      setResultQuizFilter(quiz.id);
                      setActiveTab('results');
                    }}
                    className="text-xs text-[#2E5A88] font-bold hover:underline"
                  >
                    View Class Results →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Question Bank (CRUD) */}
      {activeTab === 'bank' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-xs text-[#475569]">
              Filter, search, or build question items by subject and curriculum topic.
            </p>
            <Button
              onClick={handleOpenAddQuestion}
              className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              <Plus size={16} /> Add Question to Bank
            </Button>
          </div>

          <div className="space-y-4">
            {questions.map((q, index) => (
              <div
                key={q.id}
                className="rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-sans tabular-nums text-xs font-bold text-[#2E5A88] bg-[#CADCF7]/40 px-2 py-0.5 rounded">
                      {q.subject}
                    </span>
                    <span className="text-xs text-[#475569] font-medium">
                      Topic: <strong>{q.topic}</strong>
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-[#475569]">
                      {q.marks} Marks
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditQuestion(q)}
                      className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
                      title="Edit Question"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => {
                        setDeleteTargetQuestion(q);
                        setIsDeleteConfirmOpen(true);
                      }}
                      className="p-1.5 rounded-lg border border-gray-200 text-[#B91C1C] hover:bg-red-50 transition"
                      title="Delete Question"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="text-sm font-semibold text-[#0F172A]">
                  Q{index + 1}. {q.question}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                        optIdx === q.correctOptionIndex
                          ? 'bg-[#E3EDD8] border-[#4A7123]/30 text-[#4A7123] font-bold'
                          : 'bg-gray-50 border-gray-200 text-[#475569]'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full flex items-center justify-center font-bold text-[13px] bg-white border border-current">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                      {optIdx === q.correctOptionIndex && (
                        <CheckCircle size={14} className="ml-auto" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Class Results */}
      {activeTab === 'results' && (
        <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#BAC9C1]/30">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Quiz Performance Roster</h2>
              <p className="text-xs text-[#475569]">
                Automated score tracking and passing rates for assigned classes
              </p>
            </div>

            <div className="w-64">
              <Select
                value={resultQuizFilter}
                onChange={(e) => setResultQuizFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Scheduled Quizzes' },
                  ...quizzes.map((q) => ({ value: q.id, label: `${q.title} (${q.classGrade})` })),
                ]}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                <tr>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Quiz Title</th>
                  <th className="py-2.5 px-3 text-center">Score</th>
                  <th className="py-2.5 px-3">Completed On</th>
                  <th className="py-2.5 px-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">
                      {sub.studentName}
                      <span className="block text-[13px] text-[#475569] font-sans tabular-nums">
                        {sub.studentId}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#2E5A88]">
                      {sub.classGrade}
                    </td>
                    <td className="py-2.5 px-3 text-[#0F172A]">{sub.quizTitle}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-[#0F172A]">
                      {sub.score} / {sub.totalMarks} ({Math.round((sub.score / sub.totalMarks) * 100)}%)
                    </td>
                    <td className="py-2.5 px-3 text-[#475569] font-sans tabular-nums">{sub.submittedAt}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[13px] font-semibold ${
                          sub.status === 'Passed'
                            ? 'bg-[#E3EDD8] text-[#4A7123]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Schedule Quiz */}
      <Modal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        title="Schedule Online Quiz"
        size="md"
      >
        <form onSubmit={handleCreateQuiz} className="space-y-4">
          <FormField label="Quiz Title" required>
            <Input
              value={quizForm.title}
              onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
              placeholder="e.g. Quadratic Equations & Roots"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Subject" required>
              <Select
                value={quizForm.subject}
                onChange={(e) => setQuizForm({ ...quizForm, subject: e.target.value })}
                options={teacherSubjects.map((s) => ({ value: s, label: s }))}
              />
            </FormField>

            <FormField label="Curriculum Topic" required>
              <Input
                value={quizForm.topic}
                onChange={(e) => setQuizForm({ ...quizForm, topic: e.target.value })}
                placeholder="e.g. Algebra"
              />
            </FormField>
          </div>

          <FormField label="Target Class Batch" required>
            <Select
              value={quizForm.classGrade}
              onChange={(e) => setQuizForm({ ...quizForm, classGrade: e.target.value })}
              options={teacherClasses.map((c) => ({ value: c, label: c }))}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Available Start Date" required>
              <Input
                type="date"
                value={quizForm.startDate}
                onChange={(e) => setQuizForm({ ...quizForm, startDate: e.target.value })}
              />
            </FormField>

            <FormField label="Deadline End Date" required>
              <Input
                type="date"
                value={quizForm.endDate}
                onChange={(e) => setQuizForm({ ...quizForm, endDate: e.target.value })}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Duration (Minutes)">
              <Input
                type="number"
                min="5"
                max="180"
                value={quizForm.durationMins}
                onChange={(e) =>
                  setQuizForm({ ...quizForm, durationMins: Number(e.target.value) || 30 })
                }
              />
            </FormField>

            <FormField label="Total Marks">
              <Input
                type="number"
                min="5"
                max="100"
                value={quizForm.totalMarks}
                onChange={(e) =>
                  setQuizForm({ ...quizForm, totalMarks: Number(e.target.value) || 20 })
                }
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsQuizModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              Publish & Schedule Quiz
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Question Bank Form */}
      <Modal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        title={questionModalMode === 'create' ? 'Add Question to Bank' : 'Edit Question'}
        size="lg"
      >
        <form onSubmit={handleSaveQuestion} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormField label="Subject" required>
              <Select
                value={questionForm.subject}
                onChange={(e) => setQuestionForm({ ...questionForm, subject: e.target.value })}
                options={teacherSubjects.map((s) => ({ value: s, label: s }))}
              />
            </FormField>

            <FormField label="Topic" required>
              <Input
                value={questionForm.topic}
                onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                placeholder="e.g. Algebra"
              />
            </FormField>

            <FormField label="Marks">
              <Input
                type="number"
                min="1"
                max="20"
                value={questionForm.marks}
                onChange={(e) =>
                  setQuestionForm({ ...questionForm, marks: Number(e.target.value) || 4 })
                }
              />
            </FormField>
          </div>

          <FormField label="Question Prompt" required>
            <textarea
              rows={3}
              value={questionForm.question}
              onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
              placeholder="Enter question text..."
              className="w-full p-2.5 text-xs rounded-lg border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A]"
            />
          </FormField>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#0F172A]">
              Multiple Choice Options (Select radio for correct answer)
            </label>
            {questionForm.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctOption"
                  checked={questionForm.correctOptionIndex === idx}
                  onChange={() => setQuestionForm({ ...questionForm, correctOptionIndex: idx })}
                  className="accent-[#2E5A88] h-4 w-4"
                />
                <span className="text-xs font-bold w-6">{String.fromCharCode(65 + idx)}.</span>
                <Input
                  value={opt}
                  onChange={(e) => {
                    const newOpts = [...questionForm.options];
                    newOpts[idx] = e.target.value;
                    setQuestionForm({ ...questionForm, options: newOpts });
                  }}
                  placeholder={`Option ${String.fromCharCode(65 + idx)} text`}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsQuestionModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              Save Question
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Question Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDeleteQuestion}
        title="Delete Question"
        message="Are you sure you want to remove this question from the Question Bank?"
        confirmText="Delete Question"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default TeacherQuizzes;
