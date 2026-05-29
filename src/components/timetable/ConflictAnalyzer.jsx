import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Clock, Users, MapPin } from "lucide-react";

export default function ConflictAnalyzer({ timeSlots, students, faculty, rooms }) {
  const analyzeConflicts = () => {
    const conflicts = [];

    // Group slots by time
    const slotsByTime = {};
    timeSlots.forEach(slot => {
      const timeKey = `${slot.day}-${slot.time_slot}`;
      if (!slotsByTime[timeKey]) {
        slotsByTime[timeKey] = [];
      }
      slotsByTime[timeKey].push(slot);
    });

    // Check for conflicts
    Object.entries(slotsByTime).forEach(([timeKey, slots]) => {
      if (slots.length > 1) {
        // Faculty conflicts
        const facultyMap = {};
        slots.forEach(slot => {
          if (slot.faculty_id) {
            if (facultyMap[slot.faculty_id]) {
              conflicts.push({
                type: 'faculty_conflict',
                severity: 'high',
                description: `Faculty ${slot.faculty_id} assigned to multiple classes at ${slot.time_slot} on ${slot.day}`,
                slots: [facultyMap[slot.faculty_id], slot],
                time: timeKey
              });
            } else {
              facultyMap[slot.faculty_id] = slot;
            }
          }
        });

        // Room conflicts
        const roomMap = {};
        slots.forEach(slot => {
          if (slot.room_number) {
            if (roomMap[slot.room_number]) {
              conflicts.push({
                type: 'room_conflict',
                severity: 'high',
                description: `Room ${slot.room_number} assigned to multiple classes at ${slot.time_slot} on ${slot.day}`,
                slots: [roomMap[slot.room_number], slot],
                time: timeKey
              });
            } else {
              roomMap[slot.room_number] = slot;
            }
          }
        });

        // Student conflicts (same program and semester)
        const studentGroups = {};
        slots.forEach(slot => {
          const groupKey = `${slot.program}-${slot.semester}`;
          if (studentGroups[groupKey]) {
            conflicts.push({
              type: 'student_conflict',
              severity: 'high',
              description: `Students in ${slot.program} Semester ${slot.semester} have conflicting classes at ${slot.time_slot} on ${slot.day}`,
              slots: [studentGroups[groupKey], slot],
              time: timeKey
            });
          } else {
            studentGroups[groupKey] = slot;
          }
        });
      }
    });

    // Check faculty workload
    const facultyWorkload = {};
    timeSlots.forEach(slot => {
      if (slot.faculty_id) {
        if (!facultyWorkload[slot.faculty_id]) {
          facultyWorkload[slot.faculty_id] = 0;
        }
        facultyWorkload[slot.faculty_id] += 1; // Count sessions
      }
    });

    // Check against max workload
    faculty.forEach(f => {
      const currentWorkload = facultyWorkload[f.faculty_id] || 0;
      const maxSessions = Math.floor((f.max_workload_hours || 20) / 1); // Assuming 1 hour per session
      
      if (currentWorkload > maxSessions) {
        conflicts.push({
          type: 'workload_exceeded',
          severity: 'medium',
          description: `Faculty ${f.name} (${f.faculty_id}) has ${currentWorkload} sessions, exceeding max workload of ${maxSessions} sessions`,
          faculty_id: f.faculty_id,
          current: currentWorkload,
          max: maxSessions
        });
      }
    });

    // Check room capacity vs expected students
    timeSlots.forEach(slot => {
      const room = rooms.find(r => r.room_number === slot.room_number);
      const expectedStudents = students.filter(s => 
        s.program === slot.program && s.semester === slot.semester
      ).length;

      if (room && expectedStudents > room.capacity) {
        conflicts.push({
          type: 'capacity_exceeded',
          severity: 'medium',
          description: `Room ${slot.room_number} has capacity ${room.capacity} but ${expectedStudents} students expected for ${slot.course_code}`,
          slot,
          capacity: room.capacity,
          expected: expectedStudents
        });
      }
    });

    return conflicts;
  };

  const conflicts = analyzeConflicts();
  const highSeverityConflicts = conflicts.filter(c => c.severity === 'high');
  const mediumSeverityConflicts = conflicts.filter(c => c.severity === 'medium');

  const getConflictIcon = (type) => {
    switch (type) {
      case 'faculty_conflict': return <Users className="w-4 h-4" />;
      case 'room_conflict': return <MapPin className="w-4 h-4" />;
      case 'student_conflict': return <Clock className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getConflictColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2">
          {conflicts.length === 0 ? (
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-600" />
          )}
          Conflict Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {conflicts.length === 0 ? (
          <Alert className="border-emerald-200 bg-emerald-50">
            <CheckCircle className="h-4 w-4 text-emerald-600" />
            <AlertDescription className="text-emerald-800">
              No conflicts detected! The timetable is ready for publication.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-6">
            {highSeverityConflicts.length > 0 && (
              <div>
                <h3 className="font-semibold text-red-700 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Critical Conflicts ({highSeverityConflicts.length})
                </h3>
                <div className="space-y-3">
                  {highSeverityConflicts.map((conflict, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
                      {getConflictIcon(conflict.type)}
                      <div className="flex-1">
                        <div className="font-medium text-red-900">{conflict.description}</div>
                        <Badge className={`mt-1 ${getConflictColor(conflict.severity)}`}>
                          {conflict.type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mediumSeverityConflicts.length > 0 && (
              <div>
                <h3 className="font-semibold text-amber-700 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Warnings ({mediumSeverityConflicts.length})
                </h3>
                <div className="space-y-3">
                  {mediumSeverityConflicts.map((conflict, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      {getConflictIcon(conflict.type)}
                      <div className="flex-1">
                        <div className="font-medium text-amber-900">{conflict.description}</div>
                        <Badge className={`mt-1 ${getConflictColor(conflict.severity)}`}>
                          {conflict.type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Alert className="border-blue-200 bg-blue-50">
              <AlertTriangle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                Resolve conflicts before publishing the timetable. You can regenerate or manually edit conflicting slots.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}