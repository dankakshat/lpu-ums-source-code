export interface UserProfile {
  id: number;
  user_id: string;
  role: 'student' | 'faculty';
  office: string;
  name: string;
  email: string;
  phone: string;
  program: string;
  batch: string;
  section: string;
  semester: number;
  cgpa: number;
  hostel: string;
  mentor_name: string;
  mentor_uid: string;
  mentor_email: string;
  avatar_initials: string;
  dob: string;
  address: string;
}

export interface SyllabusUnit {
  unit: string;
  title: string;
  completed: boolean;
}

export interface CourseItem {
  id: number;
  user_id: string;
  term: string;
  code: string;
  title: string;
  course_type: string;
  credits: number;
  faculty_name: string;
  faculty_uid: string;
  room: string;
  classes_delivered: number;
  classes_attended: number;
  duty_leave: number;
  effective_attended?: number;
  percentage?: number;
  syllabus_units?: SyllabusUnit[];
}

export interface TimetableSlot {
  id: number;
  user_id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  start_time: string;
  end_time: string;
  course_code: string;
  course_title: string;
  slot_type: 'Lecture' | 'Practical' | 'Tutorial';
  room: string;
  faculty_name: string;
}

export interface MarksRecord {
  id: number;
  term: string;
  semester_num: number;
  course_code: string;
  course_title: string;
  credits: number;
  ca_score: number;
  ca_max: number;
  mte_score: number;
  mte_max: number;
  ete_score: number;
  ete_max: number;
  grade: string;
  grade_point: number;
}

export interface FeeRecord {
  id: number;
  term: string;
  category: string;
  amount: number;
  due_date: string;
  status: 'Paid' | 'Pending';
  receipt_no: string | null;
  paid_at: string | null;
  payment_mode: string | null;
}

export interface RmsReply {
  id: number;
  ticket_id: number;
  author_name: string;
  author_role: string;
  message: string;
  created_at: string;
}

export interface RmsTicket {
  id: number;
  ticket_no: string;
  category: string;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  priority: 'Normal' | 'High';
  created_at: string;
  updated_at: string;
  replies: RmsReply[];
}

export interface AnnouncementItem {
  id: number;
  title: string;
  category: 'Academic' | 'Examination' | 'Placement' | 'Hostel' | 'Events';
  issued_by: string;
  published_at: string;
  summary: string;
  body: string;
  is_pinned: number;
  is_read: number;
}

export interface ExamSeatingItem {
  id: number;
  exam_name: string;
  course_code: string;
  course_title: string;
  exam_date: string;
  reporting_time: string;
  exam_time: string;
  block_room: string;
  seat_no: string;
}

export interface DashboardSummary {
  overallAttendance: number;
  totalCourses: number;
  totalCredits: number;
  lowAttendanceCount: number;
  lowAttendanceCourses: Array<{
    id: number;
    code: string;
    title: string;
    percentage: number;
  }>;
  scheduleDay: string;
  isSundayFallback: boolean;
  todayClasses: TimetableSlot[];
  pendingFeesTotal: number;
  openRmsCount: number;
  unreadAnnouncements: number;
  latestAnnouncements: AnnouncementItem[];
  upcomingExams: ExamSeatingItem[];
}
