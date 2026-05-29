
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, File } from "lucide-react";

export default function ExportOptions({ timeSlots, timetable }) {
  const [exportFormat, setExportFormat] = useState("pdf");
  const [exportScope, setExportScope] = useState("all");
  const [exporting, setExporting] = useState(false);

  const generateCSV = (data, filename) => {
    const headers = ["Day", "Time", "Course Code", "Course Name", "Faculty", "Room", "Program", "Semester", "Specialization", "Session Type"];
    const rows = data.map(slot => [
      slot.day,
      slot.time_slot,
      slot.course_code,
      slot.course_name || '',
      slot.faculty_name || slot.faculty_id,
      slot.room_number,
      slot.program,
      slot.semester,
      slot.specialization || 'N/A',
      slot.session_type
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateJSON = (data, filename) => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    setExporting(true);
    
    try {
      let dataToExport = timeSlots;
      let filename = `timetable_${timetable?.name || 'export'}_${new Date().toISOString().split('T')[0]}`;

      // Filter data based on scope
      if (exportScope !== "all") {
        const [type, value1, value2] = exportScope.split('|');
        
        if (type === 'program') {
            dataToExport = timeSlots.filter(slot => slot.program === value1);
            filename += `_${value1}`;
        } else if (type === 'spec') {
            dataToExport = timeSlots.filter(slot => slot.program === value1 && (slot.specialization || 'Not Applicable') === value2);
            filename += `_${value1}_${value2}`;
        }
      }

      switch (exportFormat) {
        case "csv":
          generateCSV(dataToExport, `${filename}.csv`);
          break;
        case "json":
          generateJSON(dataToExport, `${filename}.json`);
          break;
        case "pdf":
          // For PDF generation, we'll use a simple approach
          // In a real implementation, you might use libraries like jsPDF or puppeteer
          alert("PDF export would be implemented using a PDF generation library like jsPDF");
          break;
        case "excel":
          // For Excel, you might use libraries like SheetJS
          alert("Excel export would be implemented using a library like SheetJS");
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
    
    setExporting(false);
  };

  const getExportIcon = () => {
    switch (exportFormat) {
      case "pdf": return <FileText className="w-4 h-4" />;
      case "excel": return <File className="w-4 h-4" />;
      case "csv": return <File className="w-4 h-4" />;
      case "json": return <File className="w-4 h-4" />;
      default: return <Download className="w-4 h-4" />;
    }
  };

  const programs = [...new Set(timeSlots.map(slot => slot.program))];
  const specializationsByProgram = timeSlots.reduce((acc, slot) => {
    if (!acc[slot.program]) {
      acc[slot.program] = new Set();
    }
    acc[slot.program].add(slot.specialization || 'Not Applicable');
    return acc;
  }, {});

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2">
          <Download className="w-5 h-5 text-blue-600" />
          Export Timetable
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Export Format</label>
            <Select value={exportFormat} onValueChange={setExportFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF Document</SelectItem>
                <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                <SelectItem value="csv">CSV File</SelectItem>
                <SelectItem value="json">JSON Data</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Export Scope</label>
            <Select value={exportScope} onValueChange={setExportScope}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Complete Timetable</SelectItem>
                {programs.map(program => (
                  <React.Fragment key={program}>
                    <SelectItem value={`program|${program}`}>
                      {program} (All Specializations)
                    </SelectItem>
                    {[...specializationsByProgram[program]].map(spec => (
                      <SelectItem key={`${program}-${spec}`} value={`spec|${program}|${spec}`}>
                        &nbsp;&nbsp;&nbsp;{program} - {spec}
                      </SelectItem>
                    ))}
                  </React.Fragment>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-600">
              {timeSlots.length} total sessions • {programs.length} programs
            </div>
            <Button 
              onClick={handleExport}
              disabled={exporting}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              {exporting ? (
                "Exporting..."
              ) : (
                <>
                  {getExportIcon()}
                  <span className="ml-2">Export {exportFormat.toUpperCase()}</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-sm text-blue-800">
            <strong>Export Options:</strong>
            <ul className="mt-2 space-y-1">
              <li>• <strong>PDF:</strong> Formatted timetable ready for printing</li>
              <li>• <strong>Excel:</strong> Editable spreadsheet with all data</li>
              <li>• <strong>CSV:</strong> Simple data format for external systems</li>
              <li>• <strong>JSON:</strong> Structured data for technical integration</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
