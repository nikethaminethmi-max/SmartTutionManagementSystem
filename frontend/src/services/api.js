const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const AUTH_STORAGE_KEY = 'classcore_session';

/**
 * Helper for making real API calls (used when USE_MOCK is false).
 * @param {string} endpoint - API endpoint path
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<any>} Parsed JSON response
 */
async function fetchAPI(endpoint, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  try {
    const savedSession = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
    const token = savedSession?.token;
    if (token && token !== 'mock-jwt-token' && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  const responseText = await response.text();
  let responseBody = null;
  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = responseText;
    }
  }
  if (!response.ok) {
    const detail = responseBody && typeof responseBody === 'object'
      ? responseBody.detail || responseBody.message
      : responseBody;
    throw new Error(
      typeof detail === 'string' ? detail : `API request failed (${response.status})`
    );
  }
  if (responseBody === null && responseText) {
    throw new Error(`API returned an invalid response for ${endpoint}.`);
  }
  return responseBody;
}

import mockUsers from '../mock/users.json';
import initialTeachers from '../mock/teachers.json';
import initialStudents from '../mock/students.json';
import initialGradesClasses from '../mock/gradesClasses.json';
import initialParents from '../mock/parents.json';
import initialSchedules from '../mock/schedules.json';
import initialAlerts from '../mock/alerts.json';
import studentDetailsData from '../mock/studentDetails.json';
import initialRiskRules from '../config/riskRules';
import initialQuizzesData from '../mock/quizzes.json';
import initialMarksVerification from '../mock/marksVerification.json';
import initialStudyMaterials from '../mock/studyMaterials.json';

// In-memory mock databases initialized from json files
let mockTeachers = [...initialTeachers];
let mockStudents = [...initialStudents];
let mockGrades = [...initialGradesClasses.grades];
let mockSubjects = [...initialGradesClasses.subjects];
let mockClasses = [...initialGradesClasses.classes];
let mockParents = [...initialParents];
let mockSchedules = [...initialSchedules];
let mockAlerts = [...initialAlerts];
let currentRiskRules = JSON.parse(JSON.stringify(initialRiskRules));

let mockQuizzes = [...initialQuizzesData.quizzes];
let mockQuestionBank = [...initialQuizzesData.questionBank];
let mockQuizSubmissions = [...initialQuizzesData.quizSubmissions];
let mockMarksVerification = [...initialMarksVerification];
let mockStudyMaterials = [...initialStudyMaterials];

