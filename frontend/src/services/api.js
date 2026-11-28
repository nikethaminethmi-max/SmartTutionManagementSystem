const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const STORAGE_KEY = 'classcore_session';

function getStoredToken() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')?.token || null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getStoredToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (error) {
    throw new Error(`Cannot reach the backend at ${API_BASE}. Start the FastAPI server and try again.`);
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const detail = typeof data === 'object' && data !== null
      ? data.detail || data.message
      : data;
    throw new Error(detail || `Backend request failed (${response.status}).`);
  }
  return data;
}

function unavailable(feature) {
  throw new Error(`${feature} is not implemented by the connected backend yet.`);
}

const jsonBody = (body) => JSON.stringify(body);

export const authService = {
  async login(identifier, password) {
    const result = await request('/login', {
      method: 'POST',
      body: jsonBody({ email: identifier, password }),
    });
    const email = identifier.trim();
    const role = String(result.role || '').toLowerCase();
    return {
      token: result.access_token,
      user: {
        email,
        role,
        name: email.split('@')[0],
      },
    };
  },

  async register(data) {
    return request('/register', {
      method: 'POST',
      body: jsonBody({
        email: data.email,
        password: data.password,
        role: data.role,
        full_name: data.fullName,
      }),
    });
  },

  forgotPassword() {
    return unavailable('Password recovery');
  },

  changePassword() {
    return unavailable('Password changes');
  },
};

export const dashboardService = {
  getAdmin: async () => {
    const [classes, teachers] = await Promise.all([
      request('/admin/classes'),
      request('/admin/teachers'),
    ]);
    return { classes, teachers };
  },
  getTeacher: () => request('/teacher/dashboard-stats'),
  getStudent: () => request('/student/dashboard-stats'),
  getParent: () => request('/parent/dashboard'),
};

export const adminService = {
  getClasses: () => request('/admin/classes'),
  getTeachers: () => request('/admin/teachers'),
  createClass: (classData) => request('/admin/classes', {
    method: 'POST',
    body: jsonBody(classData),
  }),
  assignTeacher: (assignment) => request('/admin/assign-teacher', {
    method: 'POST',
    body: jsonBody(assignment),
  }),
};

export const teacherService = {
  getDashboardStats: () => request('/teacher/dashboard-stats'),
  getClassSchedule: (classId) => request(`/teacher/classes/${classId}/schedule`),
  getClassStudents: (classId) => request(`/teacher/classes/${classId}/students`),
  addSchedule: (classId, schedule) => request(`/teacher/classes/${classId}/schedule`, {
    method: 'POST',
    body: jsonBody(schedule),
  }),
  uploadTute: (classId, tute) => request(`/teacher/classes/${classId}/tutes`, {
    method: 'POST',
    body: jsonBody(tute),
  }),
  submitAttendance: (payload) => request('/teacher/attendance', {
    method: 'POST',
    body: jsonBody(payload),
  }),
  getAll: () => request('/admin/teachers'),
  create: () => unavailable('Teacher creation'),
  update: () => unavailable('Teacher editing'),
  toggleStatus: () => unavailable('Teacher status changes'),
};

export const studentService = {
  getDashboard: () => request('/student/dashboard-stats'),
  getMarks: () => request('/student/term-marks'),
  getClasses: () => request('/student/classes'),
  getAttendance: () => request('/student/attendance'),
  getFees: () => request('/student/fees'),
  getSafebox: (studentId) => request(`/student/${studentId}/safebox`),
  submitMarks: (marks) => request('/student/term-marks', {
    method: 'POST',
    body: jsonBody(marks),
  }),
  getAll: () => unavailable('Student directory'),
  getById: () => unavailable('Student details'),
  create: () => unavailable('Student creation'),
  update: () => unavailable('Student editing'),
  toggleStatus: () => unavailable('Student status changes'),
};

export const parentService = {
  getDashboard: () => request('/parent/dashboard'),
  getAll: () => unavailable('Parent directory'),
  getById: () => unavailable('Parent details'),
  create: () => unavailable('Parent creation'),
  update: () => unavailable('Parent editing'),
  delete: () => unavailable('Parent deletion'),
  linkStudent: () => unavailable('Parent/student linking'),
  unlinkStudent: () => unavailable('Parent/student unlinking'),
};

export const gradesClassesService = {
  async getData() {
    return { grades: [], subjects: [], classes: await adminService.getClasses() };
  },
  getAll() {
    return this.getData();
  },
  createClass: adminService.createClass,
  updateClass: (classId, data) => adminService.assignTeacher({
    class_id: Number(classId),
    ...data,
  }),
  createGrade: () => unavailable('Grade management'),
  updateGrade: () => unavailable('Grade management'),
  deleteGrade: () => unavailable('Grade management'),
  createSubject: () => unavailable('Subject management'),
  updateSubject: () => unavailable('Subject management'),
  deleteSubject: () => unavailable('Subject management'),
  deleteClass: () => unavailable('Class deletion'),
};

export const scheduleService = {
  getAll: () => unavailable('Full schedule listing'),
  create: () => unavailable('Schedule creation without a class ID'),
  update: () => unavailable('Schedule editing'),
  delete: () => unavailable('Schedule deletion'),
};

export const riskRulesService = {
  getRules: () => unavailable('Risk rule management'),
  updateRules: () => unavailable('Risk rule management'),
  testScenario: () => unavailable('Risk scenario testing'),
};

export const alertService = {
  getAll: () => unavailable('Alert history'),
  create: () => unavailable('Alert creation'),
  resend: () => unavailable('Alert resending'),
};

export const studentDetailService = {
  getStudentDetails: () => unavailable('Detailed student profiles'),
};

export const attendanceService = {
  getAttendanceForClass: () => unavailable('Class attendance lookup by grade/date'),
  saveBatchAttendance: () => unavailable('Attendance submission without a schedule ID'),
};

export const marksService = {
  getVerificationQueue: () => unavailable('Teacher marks verification'),
  verifyMark: () => unavailable('Teacher marks verification'),
  rejectMark: () => unavailable('Teacher marks rejection'),
  saveTeacherEnteredMarks: () => unavailable('Teacher-entered marks'),
  getStudentSubmissions: () => unavailable('Student marks submission history'),
  submitStudentMarks: studentService.submitMarks,
};

export const quizService = {
  getQuizzes: () => unavailable('Quiz management'),
  createQuiz: () => unavailable('Quiz management'),
  getQuestionBank: () => unavailable('Quiz management'),
  createQuestion: () => unavailable('Quiz management'),
  updateQuestion: () => unavailable('Quiz management'),
  deleteQuestion: () => unavailable('Quiz management'),
  getQuizSubmissions: () => unavailable('Quiz management'),
  getRandomQuizQuestions: (classId) => request(`/classes/${classId}/quiz/generate`),
  submitQuizAttempt: () => unavailable('Quiz submission'),
};

export const studyMaterialService = {
  getAll: () => unavailable('Full study-material listing'),
  create: (material) => teacherService.uploadTute(material.class_id, material),
  update: () => unavailable('Study-material editing'),
  delete: () => unavailable('Study-material deletion'),
};
