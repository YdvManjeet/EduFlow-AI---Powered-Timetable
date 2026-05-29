
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Upload, BookOpen, ArrowLeft } from "lucide-react";
import { Course } from "@/entities/Course";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import CourseForm from "../components/courses/CourseForm";
import BulkUpload from "../components/shared/BulkUpload";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredCourses(courses);
      return;
    }
    
    const filtered = courses.filter(course =>
      course.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.course_code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCourses(filtered);
  }, [courses, searchTerm]);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await Course.list('-created_date');
      setCourses(data);
      // setFilteredCourses(data); // This line is not strictly needed here as the useEffect above will handle filtering based on `courses` state.
    } catch (error) {
      console.error('Error loading courses:', error);
    }
    setLoading(false);
  };

  // The filterCourses function is now integrated directly into the useEffect hook above
  // const filterCourses = () => {
  //   if (!searchTerm) {
  //     setFilteredCourses(courses);
  //     return;
  //   }
    
  //   const filtered = courses.filter(course =>
  //     course.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     course.course_code.toLowerCase().includes(searchTerm.toLowerCase())
  //   );
  //   setFilteredCourses(filtered);
  // };

  const handleSubmit = async (courseData) => {
    try {
      if (editingCourse) {
        await Course.update(editingCourse.id, courseData);
      } else {
        await Course.create(courseData);
      }
      setShowForm(false);
      setEditingCourse(null);
      loadCourses();
    } catch (error) {
      console.error('Error saving course:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await Course.delete(id);
        loadCourses();
      } catch (error) {
        console.error('Error deleting course:', error);
      }
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setShowForm(true);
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
              Course Management
            </h1>
            <p className="text-slate-600 text-lg">
              Define academic courses, credits, and program mappings
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowBulkUpload(true)}
              className="border-2 border-purple-200 hover:bg-purple-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Bulk Upload
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Course
            </Button>
          </div>
        </div>

        {showForm && (
          <div className="mb-8">
            <CourseForm
              course={editingCourse}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingCourse(null);
              }}
            />
          </div>
        )}

        {showBulkUpload && (
          <div className="mb-8">
            <BulkUpload
              entityType="Course"
              onComplete={() => {
                setShowBulkUpload(false);
                loadCourses();
              }}
              onCancel={() => setShowBulkUpload(false)}
            />
          </div>
        )}

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="border-b border-slate-100">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-xl">
                <BookOpen className="w-5 h-5 text-purple-600" />
                Courses ({courses.length})
              </CardTitle>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search courses..."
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
                    <TableHead>Course Code</TableHead>
                    <TableHead>Course Name</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((c) => (
                      <TableRow key={c.id} className="hover:bg-slate-50/50">
                        <TableCell className="font-medium">{c.course_code}</TableCell>
                        <TableCell>{c.course_name}</TableCell>
                        <TableCell>{c.credits}</TableCell>
                        <TableCell>{c.semester}</TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              c.course_type === 'core' ? 'bg-blue-100 text-blue-800' :
                              c.course_type === 'elective' ? 'bg-purple-100 text-purple-800' :
                              'bg-amber-100 text-amber-800'
                            }
                          >
                            {c.course_type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(c)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              onClick={() => handleDelete(c.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : loading ? (
                     <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">Loading courses...</TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <h3 className="font-medium text-slate-900 mb-2">No courses found</h3>
                        <p className="text-slate-600">Add your first course to get started.</p>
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
