import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';

export default function FacultyProfile() {
  return (
    <div className="p-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-600" />
            My Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>Your faculty profile details will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}