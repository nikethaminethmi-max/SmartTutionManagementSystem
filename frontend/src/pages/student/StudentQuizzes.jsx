import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  HelpCircle,
  Play,
  Clock,
  CheckCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Award,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { quizService } from '../../services/api';

const StudentQuizzes = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();

  const studentId = user?.studentId || 'ST-2026-0001';
  const studentName = user?.name || 'Kasun Silva';

  // Screen modes: 'list' | 'taking' | 'result'
  const [mode, setMode] = useState('list');

  // Quiz Lists
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Quiz Taking State
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]); // 10 random questions
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionIndex]: optionIndex }
  const [secondsRemaining, setSecondsRemaining] = useState(900); // 15 mins default
  const [isSubmitConfirmOpen, setIsSubmitConfirmOpen] = useState(false);

  // Quiz Result State
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        const data = await quizService.getQuizzes();
        setQuizzes(data);

        // Check if query param ?attempt=QZ-XXX was passed
        const attemptId = searchParams.get('attempt');
        if (attemptId) {
          const target = data.find((q) => q.id === attemptId);
          if (target) {
            startQuiz(target);
          }
        }
      } catch {
        addToast('error', 'Failed to load quizzes.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [searchParams]);

  // Timer countdown while taking quiz
  useEffect(() => {
    let timer;
    if (mode === 'taking' && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleAutoSubmitOnTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [mode, secondsRemaining]);

  const startQuiz = async (quiz) => {
    try {
      setLoading(true);
      // Fetch 10 random shuffled questions
      const questions = await quizService.getRandomQuizQuestions(quiz.id, 10);
      setActiveQuiz(quiz);
      setQuizQuestions(questions);
      setCurrentQIndex(0);
      setAnswers({});
      setSecondsRemaining((quiz.durationMins || 15) * 60);
      setMode('taking');
    } catch {
      addToast('error', 'Failed to initialize quiz session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qIdx, optIdx) => {
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleAutoSubmitOnTimeout = () => {
    addToast('warning', 'Time has expired! Submitting answers automatically.');
    processSubmission();
  };

  const processSubmission = async () => {
    // Score calculation
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correctOptionIndex) {
        correctCount++;
      }
    });

    const totalQuestions = quizQuestions.length;
    const finalScore = correctCount * 4;
    const maxScore = totalQuestions * 4;
    const percentage = Math.round((finalScore / maxScore) * 100);
    const passed = percentage >= 50;

    const resultPayload = {
      quizId: activeQuiz.id,
      quizTitle: activeQuiz.title,
      studentId,
      studentName,
      classGrade: activeQuiz.classGrade,
      score: finalScore,
      totalMarks: maxScore,
      percentage,
      status: passed ? 'Passed' : 'Failed',
      correctCount,
      totalQuestions,
      answers,
      questions: quizQuestions,
    };

    await quizService.submitQuizAttempt(resultPayload);
    setQuizResult(resultPayload);
    setMode('result');
    setIsSubmitConfirmOpen(false);
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  // Progress percentage
  const answeredCount = Object.keys(answers).length;
  const progressPercent = quizQuestions.length > 0 ? (answeredCount / quizQuestions.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* SCREEN 1: List of Available Quizzes */}
      {mode === 'list' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">My Quizzes & Evaluations</h1>
            <p className="text-sm text-[#475569]">
              Attempt scheduled topic quizzes to reinforce learning and earn continuous assessment marks
            </p>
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
                      {quiz.subject}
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
                  <div className="text-xs text-[#475569] mt-0.5 font-medium">
                    Topic: <strong>{quiz.topic}</strong>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-[#475569]">
                    <div className="flex items-center justify-between">
                      <span>Questions:</span>
                      <strong className="text-[#0F172A]">10 Questions (Randomized)</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Allotted Time:</span>
                      <strong className="text-[#0F172A]">{quiz.durationMins || 15} Minutes</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Deadline:</span>
                      <strong className="text-[#0F172A]">{quiz.endDate}</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#BAC9C1]/30 flex justify-end">
                  {quiz.status === 'active' ? (
                    <Button
                      onClick={() => startQuiz(quiz)}
                      className="bg-[#2E5A88] text-white hover:bg-[#23476d] text-xs flex items-center gap-1.5"
                    >
                      <Play size={13} /> Start Assessment
                    </Button>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Quiz Closed</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCREEN 2: Quiz Taking Screen */}
      {mode === 'taking' && quizQuestions.length > 0 && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Sticky Timer & Progress Top Bar */}
          <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex items-center justify-between gap-4 sticky top-16 z-10">
            <div>
              <span className="text-xs text-[#475569] font-medium">{activeQuiz?.title}</span>
              <div className="text-sm font-bold text-[#0F172A]">
                Question {currentQIndex + 1} of {quizQuestions.length}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Timer indicator */}
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-sans tabular-nums font-bold text-sm ${
                  secondsRemaining < 180
                    ? 'bg-red-50 text-[#B91C1C] border-red-300 animate-pulse'
                    : 'bg-[#CADCF7]/30 text-[#2E5A88] border-[#CADCF7]'
                }`}
              >
                <Clock size={16} />
                <span>{formatTimer(secondsRemaining)}</span>
              </div>

              <Button
                size="sm"
                onClick={() => setIsSubmitConfirmOpen(true)}
                className="bg-[#4A7123] text-white hover:bg-[#3d5e1c] text-xs font-semibold"
              >
                Submit Quiz
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full bg-[#2E5A88] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 space-y-5">
            <div className="flex items-center justify-between text-xs text-[#475569] pb-3 border-b border-[#BAC9C1]/30">
              <span className="font-semibold text-[#2E5A88]">
                Topic: {quizQuestions[currentQIndex].topic}
              </span>
              <span>Worth {quizQuestions[currentQIndex].marks || 4} Marks</span>
            </div>

            <h2 className="text-base font-bold text-[#0F172A] leading-relaxed">
              Q{currentQIndex + 1}. {quizQuestions[currentQIndex].question}
            </h2>

            {/* Multiple Choice Options */}
            <div className="space-y-3 pt-2">
              {quizQuestions[currentQIndex].options.map((option, optIdx) => {
                const isSelected = answers[currentQIndex] === optIdx;

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQIndex, optIdx)}
                    className={`w-full text-left p-4 rounded-xl border transition flex items-center gap-3 ${
                      isSelected
                        ? 'border-[#2E5A88] bg-[#CADCF7]/25 ring-2 ring-[#2E5A88]/20 text-[#0F172A]'
                        : 'border-[#BAC9C1]/60 hover:bg-gray-50 text-[#475569]'
                    }`}
                  >
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'bg-[#2E5A88] text-white'
                          : 'bg-gray-100 text-[#475569]'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="text-sm font-medium">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-[#BAC9C1]/30">
              <Button
                variant="outline"
                size="sm"
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex((p) => p - 1)}
                className="flex items-center gap-1 text-xs text-[#475569]"
              >
                <ChevronLeft size={14} /> Previous
              </Button>

              {currentQIndex < quizQuestions.length - 1 ? (
                <Button
                  size="sm"
                  onClick={() => setCurrentQIndex((p) => p + 1)}
                  className="flex items-center gap-1 bg-[#2E5A88] text-white hover:bg-[#23476d] text-xs"
                >
                  Next Question <ChevronRight size={14} />
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setIsSubmitConfirmOpen(true)}
                  className="bg-[#4A7123] text-white hover:bg-[#3d5e1c] text-xs"
                >
                  Review & Submit
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 3: Result & Comprehensive Review */}
      {mode === 'result' && quizResult && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 text-center space-y-4">
            <div
              className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${
                quizResult.status === 'Passed'
                  ? 'bg-[#E3EDD8] text-[#4A7123]'
                  : 'bg-[#FEE2E2] text-[#B91C1C]'
              }`}
            >
              {quizResult.status === 'Passed' ? <Award size={36} /> : <AlertTriangle size={36} />}
            </div>

            <h2 className="text-2xl font-bold text-[#0F172A]">
              {quizResult.status === 'Passed' ? 'Congratulations! Quiz Passed' : 'Quiz Completed'}
            </h2>
            <p className="text-sm text-[#475569]">
              {quizResult.quizTitle} • Evaluated for {quizResult.studentName}
            </p>

            {/* Score Box */}
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto py-3">
              <div className="p-3 rounded-lg bg-[#CADCF7]/25 border border-[#CADCF7]">
                <div className="text-[13px] text-[#475569] font-medium">Final Score</div>
                <div className="text-xl font-bold text-[#2E5A88]">
                  {quizResult.score} / {quizResult.totalMarks}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#CADCF7]/25 border border-[#CADCF7]">
                <div className="text-[13px] text-[#475569] font-medium">Percentage</div>
                <div className="text-xl font-bold text-[#2E5A88]">{quizResult.percentage}%</div>
              </div>
              <div className="p-3 rounded-lg bg-[#CADCF7]/25 border border-[#CADCF7]">
                <div className="text-[13px] text-[#475569] font-medium">Accuracy</div>
                <div className="text-xl font-bold text-[#2E5A88]">
                  {quizResult.correctCount}/{quizResult.totalQuestions}
                </div>
              </div>
            </div>

            <Button
              onClick={() => {
                setMode('list');
                setQuizResult(null);
              }}
              className="bg-[#2E5A88] text-white hover:bg-[#23476d] text-xs"
            >
              Return to Quizzes Hub
            </Button>
          </div>

          {/* Full Question Review */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 space-y-4">
            <h3 className="text-base font-bold text-[#0F172A] pb-2 border-b border-[#BAC9C1]/30">
              Answer Review & Explanations
            </h3>

            <div className="space-y-4">
              {quizResult.questions.map((q, idx) => {
                const userAns = quizResult.answers[idx];
                const isCorrect = userAns === q.correctOptionIndex;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-xs space-y-2 ${
                      isCorrect ? 'bg-green-50/40 border-green-200' : 'bg-red-50/40 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F172A]">Q{idx + 1}. {q.question}</span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded ${
                          isCorrect ? 'bg-[#E3EDD8] text-[#4A7123]' : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>

                    <div className="text-[#475569] space-y-1">
                      <div>
                        Your Answer:{' '}
                        <strong className={isCorrect ? 'text-[#4A7123]' : 'text-[#B91C1C]'}>
                          {userAns !== undefined
                            ? `${String.fromCharCode(65 + userAns)}. ${q.options[userAns]}`
                            : 'Unanswered'}
                        </strong>
                      </div>
                      {!isCorrect && (
                        <div>
                          Correct Answer:{' '}
                          <strong className="text-[#4A7123]">
                            {String.fromCharCode(65 + q.correctOptionIndex)}. {q.options[q.correctOptionIndex]}
                          </strong>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog on Submit */}
      <ConfirmDialog
        isOpen={isSubmitConfirmOpen}
        onClose={() => setIsSubmitConfirmOpen(false)}
        onConfirm={processSubmission}
        title="Submit Quiz Assessment"
        message={`You have answered ${answeredCount} of ${quizQuestions.length} questions. Are you ready to submit your answers?`}
        confirmText="Confirm & Submit"
        cancelText="Review Answers"
        variant="primary"
      />
    </div>
  );
};

export default StudentQuizzes;
