
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Upload, MapPin, ArrowLeft } from "lucide-react";
import { Room } from "@/entities/Room";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import RoomForm from "../components/rooms/RoomForm";
import BulkUpload from "../components/shared/BulkUpload";

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRooms();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredRooms(rooms);
      return;
    }
    
    const filtered = rooms.filter(room =>
      room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (room.building && room.building.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredRooms(filtered);
  }, [rooms, searchTerm]);

  const loadRooms = async () => {
    setLoading(true);
    try {
      const data = await Room.list('-created_date');
      setRooms(data);
      // setFilteredRooms(data); // This line is not strictly needed here as the useEffect above will handle filtering based on current searchTerm
    } catch (error) {
      console.error('Error loading rooms:', error);
    }
    setLoading(false);
  };

  const handleSubmit = async (roomData) => {
    try {
      if (editingRoom) {
        await Room.update(editingRoom.id, roomData);
      } else {
        await Room.create(roomData);
      }
      setShowForm(false);
      setEditingRoom(null);
      loadRooms();
    } catch (error) {
      console.error('Error saving room:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        await Room.delete(id);
        loadRooms();
      } catch (error) {
        console.error('Error deleting room:', error);
      }
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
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
              Room &amp; Lab Management
            </h1>
            <p className="text-slate-600 text-lg">
              Manage classrooms, labs, and their capacities
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowBulkUpload(true)}
              className="border-2 border-amber-200 hover:bg-amber-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Bulk Upload
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Room
            </Button>
          </div>
        </div>

        {showForm && (
          <div className="mb-8">
            <RoomForm
              room={editingRoom}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingRoom(null);
              }}
            />
          </div>
        )}

        {showBulkUpload && (
          <div className="mb-8">
            <BulkUpload
              entityType="Room"
              onComplete={() => {
                setShowBulkUpload(false);
                loadRooms();
              }}
              onCancel={() => setShowBulkUpload(false)}
            />
          </div>
        )}

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="border-b border-slate-100">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-xl">
                <MapPin className="w-5 h-5 text-amber-600" />
                Rooms ({rooms.length})
              </CardTitle>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search rooms..."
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
                    <TableHead>Room Number</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Building</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRooms.length > 0 ? (
                    filteredRooms.map((r) => (
                      <TableRow key={r.id} className="hover:bg-slate-50/50">
                        <TableCell className="font-medium">{r.room_number}</TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              r.room_type === 'lab' ? 'bg-indigo-100 text-indigo-800' :
                              'bg-gray-100 text-gray-800'
                            }
                          >
                            {r.room_type}
                          </Badge>
                        </TableCell>
                        <TableCell>{r.capacity}</TableCell>
                        <TableCell>{r.building}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {(r.equipment || []).slice(0, 3).map((item, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">{item}</Badge>
                            ))}
                            {(r.equipment || []).length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{(r.equipment || []).length - 3}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(r)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              onClick={() => handleDelete(r.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : loading ? (
                     <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">Loading rooms...</TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <MapPin className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <h3 className="font-medium text-slate-900 mb-2">No rooms found</h3>
                        <p className="text-slate-600">Add your first room or lab to get started.</p>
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
