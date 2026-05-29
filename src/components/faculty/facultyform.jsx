import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

const DEPARTMENTS = [
  "Computer Science",
  "Electronics",
  "Mechanical",
  "Civil",
  "Physics",
  "Chemistry",
  "Mathematics"
];

export default function FacultyForm({ faculty, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    faculty_id: faculty?.faculty_id || '',
    name: faculty?.name || '',
    department: faculty?.department || '',
    email: faculty?.email || '',
    subjects_can_teach: faculty?.subjects_can_teach || [],
    max_workload_hours: faculty?.max_workload_hours || 18,
  });

  const [newSubject, setNewSubject] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addSubject = () => {
    if (newSubject && !formData.subjects_can_teach.includes(newSubject)) {
      setFormData({
        ...formData,
        subjects_can_teach: [...formData.subjects_can_teach, newSubject]
      });
      setNewSubject('');
    }
  };

  const removeSubject = (subject) => {
    setFormData({
      ...formData,
      subjects_can_teach: formData.subjects_can_teach.filter(s => s !== subject)
    });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="text-xl">
          {faculty ? 'Edit Faculty' : 'Add New Faculty'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="faculty_id">Faculty ID</Label>
              <Input
                id="faculty_id"
                value={formData.faculty_id}
                onChange={(e) => setFormData({...formData, faculty_id: e.target.value})}
                placeholder="e.g., F001"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Faculty member's full name"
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
                placeholder="faculty@university.edu"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                placeholder="e.g., Computer Science"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="max_workload_hours">Max Weekly Workload</Label>
              <Input
                id="max_workload_hours"
                type="number"
                min="0"
                value={formData.max_workload_hours}
                onChange={(e) => setFormData({...formData, max_workload_hours: parseFloat(e.target.value)})}
                placeholder="Hours per week"
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label>Teachable Subjects</Label>
            <div className="flex gap-2">
              <Input
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Add a subject and press Enter"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubject(); }}}
              />
              <Button 
                type="button" 
                onClick={addSubject} 
                disabled={!newSubject}
                variant="outline"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {formData.subjects_can_teach.map((subject) => (
                <Badge key={subject} variant="secondary" className="flex items-center gap-1">
                  {subject}
                  <button
                    type="button"
                    onClick={() => removeSubject(subject)}
                    className="ml-1 hover:bg-slate-200 rounded-full p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white"
            >
              {faculty ? 'Update Faculty' : 'Add Faculty'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}