export const authService = {
  /**
   * Authenticate a user by email/studentId and password.
   * @param {string} identifier - Email or student ID
   * @param {string} password - User password
   * @returns {Promise<{user: object, token: string}>}
   */
  async login(identifier, password) {
    let id = identifier;
    let pwd = password;
    if (typeof identifier === 'object' && identifier !== null) {
      id = identifier.identifier;
      pwd = identifier.password;
    }
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      const user = mockUsers.find(
        (u) =>
          (u.email === id || u.studentId === id) &&
          u.password === pwd
      );
      if (!user) throw new Error('Invalid credentials');
      const { password: _, ...safeUser } = user;
      return { user: safeUser, token: 'mock-jwt-token' };
    }
    return fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: id, password: pwd }),
    });
  },

  async logout() {
    if (USE_MOCK) return { success: true };
    return fetchAPI('/auth/logout', { method: 'POST' });
  },

  /**
   * Register a new user account.
   * @param {object} data - Registration data
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async register(data) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      return { success: true, message: 'Registration successful' };
    }
    return fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Request a password reset email.
   * @param {string} email - Account email address
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async forgotPassword(email) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      return {
        success: true,
        message:
          'If an account exists with this email, a reset link has been sent.',
      };
    }
    return fetchAPI('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Change the current user's password.
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<{success: boolean}>}
   */
  async changePassword(currentPassword, newPassword) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      return { success: true };
    }
    return fetchAPI('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

/**
 * Teacher service for Admin and Staff operations.
 */
export const teacherService = {
  async getAll() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return [...mockTeachers];
    }
    return fetchAPI('/teachers');
  },

  async create(teacherData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      const newTeacher = {
        id: `TCH-00${mockTeachers.length + 1}`,
        status: 'active',
        joinedDate: new Date().toLocaleDateString('en-GB'),
        classes: [],
        ...teacherData,
      };
      mockTeachers = [newTeacher, ...mockTeachers];
      return newTeacher;
    }
    return fetchAPI('/teachers', {
      method: 'POST',
      body: JSON.stringify(teacherData),
    });
  },

  async update(id, teacherData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      mockTeachers = mockTeachers.map((t) =>
        t.id === id ? { ...t, ...teacherData } : t
      );
      return mockTeachers.find((t) => t.id === id);
    }
    return fetchAPI(`/teachers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(teacherData),
    });
  },

  async toggleStatus(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockTeachers = mockTeachers.map((t) =>
        t.id === id
          ? { ...t, status: t.status === 'active' ? 'inactive' : 'active' }
          : t
      );
      return mockTeachers.find((t) => t.id === id);
    }
    return fetchAPI(`/teachers/${id}/toggle-status`, {
      method: 'PATCH',
    });
  },
};

/**
 * Student service for Admin, Teacher and Guardian operations.
 */
export const studentService = {
  async getAll() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return [...mockStudents];
    }
    return fetchAPI('/students');
  },

  async getById(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const student = mockStudents.find((s) => s.id === id);
      if (!student) throw new Error('Student not found');
      return { ...student };
    }
    return fetchAPI(`/students/${id}`);
  },

  async create(studentData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 350));
      const newStudent = {
        status: 'active',
        attendance: null,
        marks: null,
        riskStatus: 'not-enough-data',
        ...studentData,
      };
      mockStudents = [newStudent, ...mockStudents];
      return newStudent;
    }
    return fetchAPI('/students', {
      method: 'POST',
      body: JSON.stringify(studentData),
    });
  },

  async update(id, studentData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      mockStudents = mockStudents.map((s) =>
        s.id === id ? { ...s, ...studentData } : s
      );
      return mockStudents.find((s) => s.id === id);
    }
    return fetchAPI(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(studentData),
    });
  },

  async toggleStatus(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockStudents = mockStudents.map((s) =>
        s.id === id
          ? { ...s, status: s.status === 'active' ? 'inactive' : 'active' }
          : s
      );
      return mockStudents.find((s) => s.id === id);
    }
    return fetchAPI(`/students/${id}/toggle-status`, {
      method: 'PATCH',
    });
  },
};

/**
 * Grades, Subjects and Classes management service.
 */
export const gradesClassesService = {
  async getData() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return {
        grades: [...mockGrades],
        subjects: [...mockSubjects],
        classes: [...mockClasses],
      };
    }
    return fetchAPI('/academic-structure');
  },

  async getAll() {
    return this.getData();
  },

  // Grades CRUD
  async createGrade(grade) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const newGrade = {
        id: `GRD-${Math.floor(100 + Math.random() * 900)}`,
        studentCount: 0,
        ...grade,
      };
      mockGrades = [...mockGrades, newGrade];
      return newGrade;
    }
    return fetchAPI('/grades', { method: 'POST', body: JSON.stringify(grade) });
  },

  async updateGrade(id, grade) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockGrades = mockGrades.map((g) => (g.id === id ? { ...g, ...grade } : g));
      return mockGrades.find((g) => g.id === id);
    }
    return fetchAPI(`/grades/${id}`, { method: 'PUT', body: JSON.stringify(grade) });
  },

  async deleteGrade(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockGrades = mockGrades.filter((g) => g.id !== id);
      return { success: true };
    }
    return fetchAPI(`/grades/${id}`, { method: 'DELETE' });
  },

  // Subjects CRUD
  async createSubject(subject) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const newSub = {
        id: `SUB-0${mockSubjects.length + 1}`,
        assignedTeachers: [],
        grades: [],
        ...subject,
      };
      mockSubjects = [...mockSubjects, newSub];
      return newSub;
    }
    return fetchAPI('/subjects', { method: 'POST', body: JSON.stringify(subject) });
  },

  async updateSubject(id, subject) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockSubjects = mockSubjects.map((s) => (s.id === id ? { ...s, ...subject } : s));
      return mockSubjects.find((s) => s.id === id);
    }
    return fetchAPI(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(subject) });
  },

  async deleteSubject(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockSubjects = mockSubjects.filter((s) => s.id !== id);
      return { success: true };
    }
    return fetchAPI(`/subjects/${id}`, { method: 'DELETE' });
  },

  // Classes CRUD
  async createClass(classData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const newCls = {
        id: `CLS-00${mockClasses.length + 1}`,
        enrolledCount: 0,
        subjectAssignments: [],
        ...classData,
      };
      mockClasses = [...mockClasses, newCls];
      return newCls;
    }
    return fetchAPI('/classes', { method: 'POST', body: JSON.stringify(classData) });
  },

  async updateClass(id, classData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockClasses = mockClasses.map((c) => (c.id === id ? { ...c, ...classData } : c));
      return mockClasses.find((c) => c.id === id);
    }
    return fetchAPI(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(classData) });
  },

  async deleteClass(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockClasses = mockClasses.filter((c) => c.id !== id);
      return { success: true };
    }
    return fetchAPI(`/classes/${id}`, { method: 'DELETE' });
  },
};

/**
 * Service for Parent management and linking to students
 */
export const parentService = {
  async getAll() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return [...mockParents];
    }
    return fetchAPI('/parents');
  },

  async getById(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 150));
      return mockParents.find((p) => p.id === id);
    }
    return fetchAPI(`/parents/${id}`);
  },

  async create(parentData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      const newParent = {
        id: `PAR-00${mockParents.length + 1}`,
        linkedStudentIds: [],
        ...parentData,
      };
      mockParents = [newParent, ...mockParents];
      return newParent;
    }
    return fetchAPI('/parents', { method: 'POST', body: JSON.stringify(parentData) });
  },

  async update(id, parentData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockParents = mockParents.map((p) => (p.id === id ? { ...p, ...parentData } : p));
      return mockParents.find((p) => p.id === id);
    }
    return fetchAPI(`/parents/${id}`, { method: 'PUT', body: JSON.stringify(parentData) });
  },

  async delete(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockParents = mockParents.filter((p) => p.id !== id);
      return { success: true };
    }
    return fetchAPI(`/parents/${id}`, { method: 'DELETE' });
  },

  async linkStudent(parentId, studentId) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockParents = mockParents.map((p) => {
        if (p.id === parentId) {
          const ids = p.linkedStudentIds || [];
          if (!ids.includes(studentId)) {
            return { ...p, linkedStudentIds: [...ids, studentId] };
          }
        }
        return p;
      });
      // Also update guardian info on the student record
      const parent = mockParents.find((p) => p.id === parentId);
      if (parent) {
        mockStudents = mockStudents.map((s) =>
          s.id === studentId
            ? {
              ...s,
              guardian: {
                fullName: parent.fullName,
                phone: parent.phone,
                email: parent.email,
                relationship: 'Parent',
              },
            }
            : s
        );
      }
      return { success: true, parent: mockParents.find((p) => p.id === parentId) };
    }
    return fetchAPI(`/parents/${parentId}/link-student`, {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    });
  },

  async unlinkStudent(parentId, studentId) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockParents = mockParents.map((p) => {
        if (p.id === parentId) {
          return {
            ...p,
            linkedStudentIds: (p.linkedStudentIds || []).filter((id) => id !== studentId),
          };
        }
        return p;
      });
      // Optionally remove guardian if unlinked
      mockStudents = mockStudents.map((s) =>
        s.id === studentId ? { ...s, guardian: null } : s
      );
      return { success: true, parent: mockParents.find((p) => p.id === parentId) };
    }
    return fetchAPI(`/parents/${parentId}/unlink-student`, {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    });
  },
};

/**
 * Service for Class Schedules
 */
export const scheduleService = {
  async getAll() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return [...mockSchedules];
    }
    return fetchAPI('/schedules');
  },

  async create(scheduleData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const newSchedule = {
        id: `SCH-00${mockSchedules.length + 1}`,
        ...scheduleData,
      };
      mockSchedules = [...mockSchedules, newSchedule];
      return newSchedule;
    }
    return fetchAPI('/schedules', { method: 'POST', body: JSON.stringify(scheduleData) });
  },

  async update(id, scheduleData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockSchedules = mockSchedules.map((s) => (s.id === id ? { ...s, ...scheduleData } : s));
      return mockSchedules.find((s) => s.id === id);
    }
    return fetchAPI(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(scheduleData) });
  },

  async delete(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockSchedules = mockSchedules.filter((s) => s.id !== id);
      return { success: true };
    }
    return fetchAPI(`/schedules/${id}`, { method: 'DELETE' });
  },
};

/**
 * Service for Risk Rules Settings and scenario testing
 */
export const riskRulesService = {
  async getRules() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 150));
      return JSON.parse(JSON.stringify(currentRiskRules));
    }
    return fetchAPI('/risk-rules');
  },

  async updateRules(updatedRules) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      currentRiskRules = {
        ...currentRiskRules,
        ...updatedRules,
        thresholds: {
          ...currentRiskRules.thresholds,
          ...(updatedRules.thresholds || {}),
        },
        weighting: {
          ...currentRiskRules.weighting,
          ...(updatedRules.weighting || {}),
        },
      };
      return JSON.parse(JSON.stringify(currentRiskRules));
    }
    return fetchAPI('/risk-rules', { method: 'PUT', body: JSON.stringify(updatedRules) });
  },

  testScenario(attendancePercent, marksPercent, customRules = null) {
    const rules = customRules || currentRiskRules;
    if (attendancePercent == null || marksPercent == null) {
      return 'not-enough-data';
    }
    const att = Number(attendancePercent);
    const mrk = Number(marksPercent);
    if (isNaN(att) || isNaN(mrk)) return 'not-enough-data';

    const { thresholds } = rules;
    if (att < thresholds.attendance.warning || mrk < thresholds.marks.warning) {
      return 'at-risk';
    }
    if (att < thresholds.attendance.safe || mrk < thresholds.marks.safe) {
      return 'warning';
    }
    return 'safe';
  },
};

/**
 * Service for Alert Log
 */
export const alertService = {
  async getAll() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return [...mockAlerts];
    }
    return fetchAPI('/alerts');
  },

  async create(alertData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const newAlert = {
        id: `ALT-00${mockAlerts.length + 1}`,
        timestamp: new Date().toLocaleString(),
        deliveryResult: 'Sent',
        ...alertData,
      };
      mockAlerts = [newAlert, ...mockAlerts];
      return newAlert;
    }
    return fetchAPI('/alerts', { method: 'POST', body: JSON.stringify(alertData) });
  },

  async resend(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      mockAlerts = mockAlerts.map((a) => (a.id === id ? { ...a, deliveryResult: 'Sent' } : a));
      return mockAlerts.find((a) => a.id === id);
    }
    return fetchAPI(`/alerts/${id}/resend`, { method: 'POST' });
  },
};

/**
 * Service for detailed student profile data (attendance, marks, quizzes, risk timeline)
 */
export const studentDetailService = {
  async getStudentDetails(studentId) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      const student = mockStudents.find((s) => s.id === studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      // Find parent/guardian info from mockParents if available
      const linkedParent = mockParents.find((p) =>
        (p.linkedStudentIds || []).includes(studentId)
      );

      // Return mock records or generate plausible mock records for students other than ST-2026-0001
      const attendance = studentDetailsData.attendanceRecords.map((a) => ({
        ...a,
        studentId,
      }));
      const marks = studentDetailsData.marksRecords.map((m) => ({
        ...m,
        studentId,
      }));
      const quizzes = studentDetailsData.quizResults.map((q) => ({
        ...q,
        studentId,
      }));
      const riskHistory = studentDetailsData.riskHistory.map((h) => ({
        ...h,
        studentId,
      }));

      return {
        student,
        parent: linkedParent || (student.guardian ? { fullName: student.guardian.fullName, phone: student.guardian.phone, email: student.guardian.email } : null),
        attendance,
        marks,
        quizzes,
        riskHistory,
      };
    }
    return fetchAPI(`/students/${studentId}/details`);
  },
};

/**
 * Service for Attendance marking, bulk upload, and QR scan
 */
export const attendanceService = {
  async getAttendanceForClass(classGrade, date) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      // Filter students of this class
      const classStudents = mockStudents.filter((s) => s.classGrade === classGrade);
      return classStudents.map((s) => ({
        studentId: s.id,
        fullName: s.fullName,
        classGrade: s.classGrade,
        status: 'present', // default
        remarks: '',
      }));
    }
    return fetchAPI(`/attendance?classGrade=${classGrade}&date=${date}`);
  },

  async saveBatchAttendance(records, classGrade, date) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 350));
      // Re-evaluate risk for each student affected
      records.forEach((rec) => {
        const studentIndex = mockStudents.findIndex((s) => s.id === rec.studentId);
        if (studentIndex !== -1) {
          const student = mockStudents[studentIndex];
          // Slightly bump attendance if present, lower if absent
          let newAtt = student.attendance;
          if (rec.status === 'absent') {
            newAtt = Math.max(30, newAtt - 3);
          } else if (rec.status === 'present') {
            newAtt = Math.min(100, newAtt + 1);
          }
          const newRisk = riskRulesService.testScenario(newAtt, student.marks);
          mockStudents[studentIndex] = {
            ...student,
            attendance: newAtt,
            riskStatus: newRisk,
          };
        }
      });
      return { success: true, count: records.length, riskReevaluated: true };
    }
    return fetchAPI('/attendance/batch', {
      method: 'POST',
      body: JSON.stringify({ records, classGrade, date }),
    });
  },
};

/**
 * Service for Marks management and Verification Queue
 */
export const marksService = {
  async getVerificationQueue() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return [...mockMarksVerification];
    }
    return fetchAPI('/marks/verification-queue');
  },

  async verifyMark(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      let verifiedItem = null;
      mockMarksVerification = mockMarksVerification.map((m) => {
        if (m.id === id) {
          verifiedItem = { ...m, status: 'verified' };
          return verifiedItem;
        }
        return m;
      });

      // Update student's marks and re-evaluate risk
      if (verifiedItem) {
        const studentIndex = mockStudents.findIndex((s) => s.id === verifiedItem.studentId);
        if (studentIndex !== -1) {
          const student = mockStudents[studentIndex];
          const newMarks = Math.round((student.marks + verifiedItem.submittedMarks) / 2);
          const newRisk = riskRulesService.testScenario(student.attendance, newMarks);
          mockStudents[studentIndex] = {
            ...student,
            marks: newMarks,
            riskStatus: newRisk,
          };
        }
      }

      return { success: true, item: verifiedItem };
    }
    return fetchAPI(`/marks/verification-queue/${id}/verify`, { method: 'POST' });
  },

  async rejectMark(id, reason = '') {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      let rejectedItem = null;
      mockMarksVerification = mockMarksVerification.map((m) => {
        if (m.id === id) {
          rejectedItem = { ...m, status: 'rejected', rejectionReason: reason };
          return rejectedItem;
        }
        return m;
      });
      return { success: true, item: rejectedItem };
    }
    return fetchAPI(`/marks/verification-queue/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async saveTeacherEnteredMarks(marksEntries) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      marksEntries.forEach((entry) => {
        const studentIndex = mockStudents.findIndex((s) => s.id === entry.studentId);
        if (studentIndex !== -1) {
          const student = mockStudents[studentIndex];
          const score = Number(entry.marks) || student.marks;
          const newRisk = riskRulesService.testScenario(student.attendance, score);
          mockStudents[studentIndex] = {
            ...student,
            marks: score,
            riskStatus: newRisk,
          };
        }
      });
      return { success: true, count: marksEntries.length };
    }
    return fetchAPI('/marks/teacher-entry', {
      method: 'POST',
      body: JSON.stringify(marksEntries),
    });
  },

  async submitStudentMarks(submission) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      const newSubmission = {
        id: `VER-00${mockMarksVerification.length + 1}`,
        submissionDate: new Date().toISOString().split('T')[0],
        status: 'pending',
        maxMarks: 100,
        ...submission,
      };
      mockMarksVerification = [newSubmission, ...mockMarksVerification];
      return newSubmission;
    }
    return fetchAPI('/marks/student-submission', {
      method: 'POST',
      body: JSON.stringify(submission),
    });
  },

  async getStudentSubmissions(studentId) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return mockMarksVerification.filter((m) => m.studentId === studentId);
    }
    return fetchAPI(`/marks/student-submissions?studentId=${studentId}`);
  },
};

