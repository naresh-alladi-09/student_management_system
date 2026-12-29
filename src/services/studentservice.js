import apiClient from "./apiClient";

// ==========================================
// STUDENT SERVICES
// ==========================================

export const getStudents = (params = {}) => {
  // If no params passed or explicitly unpaginated
  const config = { params };
  return apiClient.get("/api/students/", config);
};

export const getAllStudentsList = () => {
  return apiClient.get("/api/students/?all=true");
};

export const getStudentById = (id) => {
  return apiClient.get(`/api/students/${id}/`);
};

export const addStudent = (studentData) => {
  return apiClient.post("/api/students/", studentData);
};

export const updateStudent = (id, studentData) => {
  return apiClient.put(`/api/students/${id}/`, studentData);
};

export const deleteStudent = (id) => {
  return apiClient.delete(`/api/students/${id}/`);
};

export const deactivateStudent = (id) => {
  return apiClient.post(`/api/students/${id}/deactivate/`);
};

export const activateStudent = (id) => {
  return apiClient.post(`/api/students/${id}/activate/`);
};

export const registerStudentFace = (id, photoData) => {
  return apiClient.post(`/api/students/${id}/register_face/`, {
    photo: photoData,
  });
};

export const detectFaceInImage = (imageData) => {
  return apiClient.post("/api/students/detect_face/", {
    image: imageData,
  });
};

export const getStudentStats = () => {
  return apiClient.get("/api/students/stats/");
};

// ==========================================
// ATTENDANCE SERVICES
// ==========================================

export const getDailyAttendance = (dateStr, branch, section = null, subjectId = null) => {
  let url = "/api/attendance/";
  const params = [];
  if (dateStr) params.push(`date=${encodeURIComponent(dateStr)}`);
  if (branch && branch !== "ALL") params.push(`branch=${encodeURIComponent(branch)}`);
  if (section && section !== "ALL") params.push(`section=${encodeURIComponent(section)}`);
  if (subjectId && subjectId !== "ALL") params.push(`subject_id=${encodeURIComponent(subjectId)}`);
  if (params.length > 0) url += `?${params.join("&")}`;
  return apiClient.get(url);
};

export const saveBulkAttendance = (dateStr, attendanceMap, subjectId = null) => {
  return apiClient.post("/api/attendance/bulk/", {
    date: dateStr,
    attendance: attendanceMap,
    subject_id: subjectId,
  });
};

export const getStudentAttendance = (studentId) => {
  return apiClient.get(`/api/attendance/student/${studentId}/`);
};

export const getMyAttendance = () => {
  return apiClient.get("/api/attendance/my/");
};

export const getAttendanceSummary = (params = {}) => {
  return apiClient.get("/api/attendance/summary/", { params });
};

export const dispatchLowAttendanceAlerts = (payload = {}) => {
  return apiClient.post("/api/attendance/alerts/dispatch/", payload);
};

export const getAttendanceAlertHistory = (params = {}) => {
  return apiClient.get("/api/attendance/alerts/history/", { params });
};

// QR Session Services
export const createAttendanceSession = (
  subjectId,
  durationSeconds = 20,
  classId = null,
  section = 'A',
  geoOptions = {}
) => {
  return apiClient.post("/api/attendance/sessions/create/", {
    subject_id: subjectId,
    duration_seconds: durationSeconds,
    class_id: classId,
    section: section,
    latitude: geoOptions.latitude ?? null,
    longitude: geoOptions.longitude ?? null,
    radius_meters: geoOptions.radius_meters ?? 100.0,
    require_face: geoOptions.require_face ?? true,
    require_geo: geoOptions.require_geo ?? true,
    admin_override: geoOptions.admin_override ?? false,
    ignore_timetable: geoOptions.ignore_timetable ?? false,
  });
};

export const verifySessionToken = (token) => {
  return apiClient.get(`/api/attendance/sessions/verify-token/?token=${encodeURIComponent(token)}`);
};

// Academic Hierarchy Services
export const getDepartments = () => {
  return apiClient.get("/api/departments/");
};

export const getBranches = (departmentId = null) => {
  const query = departmentId ? `?department=${departmentId}` : "";
  return apiClient.get(`/api/branches/${query}`);
};

export const getAcademicClasses = (params = {}) => {
  return apiClient.get("/api/classes/", { params });
};

export const getFacultyAssignments = (params = {}) => {
  return apiClient.get("/api/faculty-assignments/", { params });
};

export const createFacultyAssignment = (data) => {
  return apiClient.post("/api/faculty-assignments/", data);
};

export const getActiveSession = () => {
  return apiClient.get("/api/attendance/sessions/active/");
};

export const refreshSessionToken = (sessionId, durationSeconds = 20) => {
  return apiClient.post(`/api/attendance/sessions/${sessionId}/refresh/`, {
    duration_seconds: durationSeconds,
  });
};

export const closeAttendanceSession = (sessionId) => {
  return apiClient.post(`/api/attendance/sessions/${sessionId}/close/`);
};

