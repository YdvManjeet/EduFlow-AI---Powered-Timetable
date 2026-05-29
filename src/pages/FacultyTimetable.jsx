import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';

export default function FacultyTimetable() {
  return (
    <div className="p-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            My Timetable
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>Your teaching schedule will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}