/**
 * Service for Quizzes and Question Bank
 */
export const quizService = {
  async getQuizzes() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return [...mockQuizzes];
    }
    return fetchAPI('/quizzes');
  },

  async createQuiz(quizData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      const newQuiz = {
        id: `QZ-${mockQuizzes.length + 101}`,
        status: 'active',
        questionsCount: 5,
        ...quizData,
      };
      mockQuizzes = [newQuiz, ...mockQuizzes];
      return newQuiz;
    }
    return fetchAPI('/quizzes', { method: 'POST', body: JSON.stringify(quizData) });
  },

  async getQuestionBank() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return [...mockQuestionBank];
    }
    return fetchAPI('/question-bank');
  },

  async createQuestion(questionData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const newQ = {
        id: `QB-00${mockQuestionBank.length + 1}`,
        ...questionData,
      };
      mockQuestionBank = [newQ, ...mockQuestionBank];
      return newQ;
    }
    return fetchAPI('/question-bank', { method: 'POST', body: JSON.stringify(questionData) });
  },

  async updateQuestion(id, questionData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockQuestionBank = mockQuestionBank.map((q) => (q.id === id ? { ...q, ...questionData } : q));
      return mockQuestionBank.find((q) => q.id === id);
    }
    return fetchAPI(`/question-bank/${id}`, { method: 'PUT', body: JSON.stringify(questionData) });
  },

  async deleteQuestion(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockQuestionBank = mockQuestionBank.filter((q) => q.id !== id);
      return { success: true };
    }
    return fetchAPI(`/question-bank/${id}`, { method: 'DELETE' });
  },

  async getQuizSubmissions(quizId = null) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      if (!quizId || quizId === 'all') return [...mockQuizSubmissions];
      return mockQuizSubmissions.filter((s) => s.quizId === quizId);
    }
    return fetchAPI(`/quiz-submissions?quizId=${quizId || ''}`);
  },

  async getRandomQuizQuestions(quizId, count = 10) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      const quiz = mockQuizzes.find((q) => q.id === quizId);
      // Filter questions matching subject if available, else general questions
      let pool = mockQuestionBank;
      if (quiz) {
        const matching = mockQuestionBank.filter((q) => q.subject === quiz.subject);
        if (matching.length > 0) pool = matching;
      }

      // Shuffle array
      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      // Return requested count (or duplicate cleanly if count > available)
      const selected = [];
      for (let i = 0; i < count; i++) {
        selected.push({
          ...shuffled[i % shuffled.length],
          id: `Q-${i + 1}-${shuffled[i % shuffled.length].id}`,
        });
      }
      return selected;
    }
    return fetchAPI(`/quizzes/${quizId}/questions?count=${count}`);
  },

  async submitQuizAttempt(submissionData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 350));
      const newSub = {
        id: `QS-00${mockQuizSubmissions.length + 1}`,
        submittedAt: new Date().toLocaleString(),
        ...submissionData,
      };
      mockQuizSubmissions = [newSub, ...mockQuizSubmissions];
      return newSub;
    }
    return fetchAPI('/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify(submissionData),
    });
  },
};

/**
 * Service for Study Materials upload & management
 */
export const studyMaterialService = {
  async getAll() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return [...mockStudyMaterials];
    }
    return fetchAPI('/study-materials');
  },

  async create(material) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      const newMat = {
        id: `MAT-00${mockStudyMaterials.length + 1}`,
        uploadDate: new Date().toISOString().split('T')[0],
        downloads: 0,
        ...material,
      };
      mockStudyMaterials = [newMat, ...mockStudyMaterials];
      return newMat;
    }
    return fetchAPI('/study-materials', { method: 'POST', body: JSON.stringify(material) });
  },

  async update(id, material) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockStudyMaterials = mockStudyMaterials.map((m) => (m.id === id ? { ...m, ...material } : m));
      return mockStudyMaterials.find((m) => m.id === id);
    }
    return fetchAPI(`/study-materials/${id}`, { method: 'PUT', body: JSON.stringify(material) });
  },

  async delete(id) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockStudyMaterials = mockStudyMaterials.filter((m) => m.id !== id);
      return { success: true };
    }
    return fetchAPI(`/study-materials/${id}`, { method: 'DELETE' });
  },
};
