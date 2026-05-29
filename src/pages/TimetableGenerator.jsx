
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Settings, 
  Zap, 
  AlertTriangle, 
  CheckCircle,
  RefreshCw,
  Clock,
  Users,
  BookOpen,
  Eye,
  Save,
  Shuffle,
  ArrowLeft
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { InvokeLLM } from "@/integrations/Core";
import { Student } from "@/entities/Student";
import { Faculty } from "@/entities/Faculty";
import { Course } from "@/entities/Course";
import { Room } from "@/entities/Room";
import { Timetable } from "@/entities/Timetable";
import { TimeSlot } from "@/entities/TimeSlot";

import TimetableGrid from "../components/timetable/TimetableGrid";
import ConflictAnalyzer from "../components/timetable/ConflictAnalyzer";
import ExportOptions from "../components/timetable/ExportOptions";

export default function TimetableGenerator() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [generatedTimetable, setGeneratedTimetable] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [savedTimetable, setSavedTimetable] = useState(null);
  const [viewedTimetableId, setViewedTimetableId] = useState(null);
  
  const [parameters, setParameters] = useState({
    name: '',
    academic_year: '2024-25',
    semester: 'odd',
    time_slots: ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00', '15:00-16:00', '16:00-17:00'],
    working_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    optimization_priority: 'faculty_availability'
  });

  const [data, setData] = useState({
    students: [],
    faculty: [],
    courses: [],
    rooms: []
  });

  const [viewMode, setViewMode] = useState('admin'); // admin, student, faculty
  const [activeTab, setActiveTab] = useState('generator');

  // Add retry logic for API calls
  const retryWithDelay = async (fn, maxRetries = 3, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (error.response?.status === 429 && i < maxRetries - 1) {
          // Rate limit hit, wait before retrying
          await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
          continue;
        }
        throw error;
      }
    }
  };

  const loadSavedTimetable = React.useCallback(async (timetableId) => {
    try {
      const timetable = await retryWithDelay(() => Timetable.get(timetableId));
      if (timetable) {
        const timeSlots = await retryWithDelay(() => TimeSlot.filter({ timetable_id: timetable.id }));
        setParameters({
          name: timetable.name,
          academic_year: timetable.academic_year,
          semester: timetable.semester,
          ...timetable.generation_parameters
        });
        setGeneratedTimetable({
          timetable_slots: timeSlots,
          conflicts: timetable.conflicts || [],
          statistics: {}
        });
        setTimeSlots(timeSlots);
        setConflicts(timetable.conflicts || []);
        setSavedTimetable(timetable);
        setStep(3);
      }
    } catch (error) {
      console.error("Error loading saved timetable:", error);
      setConflicts(prev => [...prev, {
        type: 'load_saved_error',
        description: `Failed to load saved timetable ID: ${timetableId}. It might have been deleted or there's a network issue.`,
        severity: 'high'
      }]);
    }
  }, []);

  const loadExistingData = React.useCallback(async () => {
    setLoading(true);
    try {
      // Load data sequentially with delays to avoid rate limits
      const students = await retryWithDelay(() => Student.list());
      await new Promise(resolve => setTimeout(resolve, 200)); 
      
      const faculty = await retryWithDelay(() => Faculty.list());
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const courses = await retryWithDelay(() => Course.list());
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const rooms = await retryWithDelay(() => Room.list());
      
      setData({ students, faculty, courses, rooms });

      const urlParams = new URLSearchParams(window.location.search);
      const timetableId = urlParams.get('timetable_id');
      
      if (timetableId) {
        setViewedTimetableId(timetableId);
        await loadSavedTimetable(timetableId);
      } else {
        // Set default timetable name only if not loading a saved one
        setParameters(prev => {
          // Only override if it's empty or the absolute initial default
          if (!prev.name || prev.name === 'Fall 2024 Draft') {
            return {
              ...prev,
              name: `${prev.semester.charAt(0).toUpperCase() + prev.semester.slice(1)} ${prev.academic_year} Timetable`
            };
          }
          return prev;
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setConflicts([{
        type: 'loading_error',
        description: 'Failed to load required data. Please refresh the page and try again.',
        severity: 'high'
      }]);
    }
    setLoading(false);
  }, [loadSavedTimetable]);

  useEffect(() => {
    loadExistingData();
  }, [loadExistingData]);

  const generateTimetableWithAI = async () => {
    setLoading(true);
    setConflicts([]);
    
    try {
      const prompt = `
        Generate an optimal university timetable with the following constraints:
        
        PARAMETERS:
        - Academic Year: ${parameters.academic_year}
        - Semester: ${parameters.semester}
        - Time Slots: ${parameters.time_slots.join(', ')}
        - Working Days: ${parameters.working_days.join(', ')}
        - Optimization Priority: ${parameters.optimization_priority}
        
        AVAILABLE DATA:
        Students: ${data.students.length} records
        Faculty: ${data.faculty.length} records  
        Courses: ${data.courses.length} records
        Rooms: ${data.rooms.length} records
        
        DETAILED STUDENT DATA (SAMPLE):
        ${JSON.stringify(data.students.slice(0, 10).map(s => ({
          student_id: s.student_id,
          program: s.program,
          semester: s.semester,
          specialization: s.specialization,
          enrolled_courses: s.elective_choices
        })), null, 2)}

        DETAILED FACULTY DATA (SAMPLE):
        ${JSON.stringify(data.faculty.slice(0, 5).map(f => ({
          faculty_id: f.faculty_id,
          name: f.name,
          department: f.department,
          subjects_can_teach: f.subjects_can_teach,
          max_workload_hours: f.max_workload_hours
        })), null, 2)}
        
        DETAILED COURSE DATA (SAMPLE):
        ${JSON.stringify(data.courses.slice(0, 10).map(c => ({
          course_code: c.course_code,
          course_name: c.course_name,
          credits: c.credits,
          program_mapping: c.program_mapping,
          specialization_mapping: c.specialization_mapping,
          semester: c.semester,
          course_type: c.course_type
        })), null, 2)}
        
        DETAILED ROOM DATA:
        ${JSON.stringify(data.rooms.map(r => ({
          room_number: r.room_number,
          room_type: r.room_type,
          capacity: r.capacity,
          availability_slots: r.availability_slots,
          building: r.building
        })), null, 2)}
        
        GENERATION RULES:
        1.  **Specialization Constraint:** A course with a defined 'specialization_mapping' MUST only be assigned to student groups of that specialization. If 'specialization_mapping' is empty or null, the course is common for all students in the 'program_mapping'.
        2.  **Conflict-Free Scheduling:** No student, faculty, or room can be double-booked at the same time slot.
        3.  **Student Clashes:** A student cannot have two classes simultaneously. This includes clashes between their common courses and specialization courses.
        4.  **Workload & Availability:** Respect faculty's 'max_workload_hours' and their weekly availability if provided.
        5.  **Room Assignment:** Match room capacity with student numbers for that program/semester/specialization. Assign 'practical' courses to 'lab' rooms.
        6.  **Credit Allocation:** Allocate sessions based on course credits (e.g., a 3-credit course should have ~3 hours of classes per week).
        7.  **Even Distribution:** Spread courses evenly across the working days.
        8.  **Time Slots & Days:** ONLY use the exact time slots and working days provided in the parameters. DO NOT invent new time slots or days.
        
        For each program, semester, and specialization, create the necessary class sessions.
        Output a conflict-free and realistic timetable.
      `;

      const response = await InvokeLLM({
        prompt,
        data,
        response_json_schema: {
          type: "object",
          properties: {
            timetable_slots: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { 
                    type: "string", 
                    enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
                  },
                  time_slot: { type: "string" },
                  course_code: { type: "string" },
                  course_name: { type: "string" },
                  faculty_id: { type: "string" },
                  faculty_name: { type: "string" },
                  room_number: { type: "string" },
                  program: { type: "string" },
                  semester: { type: "integer" },
                  specialization: { type: "string", description: "The specialization this class is for, if any." },
                  session_type: { 
                    type: "string", 
                    enum: ["theory", "practical", "tutorial"]
                  }
                },
                required: ["day", "time_slot", "course_code", "program", "semester", "session_type"]
              }
            },
            conflicts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  description: { type: "string" },
                  severity: { 
                    type: "string", 
                    enum: ["low", "medium", "high"]
                  }
                }
              }
            },
            statistics: {
              type: "object",
              properties: {
                total_sessions: { type: "integer" },
                programs_covered: { type: "integer" },
                faculty_utilized: { type: "integer" },
                rooms_utilized: { type: "integer" }
              }
            }
          }
        }
      });

      setGeneratedTimetable(response);
      setTimeSlots(response.timetable_slots || []);
      setConflicts(response.conflicts || []);
      setStep(3);
      setViewedTimetableId(null); // Clear viewed ID as this is a new generation
      setSavedTimetable(null); // This is a new, unsaved timetable

    } catch (error) {
      console.error('Error generating timetable:', error);
      setConflicts([{
        type: 'generation_error',
        description: 'Failed to generate timetable. Please check your data and try again.',
        severity: 'high'
      }]);
    }
    
    setLoading(false);
  };

  const regenerateTimetable = async () => {
    setTimeSlots([]);
    setConflicts([]);
    setGeneratedTimetable(null);
    setStep(2);
    await generateTimetableWithAI();
  };

  const saveTimetable = async () => {
    if (!generatedTimetable) return;
    
    setLoading(true);
    try {
      let timetable;
      if (savedTimetable && savedTimetable.id === viewedTimetableId) {
        // Update existing timetable
        timetable = await retryWithDelay(() => Timetable.update(savedTimetable.id, {
          name: parameters.name,
          academic_year: parameters.academic_year,
          semester: parameters.semester,
          status: conflicts.filter(c => c.severity === 'high').length > 0 ? 'draft' : 'published',
          generation_parameters: parameters,
          conflicts: conflicts
        }));
        
        // Delete old slots and create new ones with delays and retries
        const oldSlots = await retryWithDelay(() => TimeSlot.filter({ timetable_id: savedTimetable.id }));
        for (const slot of oldSlots) {
          await retryWithDelay(() => TimeSlot.delete(slot.id));
          await new Promise(resolve => setTimeout(resolve, 100)); // Small delay between deletes
        }

      } else {
        // Create new timetable
        timetable = await retryWithDelay(() => Timetable.create({
          name: parameters.name,
          academic_year: parameters.academic_year,
          semester: parameters.semester,
          status: conflicts.filter(c => c.severity === 'high').length > 0 ? 'draft' : 'published',
          generation_parameters: parameters,
          conflicts: conflicts
        }));
      }

      // Create time slot records with delays to avoid rate limits
      const slotsToSave = timeSlots.map(slot => ({
        timetable_id: timetable.id,
        // Ensure that the slot object itself doesn't contain an 'id' that conflicts with new creation
        ...slot, 
        id: undefined 
      }));

      if (slotsToSave.length > 0) {
        // Create slots in batches to avoid overwhelming the API
        const batchSize = 10;
        for (let i = 0; i < slotsToSave.length; i += batchSize) {
          const batch = slotsToSave.slice(i, i + batchSize);
          await retryWithDelay(() => TimeSlot.bulkCreate(batch));
          if (i + batchSize < slotsToSave.length) {
            await new Promise(resolve => setTimeout(resolve, 500)); // Delay between batches
          }
        }
      }
      
      setSavedTimetable(timetable);
      setViewedTimetableId(timetable.id);
      setStep(4);
    } catch (error) {
      console.error('Error saving timetable:', error);
      setConflicts([{
        type: 'save_error',
        description: 'Failed to save timetable. Please try again in a moment. If the issue persists, check network or server logs.',
        severity: 'high'
      }]);
    }
    setLoading(false);
  };

  const handleSlotEdit = (slot) => {
    // Implementation for editing a slot
    console.log('Edit slot:', slot);
  };

  const handleSlotDelete = async (slot) => {
    setTimeSlots(prev => prev.filter(s => s !== slot));
  };

  // Step 1: Parameters Setup
  if (step === 1) {
    const isViewingSaved = new URLSearchParams(window.location.search).get('timetable_id');
    
    if (loading && isViewingSaved) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
          <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mb-4" />
          <h2 className="text-xl font-semibold text-slate-800">Loading Timetable...</h2>
          <p className="text-slate-500 mt-2">Please wait while we retrieve the saved schedule.</p>
        </div>
      );
    }

    return (
      <div className="p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-6xl mx-auto">
          <Link to={createPageUrl("Dashboard")} className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              AI Timetable Generator
            </h1>
            <p className="text-slate-600 text-lg">
              Create optimized schedules with intelligent conflict resolution
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader className="border-b border-slate-100">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Settings className="w-5 h-5 text-blue-600" />
                    Timetable Parameters
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Timetable Name</Label>
                      <Input
                        id="name"
                        value={parameters.name}
                        onChange={(e) => setParameters({...parameters, name: e.target.value})}
                        placeholder="e.g., Fall 2024 Timetable"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="academic_year">Academic Year</Label>
                      <Input
                        id="academic_year"
                        value={parameters.academic_year}
                        onChange={(e) => setParameters({...parameters, academic_year: e.target.value})}
                        placeholder="e.g., 2024-25"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="semester">Semester</Label>
                      <Select 
                        value={parameters.semester} 
                        onValueChange={(value) => setParameters({...parameters, semester: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="odd">Odd Semester</SelectItem>
                          <SelectItem value="even">Even Semester</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Optimization Priority</Label>
                      <Select 
                        value={parameters.optimization_priority} 
                        onValueChange={(value) => setParameters({...parameters, optimization_priority: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="faculty_availability">Faculty Availability</SelectItem>
                          <SelectItem value="room_utilization">Room Utilization</SelectItem>
                          <SelectItem value="student_gaps">Minimize Student Gaps</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                    <Button 
                      onClick={() => setStep(2)}
                      disabled={!parameters.name || loading}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
                    >
                      Continue to Generation
                      <Zap className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader className="border-b border-slate-100">
                  <CardTitle className="text-lg">Available Data</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-slate-700">Students</span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">{data.students.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-emerald-600" />
                        <span className="text-slate-700">Faculty</span>
                      </div>
                      <Badge className="bg-emerald-100 text-emerald-800">{data.faculty.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-purple-600" />
                        <span className="text-slate-700">Courses</span>
                      </div>
                      <Badge className="bg-purple-100 text-purple-800">{data.courses.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600" />
                        <span className="text-slate-700">Rooms</span>
                      </div>
                      <Badge className="bg-amber-100 text-amber-800">{data.rooms.length}</Badge>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <div className="text-sm text-slate-600">
                      <strong>Programs:</strong>
                      <div className="mt-2">
                        {[...new Set(data.students.map(s => s.program))].slice(0, 3).map((program, index) => (
                          <Badge key={index} variant="outline" className="mr-1 mb-1 text-xs">
                            {program}
                          </Badge>
                        ))}
                        {data.students.length > 0 && (
                          <span className="text-xs text-slate-500">
                            +{[...new Set(data.students.map(s => s.program))].length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Generation
  if (step === 2) {
    return (
      <div className="p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader className="text-center border-b border-slate-100">
              <CardTitle className="text-2xl">Generate AI Timetable</CardTitle>
            </CardHeader>
            <CardContent className="p-8 text-center">
              <div className="mb-8">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Zap className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Ready to Generate</h3>
                <p className="text-slate-600 mb-6">
                  Our AI will analyze {data.students.length} students, {data.faculty.length} faculty members, 
                  {data.courses.length} courses, and {data.rooms.length} rooms to create an optimal timetable.
                </p>
              </div>

              {conflicts.length > 0 && (
                <Alert className="mb-6">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Conflicts detected during generation. Review the results carefully.
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex justify-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  Back to Parameters
                </Button>
                <Button 
                  onClick={generateTimetableWithAI}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Generate Timetable
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Step 3: Review and Edit
  if (step === 3 || step === 4) {
    return (
      <div className="p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto">
          <Link to={createPageUrl("Dashboard")} className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <div className="mb-8 flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                Generated Timetable Review
              </h1>
              <p className="text-slate-600">
                Review, edit, and validate your AI-generated schedule
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={regenerateTimetable} disabled={loading}>
                <Shuffle className="w-4 h-4 mr-2" />
                Regenerate
              </Button>
              <Button 
                onClick={saveTimetable}
                disabled={loading || conflicts.filter(c => c.severity === 'high').length > 0}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Timetable
                  </>
                )}
              </Button>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="generator">Timetable View</TabsTrigger>
              <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
              <TabsTrigger value="export">Export</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="generator">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Select value={viewMode} onValueChange={setViewMode}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin View</SelectItem>
                      <SelectItem value="student">Student View</SelectItem>
                      <SelectItem value="faculty">Faculty View</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {generatedTimetable.statistics && (
                    <div className="flex gap-4">
                      <Badge className="bg-blue-100 text-blue-800">
                        {generatedTimetable.statistics.total_sessions} Sessions
                      </Badge>
                      <Badge className="bg-emerald-100 text-emerald-800">
                        {generatedTimetable.statistics.programs_covered} Programs
                      </Badge>
                      <Badge className="bg-purple-100 text-purple-800">
                        {generatedTimetable.statistics.faculty_utilized} Faculty
                      </Badge>
                    </div>
                  )}
                </div>

                <TimetableGrid
                  timeSlots={timeSlots}
                  onSlotEdit={handleSlotEdit}
                  onSlotDelete={handleSlotDelete}
                  conflicts={conflicts}
                  viewMode={viewMode}
                  parameters={parameters}
                />
              </div>
            </TabsContent>

            <TabsContent value="conflicts">
              <ConflictAnalyzer
                timeSlots={timeSlots}
                students={data.students}
                faculty={data.faculty}
                rooms={data.rooms}
              />
            </TabsContent>

            <TabsContent value="export">
              <ExportOptions
                timeSlots={timeSlots}
                timetable={generatedTimetable}
              />
            </TabsContent>

            <TabsContent value="analytics">
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader>
                  <CardTitle>Timetable Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <div className="text-2xl font-bold text-blue-600">{timeSlots.length}</div>
                      <div className="text-sm text-blue-700">Total Sessions</div>
                    </div>
                    <div className="text-center p-4 bg-emerald-50 rounded-xl">
                      <div className="text-2xl font-bold text-emerald-600">
                        {[...new Set(timeSlots.map(s => s.program))].length}
                      </div>
                      <div className="text-sm text-emerald-700">Programs Covered</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-xl">
                      <div className="text-2xl font-bold text-purple-600">
                        {[...new Set(timeSlots.map(s => s.faculty_id))].filter(f => f).length}
                      </div>
                      <div className="text-sm text-purple-700">Faculty Assigned</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  // Step 4: Success
  if (step === 4) {
    return (
      <div className="p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-2xl mx-auto text-center">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-12">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Timetable Created Successfully!
              </h2>
              <p className="text-slate-600 mb-8">
                Your AI-generated timetable has been saved and is ready for use. 
                {savedTimetable?.status === 'published' ? ' It has been published.' : ' Review conflicts before publishing.'}
              </p>
              
              <div className="flex justify-center gap-4">
                <Button onClick={() => {
                  setStep(1);
                  setGeneratedTimetable(null);
                  setTimeSlots([]);
                  setConflicts([]);
                  setSavedTimetable(null);
                  setViewedTimetableId(null);
                }}>
                  Create Another Timetable
                </Button>
                <Button 
                  onClick={() => setStep(3)}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Timetable
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}