export const getSessionAttendees = (sessionId) => {
  return apiClient.get(`/api/attendance/sessions/${sessionId}/attendees/`);
};

export const markQrAttendance = (qrTokenOrPayload, options = {}) => {
  const payload =
    typeof qrTokenOrPayload === "object" && qrTokenOrPayload !== null
      ? { ...qrTokenOrPayload }
      : {
          qr_token: qrTokenOrPayload,
          ...(typeof options === "object" ? options : {}),
        };
  return apiClient.post("/api/attendance/mark-qr/", payload);
};

// ==========================================
// PERFORMANCE SERVICES
// ==========================================

export const getAllPerformance = (branch = "ALL") => {
  const query = branch && branch !== "ALL" ? `?branch=${encodeURIComponent(branch)}` : "";
  return apiClient.get(`/api/performance/${query}`);
};

export const getPerformanceSummary = () => {
  return apiClient.get("/api/performance/summary/");
};

export const getStudentReportCard = (studentId) => {
  return apiClient.get(`/api/performance/student/${studentId}/`);
};

export const getMyReportCard = () => {
  return apiClient.get("/api/performance/my/");
};

export const saveStudentScore = (scoreData) => {
  return apiClient.post("/api/performance/marks/save/", scoreData);
};

export const getAllSubjects = (params = {}) => {
  if (typeof params === "string") {
    const query = params ? `?branch=${encodeURIComponent(params)}` : "";
    return apiClient.get(`/api/performance/subjects/${query}`);
  }
  return apiClient.get("/api/performance/subjects/", { params });
};

export const createSubject = (subjectData) => {
  return apiClient.post("/api/performance/subjects/", subjectData);
};

export const deleteSubject = (id) => {
  return apiClient.delete(`/api/performance/subjects/${id}/`);
};


// ==========================================
// TIMETABLE SERVICES
// ==========================================

export const getTimetable = (params = {}) => {
  return apiClient.get("/api/timetable/", { params });
};

export const getTodayTimetable = (params = {}) => {
  return apiClient.get("/api/timetable/today/", { params });
};

export const startAttendanceFromSlot = (slotId, options = 120) => {
  const payload = typeof options === "object" ? options : { duration_seconds: options };
  return apiClient.post(`/api/timetable/${slotId}/start-attendance/`, payload);
};

export const createTimetableSlot = (slotData) => {
  return apiClient.post("/api/timetable/create/", slotData);
};

export const updateTimetableSlot = (slotId, data) => {
  return apiClient.patch(`/api/timetable/${slotId}/`, data);
};

export const deleteTimetableSlot = (slotId) => {
  return apiClient.delete(`/api/timetable/${slotId}/`);
};

export const checkTimetableConflict = (params = {}) => {
  return apiClient.get("/api/timetable/check-conflict/", { params });
};



// ==========================================
// ANNOUNCEMENTS SERVICES
// ==========================================

export const getAnnouncements = (params = null) => {
  if (typeof params === "string") {
    const query = params ? `?department=${encodeURIComponent(params)}` : "";
    return apiClient.get(`/api/announcements/${query}`);
  }
  return apiClient.get("/api/announcements/", { params: params || {} });
};

export const createAnnouncement = (annData) => {
  return apiClient.post("/api/announcements/create/", annData);
};

export const deleteAnnouncement = (id) => {
  return apiClient.delete(`/api/announcements/${id}/`);
};

// ==========================================
// NOTIFICATIONS SERVICES
// ==========================================

export const getMyNotifications = () => {
  return apiClient.get("/api/notifications/");
};

export const markNotificationAsRead = (notificationId = null) => {
  const url = notificationId ? `/api/notifications/${notificationId}/read/` : "/api/notifications/read/";
  return apiClient.post(url);
};

// ==========================================
// AUDIT & ADMIN SERVICES
// ==========================================

export const getAuditLogs = (params = {}) => {
  return apiClient.get("/api/audit/logs/", { params });
};

export const getAuditStats = () => {
  return apiClient.get("/api/audit/stats/");
};

export const getSystemUsers = (role = null) => {
  const query = role ? `?role=${encodeURIComponent(role)}` : "";
  return apiClient.get(`/api/auth/users/${query}`);
};

export const createSystemUser = (userData) => {
  return apiClient.post("/api/auth/users/", userData);
};

export const deleteSystemUser = (userId) => {
  return apiClient.delete(`/api/auth/users/${userId}/`);
};

export const deleteFaculty = (userId) => {
  return apiClient.delete(`/api/auth/users/${userId}/`);
};

// ==========================================
// AUTHENTICATION SERVICES
// ==========================================

export const loginApi = (credentials) => {
  return apiClient.post("/api/auth/login/", credentials);
};

export const logoutApi = () => {
  return apiClient.post("/api/auth/logout/");
};

export const getMeApi = () => {
  return apiClient.get("/api/auth/me/");
};

