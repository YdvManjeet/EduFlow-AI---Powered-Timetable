import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

const PROGRAMS = [
  "B.Tech Computer Science",
  "B.Tech Information Technology",
  "B.Tech Electronics",
  "B.Tech Mechanical",
  "B.Tech Civil",
  "B.Tech Electrical",
  "M.Tech Computer Science",
  "M.Tech Data Science",
  "B.B.A",
  "M.B.A",
  "B.A. English",
  "B.Sc. Mathematics",
];

export default function CourseForm({ course, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    course_code: course?.course_code || '',
    course_name: course?.course_name || '',
    credits: course?.credits || 3,
    theory_hours: course?.theory_hours || 2,
    practical_hours: course?.practical_hours || 0,
    program_mapping: course?.program_mapping || [],
    semester: course?.semester || 1,
    course_type: course?.course_type || 'core'
  });

  const [newProgram, setNewProgram] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addProgram = () => {
    if (newProgram && !formData.program_mapping.includes(newProgram)) {
      setFormData({
        ...formData,
        program_mapping: [...formData.program_mapping, newProgram]
      });
      setNewProgram('');
    }
  };

  const removeProgram = (program) => {
    setFormData({
      ...formData,
      program_mapping: formData.program_mapping.filter(p => p !== program)
    });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="text-xl">
          {course ? 'Edit Course' : 'Add New Course'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="course_code">Course Code</Label>
              <Input
                id="course_code"
                value={formData.course_code}
                onChange={(e) => setFormData({...formData, course_code: e.target.value})}
                placeholder="e.g., CS101"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="course_name">Course Name</Label>
              <Input
                id="course_name"
                value={formData.course_name}
                onChange={(e) => setFormData({...formData, course_name: e.target.value})}
                placeholder="e.g., Introduction to Programming"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="credits">Credits</Label>
              <Input
                id="credits"
                type="number"
                min="0"
                value={formData.credits}
                onChange={(e) => setFormData({...formData, credits: parseFloat(e.target.value)})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="theory_hours">Weekly Theory Hours</Label>
              <Input
                id="theory_hours"
                type="number"
                min="0"
                value={formData.theory_hours}
                onChange={(e) => setFormData({...formData, theory_hours: parseFloat(e.target.value)})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="practical_hours">Weekly Practical Hours</Label>
              <Input
                id="practical_hours"
                type="number"
                min="0"
                value={formData.practical_hours}
                onChange={(e) => setFormData({...formData, practical_hours: parseFloat(e.target.value)})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select 
                value={formData.semester.toString()}
                onValueChange={(value) => setFormData({...formData, semester: parseInt(value)})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[1,2,3,4,5,6,7,8].map((s) => <SelectItem key={s} value={s.toString()}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="course_type">Course Type</Label>
              <Select
                value={formData.course_type}
                onValueChange={(value) => setFormData({...formData, course_type: value})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="core">Core</SelectItem>
                  <SelectItem value="elective">Elective</SelectItem>
                  <SelectItem value="practical">Practical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 md:col-span-2">
              <Label>Program Mapping</Label>
              <div className="flex gap-2">
                <Select value={newProgram} onValueChange={setNewProgram}>
                  <SelectTrigger><SelectValue placeholder="Add program mapping" /></SelectTrigger>
                  <SelectContent>
                    {PROGRAMS.filter(p => !formData.program_mapping.includes(p)).map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="button" onClick={addProgram} disabled={!newProgram} variant="outline"><Plus className="w-4 h-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.program_mapping.map((p) => (
                  <Badge key={p} variant="secondary" className="flex items-center gap-1">
                    {p}
                    <button type="button" onClick={() => removeProgram(p)} className="ml-1 hover:bg-slate-200 rounded-full p-1"><X className="w-3 h-3" /></button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
            >
              {course ? 'Update Course' : 'Add Course'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}