import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, Clock, MapPin, User, Edit, Trash2 } from "lucide-react";


const TIME_SLOTS = [
  "09:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00",
  "14:00-15:00", "15:00-16:00", "16:00-17:00", "17:00-18:00"
];

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export default function TimetableGrid({
  timeSlots,
  onSlotEdit,
  onSlotDelete,
  conflicts = [],
  viewMode = 'admin', // admin, student, faculty
  userFilter = null,
  parameters = null
}) {
  const [selectedProgram, setSelectedProgram] = useState("all");
  const [selectedSemester, setSelectedSemester] = useState("all");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");

  const displayTimeSlots = parameters?.time_slots || TIME_SLOTS;
  const displayDays = parameters?.working_days || DAYS;

  const filteredSlots = timeSlots.filter(slot => {
    if (viewMode === 'student' && userFilter) {
      // Common courses (no specialization) OR courses matching student's specialization
      const isSpecializationMatch = !slot.specialization || slot.specialization === 'Not Applicable' || slot.specialization === userFilter.specialization;
      return slot.program === userFilter.program && slot.semester === userFilter.semester && isSpecializationMatch;
    }
    if (viewMode === 'faculty' && userFilter) {
      return slot.faculty_id === userFilter.faculty_id;
    }
    if (selectedProgram !== "all" && slot.program !== selectedProgram) return false;
    if (selectedSemester !== "all" && slot.semester.toString() !== selectedSemester) return false;
    if (selectedSpecialization !== "all" && (slot.specialization || 'Not Applicable') !== selectedSpecialization) return false;
    return true;
  });

  const getSlotConflicts = (slot) => {
    return conflicts.filter(conflict =>
      conflict.slot_id === slot.id ||
      (conflict.day === slot.day && conflict.time_slot === slot.time_slot)
    );
  };

  const getSlotColor = (slot, conflicts) => {
    if (conflicts.length > 0) return "bg-red-50 border-red-200";
    if (slot.session_type === "practical") return "bg-blue-50 border-blue-200";
    return "bg-green-50 border-green-200";
  };

  const programs = [...new Set(timeSlots.map(slot => slot.program))];
  const semesters = [...new Set(timeSlots.map(slot => slot.semester.toString()))].sort((a, b) => parseInt(a) - parseInt(b));
  const specializations = [...new Set(timeSlots.map(slot => slot.specialization || 'Not Applicable'))];

  return (
    <div className="space-y-6">
      {/* Filters */}
      {viewMode === 'admin' && (
        <div className="flex flex-wrap gap-4 mb-6">
          <Select value={selectedProgram} onValueChange={setSelectedProgram}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by Program" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Programs</SelectItem>
              {programs.map(program => (
                <SelectItem key={program} value={program}>{program}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedSemester} onValueChange={setSelectedSemester}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {semesters.map(sem => (
                <SelectItem key={sem} value={sem}>Sem {sem}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by Specialization" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Specializations</SelectItem>
              {specializations.map(spec => (
                <SelectItem key={spec} value={spec}>{spec}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Timetable Grid */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            {viewMode === 'student' ? 'My Timetable' :
             viewMode === 'faculty' ? 'My Teaching Schedule' : 'Master Timetable'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="p-4 text-left font-semibold text-slate-700 w-32">Time</th>
                  {displayDays.map(day => (
                    <th key={day} className="p-4 text-left font-semibold text-slate-700 capitalize min-w-48">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayTimeSlots.map(timeSlot => (
                  <tr key={timeSlot} className="hover:bg-slate-50/50">
                    <td className="p-4 font-medium text-slate-700 bg-slate-50/50 border-r">
                      {timeSlot}
                    </td>
                    {displayDays.map(day => {
                      const slotsInCell = filteredSlots.filter(
                        s => s.day === day && s.time_slot === timeSlot
                      );

                      return (
                        <td key={`${day}-${timeSlot}`} className="p-2 align-top">
                          {slotsInCell.length > 0 ? (
                            <div className="space-y-2">
                            {slotsInCell.map((slot, index) => {
                              const slotConflicts = getSlotConflicts(slot);
                              return (
                                <div
                                  key={index}
                                  className={`p-3 rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer ${getSlotColor(slot, slotConflicts)}`}
                                  onClick={() => onSlotEdit && onSlotEdit(slot)}
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <div className="font-semibold text-sm text-slate-900">
                                        {slot.course_code}
                                      </div>
                                      {slotConflicts.length > 0 && (
                                        <AlertTriangle className="w-4 h-4 text-red-500" />
                                      )}
                                    </div>

                                    <div className="text-xs space-y-1">
                                      <div className="flex items-center gap-1 text-slate-600">
                                        <User className="w-3 h-3" />
                                        {slot.faculty_name || slot.faculty_id}
                                      </div>
                                      <div className="flex items-center gap-1 text-slate-600">
                                        <MapPin className="w-3 h-3" />
                                        {slot.room_number}
                                      </div>
                                      <div className="text-slate-500">
                                        {slot.program} • Sem {slot.semester}
                                      </div>
                                      {slot.specialization && slot.specialization !== "Not Applicable" && (
                                        <Badge variant="outline" className="text-xs mt-1">
                                          {slot.specialization}
                                        </Badge>
                                      )}
                                    </div>

                                    <div className="flex items-center justify-between pt-1">
                                      <Badge
                                        variant={slot.session_type === 'practical' ? 'default' : 'secondary'}
                                        className="text-xs"
                                      >
                                        {slot.session_type}
                                      </Badge>

                                      {viewMode === 'admin' && (
                                        <div className="flex gap-1">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 w-6 p-0 hover:bg-blue-100"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onSlotEdit(slot);
                                            }}
                                          >
                                            <Edit className="w-3 h-3" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 w-6 p-0 hover:bg-red-100"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onSlotDelete(slot);
                                            }}
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </Button>
                                        </div>
                                      )}
                                    </div>

                                    {slotConflicts.length > 0 && (
                                      <div className="mt-2 p-2 bg-red-50 rounded border border-red-200">
                                        <div className="text-xs text-red-700 font-medium">
                                          Conflicts: {slotConflicts.length}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                            </div>
                          ) : (
                            <div className="h-24 rounded-lg flex items-center justify-center text-slate-400 text-xs">
                              {/* Empty slot */}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}