export const updateProfilePicture = (profilePicData) => {
  if (typeof FormData !== "undefined" && profilePicData instanceof FormData) {
    return apiClient.post("/api/auth/profile/picture/", profilePicData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }
  const payload =
    profilePicData && typeof profilePicData === "object"
      ? profilePicData
      : { profile_pic: profilePicData || "" };
  return apiClient.post("/api/auth/profile/picture/", payload);
};

// ==========================================
// INSTITUTIONAL REPORTING & CSV EXPORT
// ==========================================

export const downloadReportCSV = async (reportType, params = {}, defaultFilename = "report.csv") => {
  const res = await apiClient.get(`/api/reports/${reportType}/`, {
    params: { ...params, export: "csv" },
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", defaultFilename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getAttendanceReport = (params = {}) => {
  return apiClient.get("/api/reports/attendance/", { params });
};

export const getLowAttendanceReport = (params = {}) => {
  return apiClient.get("/api/reports/low-attendance/", { params });
};

export const getStudentsRosterReport = (params = {}) => {
  return apiClient.get("/api/reports/students/", { params });
};

export const getPerformanceReport = (params = {}) => {
  return apiClient.get("/api/reports/performance/", { params });
};

// ==========================================
// STUDENT LEAVE & ON-DUTY (OD) SERVICES
// ==========================================

export const getLeaveRequests = (params = {}) => {
  return apiClient.get("/api/attendance/leaves/", { params });
};

export const applyLeaveRequest = (leaveData) => {
  return apiClient.post("/api/attendance/leaves/", leaveData);
};

export const reviewLeaveRequest = (leaveId, reviewData) => {
  return apiClient.post(`/api/attendance/leaves/${leaveId}/review/`, reviewData);
};

export const deleteLeaveRequest = (leaveId) => {
  return apiClient.delete(`/api/attendance/leaves/${leaveId}/`);
};

// ==========================================
// EXAM SESSIONS & HALL TICKET SERVICES
// ==========================================

export const getExamSessions = (params = {}) => {
  return apiClient.get("/api/performance/exams/", { params });
};

export const createExamSession = (examData) => {
  return apiClient.post("/api/performance/exams/", examData);
};

export const getExamSessionDetail = (examId) => {
  return apiClient.get(`/api/performance/exams/${examId}/`);
};

export const updateExamSession = (examId, examData) => {
  return apiClient.patch(`/api/performance/exams/${examId}/`, examData);
};

export const deleteExamSession = (examId) => {
  return apiClient.delete(`/api/performance/exams/${examId}/`);
};

export const generateExamHallTickets = (examId) => {
  return apiClient.post(`/api/performance/exams/${examId}/generate-tickets/`);
};

export const approveAndReleaseExamHallTickets = (examId, action = "release") => {
  return apiClient.post(`/api/performance/exams/${examId}/release/`, { action });
};

export const getExamHallTickets = (examId, params = {}) => {
  return apiClient.get(`/api/performance/exams/${examId}/tickets/`, { params });
};

export const condoneHallTicket = (ticketId, condoneData) => {
  return apiClient.post(`/api/performance/tickets/${ticketId}/condone/`, condoneData);
};

export const getMyHallTickets = () => {
  return apiClient.get("/api/performance/my-halltickets/");
};

export const verifyHallTicketQR = (token) => {
  return apiClient.get(`/api/performance/hallticket/verify/${token}/`);
};

export const checkInExamCandidate = (token) => {
  return apiClient.post(`/api/performance/hallticket/check-in/${token}/`);
};

export const getExamHallCheckins = (params = {}) => {
  return apiClient.get("/api/performance/hallticket/check-ins/", { params });
};

// ==========================================
// ACCOUNT ACTIVATION & SECURITY SERVICES
// ==========================================

export const activateStudentAccount = (payload) => {
  return apiClient.post("/api/auth/activate/", payload);
};

export const setStudentPassword = (payload) => {
  return apiClient.post("/api/auth/set-student-password/", payload);
};

export const setTeacherPassword = (payload) => {
  return apiClient.post("/api/auth/set-teacher-password/", payload);
};

export const registerFaculty = (facultyData) => {
  return apiClient.post("/api/auth/faculty/register/", facultyData);
};

export const sendTeacherCredentials = (userId) => {
  return apiClient.post(`/api/auth/teachers/${userId}/send-credentials/`);
};

export const forgotPassword = (payload) => {
  return apiClient.post("/api/auth/forgot-password/", payload);
};

export const resetPassword = (payload) => {
  return apiClient.post("/api/auth/reset-password/", payload);
};

export const sendStudentCredentials = (studentId) => {
  return apiClient.post(`/api/students/${studentId}/send-credentials/`);
};

export const requestActivationToken = (payload) => {
  return apiClient.post("/api/auth/request-activation/", payload);
};

export const changePassword = (payload) => {
  return apiClient.post("/api/auth/change-password/", payload);
};

export const getStudentActivationStatus = (studentId) => {
  return apiClient.get(`/api/auth/students/${studentId}/activation/`);
};

export const generateStudentActivationToken = (studentId) => {
  return apiClient.post(`/api/auth/students/${studentId}/activation/`);
};