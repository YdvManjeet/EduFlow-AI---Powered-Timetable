
import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Calendar,
  Users,
  BookOpen,
  MapPin,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Eye,
  Zap
} from "lucide-react";
import { Student } from "@/entities/Student";
import { Faculty } from "@/entities/Faculty";
import { Course } from "@/entities/Course";
import { Room } from "@/entities/Room";
import { Timetable } from "@/entities/Timetable";
import { TimeSlot } from "@/entities/TimeSlot";
import { format } from "date-fns";

export default function Dashboard() {
  const [stats, setStats] = useState({
    students: 0,
    faculty: 0,
    courses: 0,
    rooms: 0,
    timetables: 0,
    activeTimetables: 0
  });
  const [recentTimetables, setRecentTimetables] = useState([]);
  const [latestTimetable, setLatestTimetable] = useState(null);
  const [latestTimetableStats, setLatestTimetableStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingSample, setAddingSample] = useState(false);

  // Add retry logic for API calls
  const retryWithDelay = async (fn, maxRetries = 3, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (error.response?.status === 429 && i < maxRetries - 1) {
          // Rate limit hit, wait before retrying
          console.warn(`Rate limit hit, retrying in ${delay * Math.pow(2, i)}ms... Attempt ${i + 1}/${maxRetries}`);
          await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
          continue;
        }
        throw error;
      }
    }
  };

  const loadDashboardData = useCallback(async () => {
    try {
      // Load data sequentially with longer delays to avoid rate limits
      const students = await retryWithDelay(() => Student.list());
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const faculty = await retryWithDelay(() => Faculty.list());
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const courses = await retryWithDelay(() => Course.list());
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const rooms = await retryWithDelay(() => Room.list());
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const timetables = await retryWithDelay(() => Timetable.list('-created_date', 5));

      setStats({
        students: students.length,
        faculty: faculty.length,
        courses: courses.length,
        rooms: rooms.length,
        timetables: timetables.length,
        activeTimetables: timetables.filter(t => t.status === 'published').length
      });

      setRecentTimetables(timetables);

      // Get the latest timetable and its details
      if (timetables.length > 0) {
        const latest = timetables[0]; // First item is most recent due to '-created_date' ordering
        setLatestTimetable(latest);
        
        // Add delay before fetching time slots
        await new Promise(resolve => setTimeout(resolve, 500));
        // Fetch time slots for the latest timetable to get detailed stats
        const timeSlots = await retryWithDelay(() => TimeSlot.filter({ timetable_id: latest.id }));
        
        const uniquePrograms = [...new Set(timeSlots.map(slot => slot.program))];
        const uniqueFaculty = [...new Set(timeSlots.map(slot => slot.faculty_id).filter(Boolean))];
        const uniqueRooms = [...new Set(timeSlots.map(slot => slot.room_number).filter(Boolean))];
        const uniqueCourses = [...new Set(timeSlots.map(slot => slot.course_code))];

        setLatestTimetableStats({
          totalSlots: timeSlots.length,
          programs: uniquePrograms,
          facultyCount: uniqueFaculty.length,
          roomCount: uniqueRooms.length,
          courseCount: uniqueCourses.length
        });
      } else {
        setLatestTimetable(null);
        setLatestTimetableStats(null);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const addSampleData = async () => {
    setAddingSample(true);
    try {
      console.log('Adding sample data...');
      
      // Clear existing data sequentially to avoid rate limits
      const oldTimeSlots = await TimeSlot.list();
      const oldStudents = await Student.list();
      const oldFaculty = await Faculty.list();
      const oldCourses = await Course.list();
      const oldRooms = await Room.list();
      const oldTimetables = await Timetable.list();

      // Delete old records sequentially to prevent 429 Too Many Requests
      for (const ts of oldTimeSlots) await TimeSlot.delete(ts.id);
      for (const s of oldStudents) await Student.delete(s.id);
      for (const f of oldFaculty) await Faculty.delete(f.id);
      for (const c of oldCourses) await Course.delete(c.id);
      for (const r of oldRooms) await Room.delete(r.id);
      for (const t of oldTimetables) await Timetable.delete(t.id);

      await Student.bulkCreate([
        // B.Tech Computer Science Students
        { name: 'Alice Smith', student_id: 'S001', program: 'B.Tech Computer Science', semester: 5, email: 'alice@university.edu', enrolled_credits: 15 },
        { name: 'Bob Johnson', student_id: 'S002', program: 'B.Tech Computer Science', semester: 5, email: 'bob@university.edu', enrolled_credits: 15 },
        { name: 'Charlie Brown', student_id: 'S003', program: 'B.Tech Computer Science', semester: 5, email: 'charlie@university.edu', enrolled_credits: 15 },
        { name: 'Diana Prince', student_id: 'S004', program: 'B.Tech Computer Science', semester: 3, email: 'diana@university.edu', enrolled_credits: 8 },
        { name: 'Eve Adams', student_id: 'S005', program: 'B.Tech Computer Science', semester: 3, email: 'eve@university.edu', enrolled_credits: 8 },
        
        // B.B.A Students
        { name: 'Frank Miller', student_id: 'S006', program: 'B.B.A', semester: 3, email: 'frank@university.edu', enrolled_credits: 6 },
        { name: 'Grace Lee', student_id: 'S007', program: 'B.B.A', semester: 3, email: 'grace@university.edu', enrolled_credits: 6 },
        { name: 'Henry Ford', student_id: 'S008', program: 'B.B.A', semester: 5, email: 'henry@university.edu', enrolled_credits: 4 },
        
        // M.Tech Data Science Students
        { name: 'Ivy Chen', student_id: 'S009', program: 'M.Tech Data Science', semester: 1, email: 'ivy@university.edu', enrolled_credits: 3 },
        { name: 'Jack White', student_id: 'S010', program: 'M.Tech Data Science', semester: 7, email: 'jack@university.edu', enrolled_credits: 7 },
        
        // B.Tech Information Technology
        { name: 'Student 1', student_id: 'S101', program: 'B.Tech Information Technology', semester: 2, email: 'student1@university.edu', enrolled_credits: 16 },
        { name: 'Student 2', student_id: 'S102', program: 'B.B.A', semester: 3, email: 'student2@university.edu', enrolled_credits: 17 },
        { name: 'Student 3', student_id: 'S103', program: 'M.B.A', semester: 4, email: 'student3@university.edu', enrolled_credits: 18 },
        { name: 'Student 4', student_id: 'S104', program: 'M.Tech Data Science', semester: 5, email: 'student4@university.edu', enrolled_credits: 19 },
        { name: 'Student 5', student_id: 'S105', program: 'B.Tech Computer Science', semester: 6, email: 'student5@university.edu', enrolled_credits: 15 },
        { name: 'Student 6', student_id: 'S106', program: 'B.Tech Information Technology', semester: 7, email: 'student6@university.edu', enrolled_credits: 16 },
        { name: 'Student 7', student_id: 'S107', program: 'B.B.A', semester: 8, email: 'student7@university.edu', enrolled_credits: 17 },
        { name: 'Student 8', student_id: 'S108', program: 'M.B.A', semester: 1, email: 'student8@university.edu', enrolled_credits: 18 },
        { name: 'Student 9', student_id: 'S109', program: 'M.Tech Data Science', semester: 2, email: 'student9@university.edu', enrolled_credits: 19 },
        { name: 'Student 10', student_id: 'S110', program: 'B.Tech Computer Science', semester: 3, email: 'student10@university.edu', enrolled_credits: 15 },
        { name: 'Student 11', student_id: 'S111', program: 'B.Tech Information Technology', semester: 4, email: 'student11@university.edu', enrolled_credits: 16 },
        { name: 'Student 12', student_id: 'S112', program: 'B.B.A', semester: 5, email: 'student12@university.edu', enrolled_credits: 17 },
        { name: 'Student 13', student_id: 'S113', program: 'M.B.A', semester: 6, email: 'student13@university.edu', enrolled_credits: 18 },
        { name: 'Student 14', student_id: 'S114', program: 'M.Tech Data Science', semester: 7, email: 'student14@university.edu', enrolled_credits: 19 },
        { name: 'Student 15', student_id: 'S115', program: 'B.Tech Computer Science', semester: 8, email: 'student15@university.edu', enrolled_credits: 15 },
        { name: 'Student 16', student_id: 'S116', program: 'B.Tech Information Technology', semester: 1, email: 'student16@university.edu', enrolled_credits: 16 },
        { name: 'Student 17', student_id: 'S117', program: 'B.B.A', semester: 2, email: 'student17@university.edu', enrolled_credits: 17 },
        { name: 'Student 18', student_id: 'S118', program: 'M.B.A', semester: 3, email: 'student18@university.edu', enrolled_credits: 18 },
        { name: 'Student 19', student_id: 'S119', program: 'M.Tech Data Science', semester: 4, email: 'student19@university.edu', enrolled_credits: 19 },
        { name: 'Student 20', student_id: 'S120', program: 'B.Tech Computer Science', semester: 5, email: 'student20@university.edu', enrolled_credits: 15 },
        { name: 'Student 21', student_id: 'S121', program: 'B.Tech Information Technology', semester: 6, email: 'student21@university.edu', enrolled_credits: 16 },
        { name: 'Student 22', student_id: 'S122', program: 'B.B.A', semester: 7, email: 'student22@university.edu', enrolled_credits: 17 },
        { name: 'Student 23', student_id: 'S123', program: 'M.B.A', semester: 8, email: 'student23@university.edu', enrolled_credits: 18 },
        { name: 'Student 24', student_id: 'S124', program: 'M.Tech Data Science', semester: 1, email: 'student24@university.edu', enrolled_credits: 19 },
        { name: 'Student 25', student_id: 'S125', program: 'B.Tech Computer Science', semester: 2, email: 'student25@university.edu', enrolled_credits: 15 },
        { name: 'Student 26', student_id: 'S126', program: 'B.Tech Information Technology', semester: 3, email: 'student26@university.edu', enrolled_credits: 16 },
        { name: 'Student 27', student_id: 'S127', program: 'B.B.A', semester: 4, email: 'student27@university.edu', enrolled_credits: 17 },
        { name: 'Student 28', student_id: 'S128', program: 'M.B.A', semester: 5, email: 'student28@university.edu', enrolled_credits: 18 },
        { name: 'Student 29', student_id: 'S129', program: 'M.Tech Data Science', semester: 6, email: 'student29@university.edu', enrolled_credits: 19 },
        { name: 'Student 30', student_id: 'S130', program: 'B.Tech Computer Science', semester: 7, email: 'student30@university.edu', enrolled_credits: 15 },
        { name: 'Student 31', student_id: 'S131', program: 'B.Tech Information Technology', semester: 8, email: 'student31@university.edu', enrolled_credits: 16 },
        { name: 'Student 32', student_id: 'S132', program: 'B.B.A', semester: 1, email: 'student32@university.edu', enrolled_credits: 17 },
        { name: 'Student 33', student_id: 'S133', program: 'M.B.A', semester: 2, email: 'student33@university.edu', enrolled_credits: 18 },
        { name: 'Student 34', student_id: 'S134', program: 'M.Tech Data Science', semester: 3, email: 'student34@university.edu', enrolled_credits: 19 },
        { name: 'Student 35', student_id: 'S135', program: 'B.Tech Computer Science', semester: 4, email: 'student35@university.edu', enrolled_credits: 15 },
        { name: 'Student 36', student_id: 'S136', program: 'B.Tech Information Technology', semester: 5, email: 'student36@university.edu', enrolled_credits: 16 },
        { name: 'Student 37', student_id: 'S137', program: 'B.B.A', semester: 6, email: 'student37@university.edu', enrolled_credits: 17 },
        { name: 'Student 38', student_id: 'S138', program: 'M.B.A', semester: 7, email: 'student38@university.edu', enrolled_credits: 18 },
        { name: 'Student 39', student_id: 'S139', program: 'M.Tech Data Science', semester: 8, email: 'student39@university.edu', enrolled_credits: 19 },
        { name: 'Student 40', student_id: 'S140', program: 'B.Tech Computer Science', semester: 1, email: 'student40@university.edu', enrolled_credits: 15 },
        { name: 'Student 41', student_id: 'S141', program: 'B.Tech Information Technology', semester: 2, email: 'student41@university.edu', enrolled_credits: 16 },
        { name: 'Student 42', student_id: 'S142', program: 'B.B.A', semester: 3, email: 'student42@university.edu', enrolled_credits: 17 },
        { name: 'Student 43', student_id: 'S143', program: 'M.B.A', semester: 4, email: 'student43@university.edu', enrolled_credits: 18 },
        { name: 'Student 44', student_id: 'S144', program: 'M.Tech Data Science', semester: 5, email: 'student44@university.edu', enrolled_credits: 19 },
        { name: 'Student 45', student_id: 'S145', program: 'B.Tech Computer Science', semester: 6, email: 'student45@university.edu', enrolled_credits: 15 },
        { name: 'Student 46', student_id: 'S146', program: 'B.Tech Information Technology', semester: 7, email: 'student46@university.edu', enrolled_credits: 16 },
        { name: 'Student 47', student_id: 'S147', program: 'B.B.A', semester: 8, email: 'student47@university.edu', enrolled_credits: 17 },
        { name: 'Student 48', student_id: 'S148', program: 'M.B.A', semester: 1, email: 'student48@university.edu', enrolled_credits: 18 },
        { name: 'Student 49', student_id: 'S149', program: 'M.Tech Data Science', semester: 2, email: 'student49@university.edu', enrolled_credits: 19 },
        { name: 'Student 50', student_id: 'S150', program: 'B.Tech Computer Science', semester: 3, email: 'student50@university.edu', enrolled_credits: 15 },
        { name: 'Student 51', student_id: 'S151', program: 'B.Tech Information Technology', semester: 4, email: 'student51@university.edu', enrolled_credits: 16 },
        { name: 'Student 52', student_id: 'S152', program: 'B.B.A', semester: 5, email: 'student52@university.edu', enrolled_credits: 17 },
        { name: 'Student 53', student_id: 'S153', program: 'M.B.A', semester: 6, email: 'student53@university.edu', enrolled_credits: 18 },
        { name: 'Student 54', student_id: 'S154', program: 'M.Tech Data Science', semester: 7, email: 'student54@university.edu', enrolled_credits: 19 },
        { name: 'Student 55', student_id: 'S155', program: 'B.Tech Computer Science', semester: 8, email: 'student55@university.edu', enrolled_credits: 15 },
        { name: 'Student 56', student_id: 'S156', program: 'B.Tech Information Technology', semester: 1, email: 'student56@university.edu', enrolled_credits: 16 },
        { name: 'Student 57', student_id: 'S157', program: 'B.B.A', semester: 2, email: 'student57@university.edu', enrolled_credits: 17 },
        { name: 'Student 58', student_id: 'S158', program: 'M.B.A', semester: 3, email: 'student58@university.edu', enrolled_credits: 18 },
        { name: 'Student 59', student_id: 'S159', program: 'M.Tech Data Science', semester: 4, email: 'student59@university.edu', enrolled_credits: 19 },
        { name: 'Student 60', student_id: 'S160', program: 'B.Tech Computer Science', semester: 5, email: 'student60@university.edu', enrolled_credits: 15 },
        { name: 'Karen Black', student_id: 'S011', program: 'B.Tech Information Technology', semester: 5, email: 'karen@university.edu', enrolled_credits: 11 },
        { name: 'Leo Tolstoy', student_id: 'S012', program: 'B.Tech Information Technology', semester: 3, email: 'leo@university.edu', enrolled_credits: 8 }
      ]);
      
      await Faculty.bulkCreate([
        // Computer Science Faculty
        { name: 'Dr. Alan Turing', faculty_id: 'F001', department: 'Computer Science', max_workload_hours: 20, email: 'alan@university.edu', subjects_can_teach: ['CS201', 'CS202'] },
        { name: 'Dr. Grace Hopper', faculty_id: 'F002', department: 'Computer Science', max_workload_hours: 20, email: 'grace@university.edu', subjects_can_teach: ['CS301', 'CS304', 'CS305'] },
        { name: 'Dr. John von Neumann', faculty_id: 'F003', department: 'Computer Science', max_workload_hours: 15, email: 'john@university.edu', subjects_can_teach: ['CS401', 'CS302', 'CS303'] },
        { name: 'Dr. Ada Lovelace', faculty_id: 'F004', department: 'Computer Science', max_workload_hours: 18, email: 'ada@university.edu', subjects_can_teach: ['CS402', 'CS403', 'CS404'] },
        { name: 'Dr. Geoffrey Hinton', faculty_id: 'F005', department: 'Data Science', max_workload_hours: 15, email: 'geoffrey@university.edu', subjects_can_teach: ['CS501', 'CS401', 'CS404'] },
        
        // Management Faculty
        { name: 'Dr. Faculty 1', faculty_id: 'F101', department: 'Management', max_workload_hours: 16, email: 'faculty1@university.edu', subjects_can_teach: ['CS101', 'MGT201'] },
        { name: 'Dr. Faculty 2', faculty_id: 'F102', department: 'Data Science', max_workload_hours: 17, email: 'faculty2@university.edu', subjects_can_teach: ['CS102', 'MGT202'] },
        { name: 'Dr. Faculty 3', faculty_id: 'F103', department: 'Information Technology', max_workload_hours: 18, email: 'faculty3@university.edu', subjects_can_teach: ['CS103', 'MGT203'] },
        { name: 'Dr. Faculty 4', faculty_id: 'F104', department: 'Computer Science', max_workload_hours: 19, email: 'faculty4@university.edu', subjects_can_teach: ['CS104', 'MGT204'] },
        { name: 'Dr. Faculty 5', faculty_id: 'F105', department: 'Management', max_workload_hours: 20, email: 'faculty5@university.edu', subjects_can_teach: ['CS105', 'MGT205'] },
        { name: 'Dr. Faculty 6', faculty_id: 'F106', department: 'Data Science', max_workload_hours: 21, email: 'faculty6@university.edu', subjects_can_teach: ['CS106', 'MGT206'] },
        { name: 'Dr. Faculty 7', faculty_id: 'F107', department: 'Information Technology', max_workload_hours: 22, email: 'faculty7@university.edu', subjects_can_teach: ['CS107', 'MGT207'] },
        { name: 'Dr. Faculty 8', faculty_id: 'F108', department: 'Computer Science', max_workload_hours: 23, email: 'faculty8@university.edu', subjects_can_teach: ['CS108', 'MGT208'] },
        { name: 'Dr. Faculty 9', faculty_id: 'F109', department: 'Management', max_workload_hours: 24, email: 'faculty9@university.edu', subjects_can_teach: ['CS109', 'MGT209'] },
        { name: 'Dr. Faculty 10', faculty_id: 'F110', department: 'Data Science', max_workload_hours: 15, email: 'faculty10@university.edu', subjects_can_teach: ['CS110', 'MGT210'] },
        { name: 'Dr. Faculty 11', faculty_id: 'F111', department: 'Information Technology', max_workload_hours: 16, email: 'faculty11@university.edu', subjects_can_teach: ['CS111', 'MGT211'] },
        { name: 'Dr. Faculty 12', faculty_id: 'F112', department: 'Computer Science', max_workload_hours: 17, email: 'faculty12@university.edu', subjects_can_teach: ['CS112', 'MGT212'] },
        { name: 'Dr. Faculty 13', faculty_id: 'F113', department: 'Management', max_workload_hours: 18, email: 'faculty13@university.edu', subjects_can_teach: ['CS113', 'MGT213'] },
        { name: 'Dr. Faculty 14', faculty_id: 'F114', department: 'Data Science', max_workload_hours: 19, email: 'faculty14@university.edu', subjects_can_teach: ['CS114', 'MGT214'] },
        { name: 'Dr. Faculty 15', faculty_id: 'F115', department: 'Information Technology', max_workload_hours: 20, email: 'faculty15@university.edu', subjects_can_teach: ['CS115', 'MGT215'] },
        { name: 'Dr. Faculty 16', faculty_id: 'F116', department: 'Computer Science', max_workload_hours: 21, email: 'faculty16@university.edu', subjects_can_teach: ['CS116', 'MGT216'] },
        { name: 'Dr. Faculty 17', faculty_id: 'F117', department: 'Management', max_workload_hours: 22, email: 'faculty17@university.edu', subjects_can_teach: ['CS117', 'MGT217'] },
        { name: 'Dr. Faculty 18', faculty_id: 'F118', department: 'Data Science', max_workload_hours: 23, email: 'faculty18@university.edu', subjects_can_teach: ['CS118', 'MGT218'] },
        { name: 'Dr. Faculty 19', faculty_id: 'F119', department: 'Information Technology', max_workload_hours: 24, email: 'faculty19@university.edu', subjects_can_teach: ['CS119', 'MGT219'] },
        { name: 'Dr. Faculty 20', faculty_id: 'F120', department: 'Computer Science', max_workload_hours: 15, email: 'faculty20@university.edu', subjects_can_teach: ['CS120', 'MGT220'] },
        { name: 'Dr. Faculty 21', faculty_id: 'F121', department: 'Management', max_workload_hours: 16, email: 'faculty21@university.edu', subjects_can_teach: ['CS121', 'MGT221'] },
        { name: 'Dr. Faculty 22', faculty_id: 'F122', department: 'Data Science', max_workload_hours: 17, email: 'faculty22@university.edu', subjects_can_teach: ['CS122', 'MGT222'] },
        { name: 'Dr. Faculty 23', faculty_id: 'F123', department: 'Information Technology', max_workload_hours: 18, email: 'faculty23@university.edu', subjects_can_teach: ['CS123', 'MGT223'] },
        { name: 'Dr. Faculty 24', faculty_id: 'F124', department: 'Computer Science', max_workload_hours: 19, email: 'faculty24@university.edu', subjects_can_teach: ['CS124', 'MGT224'] },
        { name: 'Dr. Faculty 25', faculty_id: 'F125', department: 'Management', max_workload_hours: 20, email: 'faculty25@university.edu', subjects_can_teach: ['CS125', 'MGT225'] },
        { name: 'Dr. Philip Kotler', faculty_id: 'F006', department: 'Management', max_workload_hours: 20, email: 'philip@university.edu', subjects_can_teach: ['MGT202'] },
        { name: 'Dr. Peter Drucker', faculty_id: 'F007', department: 'Management', max_workload_hours: 20, email: 'peter@university.edu', subjects_can_teach: ['MGT201', 'MGT301'] }
      ]);
      
      await Course.bulkCreate([
        { course_name: 'Data Structures', course_code: 'CS201', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 3, course_type: 'core' },
        { course_name: 'Course 1', course_code: 'MGT201', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 2, course_type: 'core' },
        { course_name: 'Course 2', course_code: 'CS102', credits: 3, theory_hours: 3, program_mapping: ['B.B.A', 'M.B.A'], semester: 3, course_type: 'core' },
        { course_name: 'Course 3', course_code: 'MGT203', credits: 4, theory_hours: 4, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 4, course_type: 'elective' },
        { course_name: 'Course 4', course_code: 'CS104', credits: 3, theory_hours: 3, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 5, course_type: 'core' },
        { course_name: 'Course 5', course_code: 'MGT205', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 6, course_type: 'core' },
        { course_name: 'Course 6', course_code: 'CS106', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 7, course_type: 'elective' },
        { course_name: 'Course 7', course_code: 'MGT207', credits: 4, theory_hours: 4, program_mapping: ['B.B.A', 'M.B.A'], semester: 8, course_type: 'core' },
        { course_name: 'Course 8', course_code: 'CS108', credits: 3, theory_hours: 3, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 1, course_type: 'core' },
        { course_name: 'Course 9', course_code: 'MGT209', credits: 4, theory_hours: 4, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 2, course_type: 'elective' },
        { course_name: 'Course 10', course_code: 'CS110', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 3, course_type: 'core' },
        { course_name: 'Course 11', course_code: 'MGT211', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 4, course_type: 'core' },
        { course_name: 'Course 12', course_code: 'CS112', credits: 3, theory_hours: 3, program_mapping: ['B.B.A', 'M.B.A'], semester: 5, course_type: 'elective' },
        { course_name: 'Course 13', course_code: 'MGT213', credits: 4, theory_hours: 4, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 6, course_type: 'core' },
        { course_name: 'Course 14', course_code: 'CS114', credits: 3, theory_hours: 3, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 7, course_type: 'core' },
        { course_name: 'Course 15', course_code: 'MGT215', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 8, course_type: 'elective' },
        { course_name: 'Course 16', course_code: 'CS116', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 1, course_type: 'core' },
        { course_name: 'Course 17', course_code: 'MGT217', credits: 4, theory_hours: 4, program_mapping: ['B.B.A', 'M.B.A'], semester: 2, course_type: 'core' },
        { course_name: 'Course 18', course_code: 'CS118', credits: 3, theory_hours: 3, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 3, course_type: 'elective' },
        { course_name: 'Course 19', course_code: 'MGT219', credits: 4, theory_hours: 4, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 4, course_type: 'core' },
        { course_name: 'Course 20', course_code: 'CS120', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 5, course_type: 'core' },
        { course_name: 'Course 21', course_code: 'MGT221', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 6, course_type: 'elective' },
        { course_name: 'Course 22', course_code: 'CS122', credits: 3, theory_hours: 3, program_mapping: ['B.B.A', 'M.B.A'], semester: 7, course_type: 'core' },
        { course_name: 'Course 23', course_code: 'MGT223', credits: 4, theory_hours: 4, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 8, course_type: 'core' },
        { course_name: 'Course 24', course_code: 'CS124', credits: 3, theory_hours: 3, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 1, course_type: 'elective' },
        { course_name: 'Course 25', course_code: 'MGT225', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 2, course_type: 'core' },
        { course_name: 'Course 26', course_code: 'CS126', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 3, course_type: 'core' },
        { course_name: 'Course 27', course_code: 'MGT227', credits: 4, theory_hours: 4, program_mapping: ['B.B.A', 'M.B.A'], semester: 4, course_type: 'elective' },
        { course_name: 'Course 28', course_code: 'CS128', credits: 3, theory_hours: 3, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 5, course_type: 'core' },
        { course_name: 'Course 29', course_code: 'MGT229', credits: 4, theory_hours: 4, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 6, course_type: 'core' },
        { course_name: 'Course 30', course_code: 'CS130', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 7, course_type: 'elective' },
        { course_name: 'Course 31', course_code: 'MGT231', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 8, course_type: 'core' },
        { course_name: 'Course 32', course_code: 'CS132', credits: 3, theory_hours: 3, program_mapping: ['B.B.A', 'M.B.A'], semester: 1, course_type: 'core' },
        { course_name: 'Course 33', course_code: 'MGT233', credits: 4, theory_hours: 4, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 2, course_type: 'elective' },
        { course_name: 'Course 34', course_code: 'CS134', credits: 3, theory_hours: 3, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 3, course_type: 'core' },
        { course_name: 'Course 35', course_code: 'MGT235', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 4, course_type: 'core' },
        { course_name: 'Course 36', course_code: 'CS136', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Information Technology', 'B.B.A'], semester: 5, course_type: 'elective' },
        { course_name: 'Course 37', course_code: 'MGT237', credits: 4, theory_hours: 4, program_mapping: ['B.B.A', 'M.B.A'], semester: 6, course_type: 'core' },
        { course_name: 'Course 38', course_code: 'CS138', credits: 3, theory_hours: 3, program_mapping: ['M.B.A', 'M.Tech Data Science'], semester: 7, course_type: 'core' },
        { course_name: 'Course 39', course_code: 'MGT239', credits: 4, theory_hours: 4, program_mapping: ['M.Tech Data Science', 'B.Tech Computer Science'], semester: 8, course_type: 'elective' },
        { course_name: 'Course 40', course_code: 'CS140', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 1, course_type: 'core' },
        { course_name: 'Algorithms', course_code: 'CS202', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 3, course_type: 'core' },
        { course_name: 'Database Systems', course_code: 'CS301', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 5, course_type: 'core' },
        { course_name: 'Machine Learning', course_code: 'CS401', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'M.Tech Data Science'], semester: 7, course_type: 'elective' },
        { course_name: 'Artificial Intelligence', course_code: 'CS402', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'M.Tech Computer Science'], semester: 7, course_type: 'elective' },
        { course_name: 'Cloud Computing', course_code: 'CS403', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 7, course_type: 'elective' },
        { course_name: 'Big Data Analytics', course_code: 'CS404', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science', 'M.Tech Data Science'], semester: 7, course_type: 'elective' },
        { course_name: 'Web Technologies', course_code: 'CS305', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science', 'B.Tech Information Technology'], semester: 5, course_type: 'elective' },
        { course_name: 'Deep Learning', course_code: 'CS501', credits: 3, theory_hours: 3, program_mapping: ['M.Tech Computer Science', 'M.Tech Data Science'], semester: 1, course_type: 'elective' },
        { course_name: 'Financial Management', course_code: 'MGT201', credits: 3, theory_hours: 3, program_mapping: ['B.B.A', 'M.B.A'], semester: 3, course_type: 'core' },
        { course_name: 'Marketing Principles', course_code: 'MGT202', credits: 3, theory_hours: 3, program_mapping: ['B.B.A'], semester: 3, course_type: 'core' },
        { course_name: 'Business Analytics', course_code: 'MGT301', credits: 4, theory_hours: 4, program_mapping: ['B.B.A', 'M.B.A'], semester: 5, course_type: 'elective' },
        { course_name: 'Computer Networks', course_code: 'CS302', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science'], semester: 5, course_type: 'core' },
        { course_name: 'Operating Systems', course_code: 'CS303', credits: 4, theory_hours: 4, program_mapping: ['B.Tech Computer Science'], semester: 5, course_type: 'core' },
        { course_name: 'Software Engineering', course_code: 'CS304', credits: 3, theory_hours: 3, program_mapping: ['B.Tech Computer Science'], semester: 5, course_type: 'core' }
      ]);
      
      await Room.bulkCreate([
        { room_number: 'C-101', room_type: 'classroom', capacity: 60, building: 'CS Block' },
        { room_number: 'C-102', room_type: 'classroom', capacity: 60, building: 'CS Block' },
        { room_number: 'L-201', room_type: 'lab', capacity: 30, building: 'CS Block' },
        { room_number: 'A-301', room_type: 'auditorium', capacity: 150, building: 'Main Block' },
        { room_number: 'R-101', room_type: 'classroom', capacity: 35, building: 'Building 2' },
        { room_number: 'R-102', room_type: 'classroom', capacity: 40, building: 'Building 3' },
        { room_number: 'R-103', room_type: 'classroom', capacity: 45, building: 'Building 1' },
        { room_number: 'R-104', room_type: 'lab', capacity: 50, building: 'Building 2' },
        { room_number: 'R-105', room_type: 'classroom', capacity: 55, building: 'Building 3' },
        { room_number: 'R-106', room_type: 'classroom', capacity: 60, building: 'Building 1' },
        { room_number: 'R-107', room_type: 'classroom', capacity: 65, building: 'Building 2' },
        { room_number: 'R-108', room_type: 'lab', capacity: 70, building: 'Building 3' },
        { room_number: 'R-109', room_type: 'classroom', capacity: 75, building: 'Building 1' },
        { room_number: 'R-110', room_type: 'classroom', capacity: 80, building: 'Building 2' },
        { room_number: 'R-111', room_type: 'classroom', capacity: 85, building: 'Building 3' },
        { room_number: 'R-112', room_type: 'lab', capacity: 90, building: 'Building 1' },
        { room_number: 'R-113', room_type: 'classroom', capacity: 95, building: 'Building 2' },
        { room_number: 'R-114', room_type: 'classroom', capacity: 100, building: 'Building 3' },
        { room_number: 'R-115', room_type: 'classroom', capacity: 105, building: 'Building 1' },
        { room_number: 'R-116', room_type: 'lab', capacity: 110, building: 'Building 2' },
        { room_number: 'R-117', room_type: 'classroom', capacity: 115, building: 'Building 3' },
        { room_number: 'R-118', room_type: 'classroom', capacity: 120, building: 'Building 1' },
        { room_number: 'R-119', room_type: 'classroom', capacity: 125, building: 'Building 2' },
        { room_number: 'R-120', room_type: 'lab', capacity: 130, building: 'Building 3' }
      ]);

      await Timetable.bulkCreate([
        { name: 'Fall 2024 Draft', academic_year: '2024-2025', semester: 'odd', status: 'draft' }
      ]);
      
      console.log('Sample data added successfully!');
      alert('Sample data added successfully!');
      await loadDashboardData(); // Refresh data after adding samples
    } catch (error) {
      console.error('Error adding sample data:', error);
      alert('Error adding sample data: ' + (error.message || 'Check console for details'));
    } finally {
      setAddingSample(false);
    }
  };

  const handleDeleteTimetable = async (id) => {
    if (window.confirm('Are you sure you want to delete this timetable?')) {
      try {
        await Timetable.delete(id);
        
        // Also delete associated time slots
        const slots = await TimeSlot.filter({ timetable_id: id });
        for (const slot of slots) {
          await TimeSlot.delete(slot.id);
        }
        
        await loadDashboardData();
      } catch (error) {
        console.error('Error deleting timetable:', error);
      }
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <Card className="relative overflow-hidden bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 transform translate-x-8 -translate-y-8 ${color} rounded-full opacity-10`} />
      <CardHeader className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <CardTitle className="text-3xl font-bold mt-2 text-slate-900">
              {value}
            </CardTitle>
          </div>
          <div className={`p-3 rounded-xl ${color} bg-opacity-20 shadow-sm`}>
            <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
          </div>
        </div>
        {trend && (
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="w-4 h-4 mr-1 text-emerald-500" />
            <span className="text-emerald-600 font-medium">{trend}</span>
          </div>
        )}
      </CardHeader>
    </Card>
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'published': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'draft': return <Clock className="w-4 h-4 text-amber-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'bg-emerald-100 text-emerald-800';
      case 'draft': return 'bg-amber-100 text-amber-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            University Dashboard
          </h1>
          <p className="text-slate-600 text-lg">
            AI-powered timetable management system for Edu Flow
          </p>
        </div>

        {/* Latest Timetable Widget */}
        {latestTimetable && (
          <div className="mb-8">
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-xl">
              <CardHeader className="border-b border-blue-400/30">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-xl text-white">
                      <Zap className="w-6 h-6" />
                      Latest Generated Timetable
                    </CardTitle>
                    <p className="text-blue-100 mt-1">Most recent AI-generated schedule</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium border border-white/20 ${
                    latestTimetable.status === 'published' 
                      ? 'bg-emerald-500/20 text-emerald-100' 
                      : 'bg-amber-500/20 text-amber-100'
                  }`}>
                    {latestTimetable.status}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div>
                    <h4 className="font-semibold text-lg text-white mb-1">{latestTimetable.name}</h4>
                    <p className="text-blue-100 text-sm">
                      {latestTimetable.academic_year} • {latestTimetable.semester.charAt(0).toUpperCase() + latestTimetable.semester.slice(1)} Semester
                    </p>
                    <p className="text-blue-200 text-xs mt-1">
                      Generated: {format(new Date(latestTimetable.created_date), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                  
                  {latestTimetableStats && (
                    <>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">{latestTimetableStats.courseCount}</div>
                        <div className="text-blue-100 text-sm">Courses Scheduled</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">{latestTimetableStats.facultyCount}</div>
                        <div className="text-blue-100 text-sm">Faculty Assigned</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">{latestTimetableStats.roomCount}</div>
                        <div className="text-blue-100 text-sm">Rooms Allocated</div>
                      </div>
                    </>
                  )}
                </div>

                {latestTimetableStats && latestTimetableStats.programs.length > 0 && (
                  <div className="mb-4">
                    <p className="text-blue-100 text-sm mb-2">Programs Covered:</p>
                    <div className="flex flex-wrap gap-2">
                      {latestTimetableStats.programs.map((program, index) => (
                        <span key={index} className="px-3 py-1 bg-white/10 rounded-full text-xs text-blue-100 border border-white/20">
                          {program}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-blue-100 text-sm">
                    Total Sessions: <span className="font-semibold text-white">{latestTimetableStats?.totalSlots || 0}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link to={createPageUrl(`TimetableGenerator?timetable_id=${latestTimetable.id}`)}>
                      <Button variant="secondary" className="bg-white text-blue-600 hover:bg-blue-50">
                        <Eye className="w-4 h-4 mr-2" />
                        View Full Timetable
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      className="bg-red-500 hover:bg-red-600 text-white border-0"
                      onClick={() => handleDeleteTimetable(latestTimetable.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-4">
            <Link to={createPageUrl("TimetableGenerator")}>
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                <Calendar className="w-5 h-5 mr-2" />
                Generate New Timetable
              </Button>
            </Link>
            <Link to={createPageUrl("Students")}>
              <Button variant="outline" className="border-2 border-emerald-200 hover:bg-emerald-50 transition-all duration-300">
                <Users className="w-5 h-5 mr-2" />
                Manage Students
              </Button>
            </Link>
            <Link to={createPageUrl("Faculty")}>
              <Button variant="outline" className="border-2 border-purple-200 hover:bg-purple-50 transition-all duration-300">
                <BookOpen className="w-5 h-5 mr-2" />
                Manage Faculty
              </Button>
            </Link>
            <Link to={createPageUrl("Courses")}>
              <Button variant="outline" className="border-2 border-amber-200 hover:bg-amber-50 transition-all duration-300">
                <BookOpen className="w-5 h-5 mr-2" />
                Manage Courses
              </Button>
            </Link>
            <Link to={createPageUrl("Rooms")}>
              <Button variant="outline" className="border-2 border-orange-200 hover:bg-orange-50 transition-all duration-300">
                <MapPin className="w-5 h-5 mr-2" />
                Available Rooms
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={addSampleData}
              disabled={addingSample}
              className="border-2 border-indigo-200 hover:bg-indigo-50 transition-all duration-300"
            >
              <Plus className="w-5 h-5 mr-2" />
              {addingSample ? "Adding Sample Data..." : "Add Sample Data"}
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Students"
            value={stats.students}
            icon={Users}
            color="bg-blue-500"
            trend="12% this semester"
          />
          <StatCard
            title="Faculty Members"
            value={stats.faculty}
            icon={BookOpen}
            color="bg-emerald-500"
            trend="5 new hires"
          />
          <StatCard
            title="Active Courses"
            value={stats.courses}
            icon={Calendar}
            color="bg-purple-500"
            trend="8 new courses"
          />
          <StatCard
            title="Available Rooms"
            value={stats.rooms}
            icon={MapPin}
            color="bg-amber-500"
            trend="98% utilization"
          />
        </div>

        {/* Recent Timetables */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="border-b border-slate-100">
                <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  Recent Timetables
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  {recentTimetables.length > 0 ? (
                    recentTimetables.map((timetable) => (
                      <div key={timetable.id} className="p-6 hover:bg-slate-50/50 transition-colors duration-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(timetable.status)}
                            <div>
                              <h3 className="font-semibold text-slate-900">{timetable.name}</h3>
                              <p className="text-sm text-slate-600">
                                {timetable.academic_year} • {timetable.semester.charAt(0).toUpperCase() + timetable.semester.slice(1)} Semester
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                Generated: {format(new Date(timetable.created_date), 'MMM dd, yyyy HH:mm')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(timetable.status)}`}>
                              {timetable.status}
                            </span>
                            <div className="flex gap-2">
                              <Link to={createPageUrl(`TimetableGenerator?timetable_id=${timetable.id}`)}>
                                <Button size="sm" variant="ghost">
                                  View Details
                                </Button>
                              </Link>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600 hover:text-red-800 hover:bg-red-50"
                                onClick={() => handleDeleteTimetable(timetable.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-12 text-center">
                      <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                      <h3 className="font-medium text-slate-900 mb-2">No timetables yet</h3>
                      <p className="text-slate-600 mb-4">Create your first AI-generated timetable</p>
                      <Link to={createPageUrl("TimetableGenerator")}>
                        <Button>
                          <Calendar className="w-4 h-4 mr-2" />
                          Generate Timetable
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-900">System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Timetable Engine</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium text-emerald-600">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Conflict Detection</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium text-emerald-600">Running</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Last Backup</span>
                  <span className="text-sm text-slate-500">2 hours ago</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
