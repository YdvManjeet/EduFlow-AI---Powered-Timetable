import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

export default function RoomForm({ room, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    room_number: room?.room_number || '',
    room_type: room?.room_type || 'classroom',
    capacity: room?.capacity || 60,
    building: room?.building || '',
    equipment: room?.equipment || []
  });

  const [newEquipment, setNewEquipment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addEquipment = () => {
    if (newEquipment && !formData.equipment.includes(newEquipment)) {
      setFormData({
        ...formData,
        equipment: [...formData.equipment, newEquipment]
      });
      setNewEquipment('');
    }
  };

  const removeEquipment = (item) => {
    setFormData({
      ...formData,
      equipment: formData.equipment.filter(eq => eq !== item)
    });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="text-xl">
          {room ? 'Edit Room' : 'Add New Room'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="room_number">Room Number</Label>
              <Input
                id="room_number"
                value={formData.room_number}
                onChange={(e) => setFormData({...formData, room_number: e.target.value})}
                placeholder="e.g., A-101"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="room_type">Room Type</Label>
              <Select
                value={formData.room_type}
                onValueChange={(value) => setFormData({...formData, room_type: value})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="classroom">Classroom</SelectItem>
                  <SelectItem value="lab">Lab</SelectItem>
                  <SelectItem value="auditorium">Auditorium</SelectItem>
                  <SelectItem value="seminar_hall">Seminar Hall</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                min="0"
                value={formData.capacity}
                onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="building">Building</Label>
              <Input
                id="building"
                value={formData.building}
                onChange={(e) => setFormData({...formData, building: e.target.value})}
                placeholder="e.g., Academic Block A"
              />
            </div>
            
            <div className="space-y-4 md:col-span-2">
              <Label>Equipment</Label>
              <div className="flex gap-2">
                <Input
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  placeholder="Add equipment and press Enter"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addEquipment(); }}}
                />
                <Button type="button" onClick={addEquipment} disabled={!newEquipment} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.equipment.map((item) => (
                  <Badge key={item} variant="secondary" className="flex items-center gap-1">
                    {item}
                    <button type="button" onClick={() => removeEquipment(item)} className="ml-1 hover:bg-slate-200 rounded-full p-1"><X className="w-3 h-3" /></button>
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
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
            >
              {room ? 'Update Room' : 'Add Room'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}