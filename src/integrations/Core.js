export const InvokeLLM = async ({ prompt, data, response_json_schema }) => {
  console.log("Mock InvokeLLM called with prompt:", prompt);
  
  // If data is provided, use it to generate a rich, full mock timetable
  if (data && data.courses && data.courses.length > 0) {
    const days = ["monday", "tuesday", "wednesday", "thursday", "friday"];
    const times = ["09:00-10:00", "10:00-11:00", "11:00-12:00", "13:00-14:00", "14:00-15:00", "15:00-16:00", "16:00-17:00"];
    
    const slots = [];
    
    let facultyIndex = 0;
    let roomIndex = 0;
    let dayIndex = 0;
    let timeIndex = 0;

    for (let c = 0; c < data.courses.length; c++) {
      const course = data.courses[c];
      
      // Attempt to schedule it 2-3 times per week to make the timetable look full
      const sessionsPerWeek = course.credits || 3;
      
      for (let i = 0; i < sessionsPerWeek; i++) {
        // Find a faculty who can teach it, or just fallback to any faculty
        const faculty = data.faculty.find(f => f.subjects_can_teach && f.subjects_can_teach.includes(course.course_code)) 
                        || data.faculty[facultyIndex % data.faculty.length];
                        
        const room = data.rooms[roomIndex % data.rooms.length];
        const day = days[dayIndex % days.length];
        const time = times[timeIndex % times.length];
        
        const programs = course.program_mapping && course.program_mapping.length > 0 ? course.program_mapping : ['B.Tech Computer Science'];
        
        for (const p of programs) {
          slots.push({
            day: day,
            time_slot: time,
            course_code: course.course_code,
            course_name: course.course_name,
            faculty_id: faculty.faculty_id,
            faculty_name: faculty.name,
            room_number: room.room_number,
            program: p,
            semester: course.semester || 1,
            specialization: course.specialization_mapping ? course.specialization_mapping[0] : "General",
            session_type: course.course_type === 'elective' ? 'practical' : 'theory'
          });
        }

        facultyIndex++;
        roomIndex++;
        dayIndex++;
        if (dayIndex >= days.length) {
          dayIndex = 0;
          timeIndex++;
          if (timeIndex >= times.length) {
            timeIndex = 0;
          }
        }
      }
    }

    return {
      timetable_slots: slots,
      conflicts: [],
      statistics: {
        total_sessions: slots.length,
        programs_covered: new Set(slots.map(s => s.program)).size,
        faculty_utilized: new Set(slots.map(s => s.faculty_id)).size,
        rooms_utilized: new Set(slots.map(s => s.room_number)).size
      }
    };
  }

  // Fallback if no data is provided
  return {
    timetable_slots: [
      {
        day: "monday",
        time_slot: "09:00-10:00",
        course_code: "CS201",
        course_name: "Data Structures",
        faculty_id: "F001",
        faculty_name: "Dr. Alan Turing",
        room_number: "C-101",
        program: "B.Tech Computer Science",
        semester: 3,
        specialization: "Not Applicable",
        session_type: "theory"
      }
    ],
    conflicts: [],
    statistics: {
      total_sessions: 1,
      programs_covered: 1,
      faculty_utilized: 1,
      rooms_utilized: 1
    }
  };
};
