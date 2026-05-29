const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.jsx', 'utf8');

const students = [];
const programs = ['B.Tech Computer Science', 'B.Tech Information Technology', 'B.B.A', 'M.B.A', 'M.Tech Data Science'];
for (let i = 1; i <= 60; i++) {
  students.push(`{ name: 'Student ${i}', student_id: 'S${100+i}', program: '${programs[i % programs.length]}', semester: ${(i % 8) + 1}, email: 'student${i}@university.edu', enrolled_credits: ${15 + (i % 5)} }`);
}

const faculty = [];
const depts = ['Computer Science', 'Management', 'Data Science', 'Information Technology'];
for (let i = 1; i <= 25; i++) {
  faculty.push(`{ name: 'Dr. Faculty ${i}', faculty_id: 'F${100+i}', department: '${depts[i % depts.length]}', max_workload_hours: ${15 + (i % 10)}, email: 'faculty${i}@university.edu', subjects_can_teach: ['CS${100 + i}', 'MGT${200 + i}'] }`);
}

const courses = [];
for (let i = 1; i <= 40; i++) {
  courses.push(`{ course_name: 'Course ${i}', course_code: '${i % 2 === 0 ? 'CS'+(100+i) : 'MGT'+(200+i)}', credits: ${3 + (i % 2)}, theory_hours: ${3 + (i % 2)}, program_mapping: ['${programs[i % programs.length]}', '${programs[(i+1) % programs.length]}'], semester: ${(i % 8) + 1}, course_type: '${i % 3 === 0 ? 'elective' : 'core'}' }`);
}

const rooms = [];
for (let i = 1; i <= 20; i++) {
  rooms.push(`{ room_number: 'R-${100 + i}', room_type: '${i % 4 === 0 ? 'lab' : 'classroom'}', capacity: ${30 + (i * 5)}, building: 'Building ${i % 3 + 1}' }`);
}

content = content.replace('// B.Tech Information Technology', '// B.Tech Information Technology\n        ' + students.join(',\n        ') + ',');
content = content.replace('// Management Faculty', '// Management Faculty\n        ' + faculty.join(',\n        ') + ',');
content = content.replace("course_type: 'core' }", "course_type: 'core' },\n        " + courses.join(',\n        '));
content = content.replace("building: 'Main Block' }", "building: 'Main Block' },\n        " + rooms.join(',\n        '));

fs.writeFileSync('src/pages/Dashboard.jsx', content);
