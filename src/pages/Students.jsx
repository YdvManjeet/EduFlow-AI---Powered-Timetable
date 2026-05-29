
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Upload, GraduationCap, ArrowLeft } from "lucide-react"; 
import { Student } from "@/entities/Student";
import { Course } from "@/entities/Course";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import StudentForm from "../components/students/StudentForm";
import BulkUpload from "../components/shared/BulkUpload";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  // Removed: const [isAssigning, setIsAssigning] = useState(false);
  // Removed: const [isAssigningNonCse, setIsAssigningNonCse] = useState(false);

  useEffect(() => {
    loadStudents();
    loadCourses();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredStudents(students);
      return;
    }
    
    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.program.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.specialization && student.specialization.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredStudents(filtered);
  }, [students, searchTerm]);

  const loadStudents = async () => {
    try {
      const data = await Student.list('-created_date');
      setStudents(data);
    } catch (error) {
      console.error('Error loading students:', error);
    }
    setLoading(false);
  };
  
  const loadCourses = async () => {
    try {
      const courseData = await Course.list();
      setCourses(courseData);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  // Removed: assignCseSpecializations function
  // Removed: assignNonCseSpecializations function

  const handleSubmit = async (studentData) => {
    try {
      if (editingStudent) {
        await Student.update(editingStudent.id, studentData);
      } else {
        await Student.create(studentData);
      }
      setShowForm(false);
      setEditingStudent(null);
      loadStudents();
    } catch (error) {
      console.error('Error saving student:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await Student.delete(id);
        loadStudents();
      } catch (error) {
        console.error('Error deleting student:', error);
      }
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const getProgramColor = (program) => {
    const colors = {
      'B.Tech': 'bg-blue-100 text-blue-800',
      'M.Tech': 'bg-purple-100 text-purple-800',
      'B.Sc': 'bg-emerald-100 text-emerald-800',
      'M.Sc': 'bg-amber-100 text-amber-800',
      'B.Ed.': 'bg-pink-100 text-pink-800',
      'M.Ed.': 'bg-rose-100 text-rose-800',
      'FYUP': 'bg-cyan-100 text-cyan-800',
      'ITEP': 'bg-violet-100 text-violet-800',
      'B.B.A': 'bg-indigo-100 text-indigo-800',
      'M.B.A': 'bg-fuchsia-100 text-fuchsia-800',
      'B.A': 'bg-orange-100 text-orange-800'
    };
    
    // Check for "B.Tech Computer Science" specifically
    if (program.includes('Computer Science')) {
      return 'bg-blue-100 text-blue-800';
    }

    const programType = Object.keys(colors).find(key => program.startsWith(key)) || 'bg-gray-100 text-gray-800';
    return colors[programType] || 'bg-gray-100 text-gray-800';
  };
  
  const getSpecializationColor = (specialization) => {
    const colors = {
      // CSE
      'Artificial Intelligence (AI)': 'bg-sky-100 text-sky-800',
      'Machine Learning (ML)': 'bg-rose-100 text-rose-800',
      'Data Science': 'bg-teal-100 text-teal-800',
      'Cybersecurity': 'bg-orange-100 text-orange-800',
      'Cloud Computing': 'bg-indigo-100 text-indigo-800',
      'Internet of Things (IoT)': 'bg-fuchsia-100 text-fuchsia-800',
      'Software Engineering': 'bg-lime-100 text-lime-800',
      'Blockchain': 'bg-yellow-100 text-yellow-800',
      'Web Development': 'bg-cyan-100 text-cyan-800',
      'Mobile Application Development': 'bg-violet-100 text-violet-800',
      // Academic
      'Mathematics': 'bg-blue-100 text-blue-800',
      'Physics': 'bg-purple-100 text-purple-800',
      'Chemistry': 'bg-pink-100 text-pink-800',
      'English': 'bg-red-100 text-red-800',
      'Social Studies': 'bg-green-100 text-green-800',
      'Educational Technology': 'bg-amber-100 text-amber-800',
      'Psychology': 'bg-stone-100 text-stone-800',
      'Commerce': 'bg-zinc-100 text-zinc-800',
      'Economics': 'bg-gray-100 text-gray-800',
    };
    return colors[specialization] || 'bg-slate-100 text-slate-800';
  };

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        <Link to={createPageUrl("Dashboard")} className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              Student Management
            </h1>
            <p className="text-slate-600 text-lg">
              Manage student enrollment and academic information
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {/* Removed: Academic Specializations Button */}
            {/* Removed: CSE Specializations Button */}
            <Button
              variant="outline"
              onClick={() => setShowBulkUpload(true)}
              className="border-2 border-blue-200 hover:bg-blue-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Bulk Upload
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Student
            </Button>
          </div>
        </div>

        {showForm && (
          <div className="mb-8">
            <StudentForm
              student={editingStudent}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingStudent(null);
              }}
              courses={courses}
            />
          </div>
        )}

        {showBulkUpload && (
          <div className="mb-8">
            <BulkUpload
              entityType="Student"
              onComplete={() => {
                setShowBulkUpload(false);
                loadStudents();
              }}
              onCancel={() => setShowBulkUpload(false)}
            />
          </div>
        )}

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="border-b border-slate-100">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-xl">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                Students ({students.length})
              </CardTitle>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Student ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Specialization</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Electives</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => (
                      <TableRow key={student.id} className="hover:bg-slate-50/50">
                        <TableCell className="font-medium">{student.student_id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{student.name}</div>
                            <div className="text-sm text-slate-500">{student.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getProgramColor(student.program)}>
                            {student.program}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {student.specialization && (
                            <Badge className={getSpecializationColor(student.specialization)}>
                              {student.specialization}
                            </Badge>
                          )}
                          {!student.specialization && (
                            <span className="text-sm text-slate-500 italic">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            Semester {student.semester}
                          </Badge>
                        </TableCell>
                        <TableCell>{student.enrolled_credits || 0}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {(student.elective_choices || []).slice(0, 2).map((elective, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {elective}
                              </Badge>
                            ))}
                            {(student.elective_choices || []).length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{(student.elective_choices || []).length - 2}
                              </Badge>
                            )}
                            {!(student.elective_choices || []).length && (
                                <span className="text-sm text-slate-500 italic">None</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(student)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              onClick={() => handleDelete(student.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading students...
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <GraduationCap className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <h3 className="font-medium text-slate-900 mb-2">No students found</h3>
                        <p className="text-slate-600 mb-4">
                          {searchTerm ? 'Try adjusting your search criteria' : 'Add your first student to get started'}
                        </p>
                        {!searchTerm && (
                          <Button onClick={() => setShowForm(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Student
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
