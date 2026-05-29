import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { X, Plus, AlertTriangle, CheckCircle, Info } from "lucide-react";

const MAX_CREDITS = 25;
const CSE_SPECIALIZATIONS = [
  "Artificial Intelligence (AI)", "Machine Learning (ML)", "Data Science", "Cybersecurity",
  "Cloud Computing", "Internet of Things (IoT)", "Software Engineering", "Blockchain",
  "Web Development", "Mobile Application Development"
];
const MANAGEMENT_SPECIALIZATIONS = [
  "Finance", "Marketing", "Human Resources", "Operations", "International Business",
  "Entrepreneurship", "Business Analytics"
];
const ENGINEERING_SPECIALIZATIONS = [
  "Robotics", "VLSI Design", "Structural Engineering", "Thermal Engineering",
  "Power Systems", "Control Systems", "Embedded Systems", "Aerospace"
];
const ACADEMIC_SPECIALIZATIONS = [
  'Mathematics', 'Physics', 'Chemistry', 'English', 'Social Studies', 
  'Educational Technology', 'Psychology', 'Commerce', 'Economics'
];

export default function StudentForm({ student, onSubmit, onCancel, courses = [] }) {
  const [formData, setFormData] = useState({
    student_id: student?.student_id || '',
    name: student?.name || '',
    email: student?.email || '',
    program: student?.program || '',
    semester: student?.semester || 1,
    specialization: student?.specialization || '',
    enrolled_credits: student?.enrolled_credits || 0,
    elective_choices: student?.elective_choices || []
  });

  const [newElective, setNewElective] = useState('');
  const [creditMessage, setCreditMessage] = useState('');
  const [coreCredits, setCoreCredits] = useState(0);
  const [electiveCredits, setElectiveCredits] = useState(0);
  
  const programs = [...new Set(courses.flatMap(c => c.program_mapping || []))].concat([
      "B.Tech Computer Science", "B.Tech Information Technology", "B.Tech Electronics", 
      "B.Tech Mechanical", "B.Tech Civil", "B.Tech Electrical", "M.Tech Computer Science",
      "M.Tech Data Science", "B.B.A", "M.B.A", "B.A. English", "B.Sc. Mathematics",
      "B.Ed.", "M.Ed.", "FYUP", "ITEP" 
  ]);
  const electiveCourses = courses.filter(c => c.course_type === 'elective');

  useEffect(() => {
    if (!courses.length) return;

    const calculatedCoreCredits = courses
      .filter(c => 
        c.course_type === 'core' &&
        c.program_mapping?.includes(formData.program) &&
        c.semester === formData.semester
      )
      .reduce((sum, course) => sum + (course.credits || 0), 0);
      
    const calculatedElectiveCredits = formData.elective_choices
      .map(electiveCode => courses.find(c => c.course_code === electiveCode))
      .reduce((sum, course) => sum + (course?.credits || 0), 0);

    const totalCredits = calculatedCoreCredits + calculatedElectiveCredits;
    
    setCoreCredits(calculatedCoreCredits);
    setElectiveCredits(calculatedElectiveCredits);
    setFormData(prev => ({ ...prev, enrolled_credits: totalCredits }));

    // Clear message after a delay
    if (creditMessage) {
      const timer = setTimeout(() => setCreditMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [formData.program, formData.semester, formData.elective_choices, courses, creditMessage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addElective = () => {
    if (newElective && !formData.elective_choices.includes(newElective)) {
      const electiveCourse = courses.find(c => c.course_code === newElective);
      const electiveCredits = electiveCourse?.credits || 0;
      
      setFormData(prev => ({
        ...prev,
        elective_choices: [...prev.elective_choices, newElective]
      }));
      
      setCreditMessage(`Elective added! +${electiveCredits} credits`);
      setNewElective('');
    }
  };

  const removeElective = (electiveCode) => {
    const electiveCourse = courses.find(c => c.course_code === electiveCode);
    const electiveCredits = electiveCourse?.credits || 0;
    
    setFormData(prev => ({
      ...prev,
      elective_choices: prev.elective_choices.filter(code => code !== electiveCode)
    }));
    
    setCreditMessage(`Elective removed! -${electiveCredits} credits`);
  };

  const getMinimumCredits = () => {
    return coreCredits; // Minimum is core credits only
  };

  const getCreditStatus = () => {
    if (formData.enrolled_credits > MAX_CREDITS) return 'overload';
    if (formData.enrolled_credits < getMinimumCredits()) return 'underload';
    return 'normal';
  };

  const getCreditStatusColor = () => {
    switch (getCreditStatus()) {
      case 'overload': return 'text-red-700 bg-red-50 border-red-200';
      case 'underload': return 'text-amber-700 bg-amber-50 border-amber-200';
      default: return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    }
  };

  const getSpecializationsForProgram = (prog) => {
    if (!prog) return [];
    if (prog.includes('Computer') || prog.includes('IT') || prog.includes('Information Technology')) return CSE_SPECIALIZATIONS;
    if (prog.includes('B.B.A') || prog.includes('M.B.A') || prog.includes('Commerce')) return MANAGEMENT_SPECIALIZATIONS;
    if (prog.includes('B.Tech') || prog.includes('M.Tech')) return [...CSE_SPECIALIZATIONS, ...ENGINEERING_SPECIALIZATIONS];
    return ACADEMIC_SPECIALIZATIONS;
  };

  const availableSpecializations = getSpecializationsForProgram(formData.program);

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="text-xl">
          {student ? 'Edit Student' : 'Add New Student'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="student_id">Student ID</Label>
              <Input
                id="student_id"
                value={formData.student_id}
                onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                placeholder="e.g., 2024CS001"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Student's full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="student@university.edu"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="program">Program</Label>
              <Select 
                value={formData.program}
                onValueChange={(value) => {
                  const newProgram = value;
                  let updatedSpecialization = formData.specialization;

                  // Determine the specialization set for the *new* program
                  const newSpecializationOptions = getSpecializationsForProgram(newProgram);

                  // If the currently selected specialization is not valid for the new program, clear it.
                  if (formData.specialization && !newSpecializationOptions.includes(formData.specialization)) {
                    updatedSpecialization = '';
                  }

                  setFormData(prev => ({
                    ...prev,
                    program: newProgram,
                    specialization: updatedSpecialization,
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select program" />
                </SelectTrigger>
                <SelectContent>
                  {[...new Set(programs)].map((program) => (
                    <SelectItem key={program} value={program}>
                      {program}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="semester">Current Semester</Label>
              <Select 
                value={formData.semester.toString()}
                onValueChange={(value) => setFormData({...formData, semester: parseInt(value)})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1,2,3,4,5,6,7,8].map((sem) => (
                    <SelectItem key={sem} value={sem.toString()}>
                      Semester {sem}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialization">Specialization</Label>
              <Select 
                value={formData.specialization}
                onValueChange={(value) => setFormData({...formData, specialization: value})}
                disabled={!formData.program}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  {availableSpecializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Credit Summary</Label>
              <div className={`p-4 rounded-lg border-2 ${getCreditStatusColor()}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-lg">
                    Total: {formData.enrolled_credits} credits
                  </span>
                  <Badge variant={formData.enrolled_credits > MAX_CREDITS ? 'destructive' : 'secondary'}>
                    Max: {MAX_CREDITS}
                  </Badge>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Core Credits:</span>
                    <span className="font-medium">{coreCredits}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Elective Credits:</span>
                    <span className="font-medium">{electiveCredits}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1 mt-2">
                    <span>Minimum Required:</span>
                    <span className="font-medium">{getMinimumCredits()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Credit Status Message */}
          {creditMessage && (
            <Alert className="border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                {creditMessage} • New total credits: {formData.enrolled_credits}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <Label>Elective Courses Management</Label>
            
            {/* Add New Elective */}
            <div className="flex gap-2">
              <Select value={newElective} onValueChange={setNewElective}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Add elective course" />
                </SelectTrigger>
                <SelectContent>
                  {electiveCourses.filter(course => 
                    !formData.elective_choices.includes(course.course_code)
                  ).map((course) => (
                    <SelectItem key={course.course_code} value={course.course_code}>
                      {course.course_name} ({course.credits} credits)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                type="button" 
                onClick={addElective} 
                disabled={!newElective}
                variant="outline"
                className="bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Current Electives */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-600">
                Currently Enrolled Electives ({formData.elective_choices.length}):
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.elective_choices.length === 0 ? (
                  <div className="text-sm text-slate-500 italic p-2 bg-slate-50 rounded-lg">
                    No electives selected
                  </div>
                ) : (
                  formData.elective_choices.map((electiveCode) => {
                    const elective = courses.find(c => c.course_code === electiveCode);
                    return (
                      <Badge 
                        key={electiveCode} 
                        variant="secondary" 
                        className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-blue-200"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{elective?.course_name || electiveCode}</span>
                          <span className="text-xs text-slate-600">{elective?.credits || 0} credits</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeElective(electiveCode)}
                          className="ml-2 hover:bg-red-100 rounded-full p-1 transition-colors"
                          title="Remove elective"
                        >
                          <X className="w-3 h-3 text-red-600" />
                        </button>
                      </Badge>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Validation Alerts */}
          {formData.enrolled_credits > MAX_CREDITS && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Warning: Total credits ({formData.enrolled_credits}) exceed the maximum allowed ({MAX_CREDITS}). 
                Please remove some electives to continue.
              </AlertDescription>
            </Alert>
          )}

          {formData.enrolled_credits < getMinimumCredits() && formData.program && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                Note: Current credits ({formData.enrolled_credits}) are below the minimum core requirement ({getMinimumCredits()}). 
                This may indicate missing core courses.
              </AlertDescription>
            </Alert>
          )}

          {getCreditStatus() === 'normal' && formData.enrolled_credits > 0 && (
            <Alert className="border-emerald-200 bg-emerald-50">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-800">
                Credit load is within normal limits. Student is enrolled in {formData.enrolled_credits} credits.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={formData.enrolled_credits > MAX_CREDITS}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              {student ? 'Update Student' : 'Add Student'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}