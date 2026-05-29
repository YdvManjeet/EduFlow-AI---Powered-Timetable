
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Upload, Users, ArrowLeft } from "lucide-react";
import { Faculty } from "@/entities/Faculty";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import FacultyForm from "../components/faculty/FacultyForm";
import BulkUpload from "../components/shared/BulkUpload";

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [filteredFaculty, setFilteredFaculty] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFaculty();
  }, []);

  useEffect(() => {
    // This effect now directly handles filtering based on faculty and searchTerm
    if (!searchTerm) {
      setFilteredFaculty(faculty);
      return;
    }
    
    const filtered = faculty.filter(f =>
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.faculty_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.department.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredFaculty(filtered);
  }, [faculty, searchTerm]); // Dependencies are correctly listed here

  const loadFaculty = async () => {
    setLoading(true);
    try {
      const data = await Faculty.list('-created_date');
      setFaculty(data);
      // setFilteredFaculty(data); // No longer needed here as the useEffect handles initial filtering
    } catch (error) {
      console.error('Error loading faculty:', error);
    }
    setLoading(false);
  };

  // The original filterFaculty function is removed as its logic is now inline within useEffect

  const handleSubmit = async (facultyData) => {
    try {
      if (editingFaculty) {
        await Faculty.update(editingFaculty.id, facultyData);
      } else {
        await Faculty.create(facultyData);
      }
      setShowForm(false);
      setEditingFaculty(null);
      loadFaculty();
    } catch (error) {
      console.error('Error saving faculty:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this faculty member?')) {
      try {
        await Faculty.delete(id);
        loadFaculty();
      } catch (error) {
        console.error('Error deleting faculty:', error);
      }
    }
  };

  const handleEdit = (facultyMember) => {
    setEditingFaculty(facultyMember);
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
              Faculty Management
            </h1>
            <p className="text-slate-600 text-lg">
              Manage faculty members, their expertise, and availability
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowBulkUpload(true)}
              className="border-2 border-emerald-200 hover:bg-emerald-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Bulk Upload
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Faculty
            </Button>
          </div>
        </div>

        {showForm && (
          <div className="mb-8">
            <FacultyForm
              faculty={editingFaculty}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingFaculty(null);
              }}
            />
          </div>
        )}

        {showBulkUpload && (
          <div className="mb-8">
            <BulkUpload
              entityType="Faculty"
              onComplete={() => {
                setShowBulkUpload(false);
                loadFaculty();
              }}
              onCancel={() => setShowBulkUpload(false)}
            />
          </div>
        )}

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="border-b border-slate-100">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="w-5 h-5 text-emerald-600" />
                Faculty ({faculty.length})
              </CardTitle>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search faculty..."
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
                    <TableHead>Faculty ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Teachable Subjects</TableHead>
                    <TableHead>Max Workload</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFaculty.length > 0 ? (
                    filteredFaculty.map((f) => (
                      <TableRow key={f.id} className="hover:bg-slate-50/50">
                        <TableCell className="font-medium">{f.faculty_id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{f.name}</div>
                            <div className="text-sm text-slate-500">{f.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-emerald-200 text-emerald-800">
                            {f.department}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {(f.subjects_can_teach || []).slice(0, 3).map((subject, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {subject}
                              </Badge>
                            ))}
                            {(f.subjects_can_teach || []).length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{(f.subjects_can_teach || []).length - 3}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{f.max_workload_hours} hrs/week</TableCell> {/* FIX: Removed extra '}' */}
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(f)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              onClick={() => handleDelete(f.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : loading ? (
                     <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">Loading faculty...</TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <Users className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <h3 className="font-medium text-slate-900 mb-2">No faculty found</h3>
                        <p className="text-slate-600">Add your first faculty member to get started.</p>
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
