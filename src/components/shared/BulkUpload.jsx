import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, Download, AlertCircle, CheckCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

const ENTITY_CLASSES = {
  Student: base44.entities.Student,
  Faculty: base44.entities.Faculty,
  Course: base44.entities.Course,
  Room: base44.entities.Room
};

const CSV_TEMPLATES = {
  Student: "student_id,name,email,program,semester,enrolled_credits,elective_choices\n2024CS001,John Doe,john@university.edu,B.Tech Computer Science,3,18,Machine Learning;Web Development",
  Faculty: "faculty_id,name,department,email,subjects_can_teach,max_workload_hours\nF001,Dr. Smith,Computer Science,smith@university.edu,Data Structures;Algorithms,20",
  Course: "course_code,course_name,credits,theory_hours,practical_hours,program_mapping,semester,course_type\nCS101,Programming Fundamentals,4,3,2,B.Tech Computer Science,1,core",
  Room: "room_number,room_type,capacity,building\nA101,classroom,60,Academic Block A"
};

export default function BulkUpload({ entityType, onComplete, onCancel }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const downloadTemplate = () => {
    const csvContent = CSV_TEMPLATES[entityType];
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${entityType.toLowerCase()}_template.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv'))) {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Please select a CSV file');
    }
  };

  const processFile = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      // Upload file first
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      setProcessing(true);
      setUploading(false);

      // Get schema for the entity
      const entitySchema = await ENTITY_CLASSES[entityType].schema();

      // Extract data using AI
      const extractResult = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            records: {
              type: "array",
              items: entitySchema
            }
          }
        }
      });

      if (extractResult.status === 'success' && extractResult.output?.records) {
        const records = extractResult.output.records;
        
        // Bulk create records
        const EntityClass = ENTITY_CLASSES[entityType];
        const created = await EntityClass.bulkCreate(records);
        
        setResults({
          success: true,
          count: created.length,
          records: created
        });
      } else {
        setError(extractResult.details || 'Failed to process the CSV file');
      }

    } catch (err) {
      setError('Error processing file: ' + err.message);
    }

    setProcessing(false);
  };

  const handleComplete = () => {
    onComplete();
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-blue-600" />
          Bulk Upload {entityType}s
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        {!results ? (
          <div className="space-y-6">
            <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-lg">
              <Upload className="w-12 h-12 mx-auto text-slate-400 mb-4" />
              <h3 className="font-semibold text-slate-900 mb-2">
                Upload CSV File
              </h3>
              <p className="text-slate-600 mb-4">
                Select a CSV file with {entityType.toLowerCase()} data
              </p>
              
              <input
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload">
                <Button variant="outline" className="cursor-pointer">
                  Choose CSV File
                </Button>
              </label>
              
              {file && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-900">
                    Selected: {file.name}
                  </p>
                  <p className="text-xs text-blue-700">
                    Size: {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={downloadTemplate}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Template
              </Button>
              
              <div className="flex gap-3">
                <Button variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
                <Button
                  onClick={processFile}
                  disabled={!file || uploading || processing}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                >
                  {uploading ? 'Uploading...' : processing ? 'Processing...' : 'Upload & Process'}
                </Button>
              </div>
            </div>

            {error && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Upload Successful!
              </h3>
              <p className="text-slate-600">
                Successfully imported {results.count} {entityType.toLowerCase()}s
              </p>
            </div>

            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => {
                setFile(null);
                setResults(null);
                setError(null);
              }}>
                Upload Another File
              </Button>
              <Button 
                onClick={handleComplete}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white"
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}