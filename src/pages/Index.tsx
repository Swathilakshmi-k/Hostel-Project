import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StudentCard } from "@/components/StudentCard";
import { Navbar } from "@/components/Navbar";
import { FilterDialog, FilterState } from "@/components/FilterDialog";
import { Plus, Search, Download } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import * as XLSX from 'xlsx';

const Index = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<any[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>({ batch: [], branch: [], year: [], institution_name: [] });
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchStudents();
    }
  }, [loading]);

  useEffect(() => {
    filterStudentsList();
  }, [searchQuery, filters, students]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
    setLoading(false);
  };

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("name");

      if (error) throw error;
      setStudents(data || []);
    } catch (error: any) {
      toast.error("Failed to load students");
    }
  };

  const filterStudentsList = () => {
    let filtered = students;

    if (searchQuery) {
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.register_number.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    Object.entries(filters).forEach(([key, values]) => {
      if (values.length > 0) {
        filtered = filtered.filter(student => values.includes(student[key]));
      }
    });

    setFilteredStudents(filtered);
  };

  const handleCheckIn = async (student: any) => {
    try {
      const { error } = await supabase
        .from("attendance_logs")
        .insert([{ student_id: student.id, type: "check_in" }]);

      if (error) throw error;

      const now = new Date();
      const message = `வணக்கம், ${student.name} இன்று ${now.toLocaleDateString('ta-IN')} அன்று ${now.toLocaleTimeString('ta-IN', { hour: '2-digit', minute: '2-digit' })} மணிக்கு விடுதிக்கு வந்து சேர்ந்துள்ளார்.`;
      window.open(`https://wa.me/${student.parents_number}?text=${encodeURIComponent(message)}`, '_blank');
      toast.success("Check-in recorded!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleCheckOut = async (student: any) => {
    try {
      const { error } = await supabase
        .from("attendance_logs")
        .insert([{ student_id: student.id, type: "check_out" }]);

      if (error) throw error;

      const now = new Date();
      const message = `வணக்கம், ${student.name} இன்று ${now.toLocaleDateString('ta-IN')} அன்று ${now.toLocaleTimeString('ta-IN', { hour: '2-digit', minute: '2-digit' })} மணிக்கு விடுதியிலிருந்து வெளியேறியுள்ளார்.`;
      window.open(`https://wa.me/${student.parents_number}?text=${encodeURIComponent(message)}`, '_blank');
      toast.success("Check-out recorded!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("students")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Student removed successfully");
      fetchStudents();
    } catch (error: any) {
      toast.error(error.message);
    }
    setDeleteId(null);
  };

  const downloadReport = async () => {
    try {
      const { data, error } = await supabase
        .from("attendance_logs")
        .select(`
          *,
          students (name, register_number)
        `)
        .order("timestamp", { ascending: false });

      if (error) throw error;

      const reportData = data.map(log => ({
        'Student Name': log.students?.name,
        'Register Number': log.students?.register_number,
        'Type': log.type === 'check_in' ? 'Check In' : 'Check Out',
        'Timestamp': new Date(log.timestamp).toLocaleString()
      }));

      const ws = XLSX.utils.json_to_sheet(reportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Attendance");
      XLSX.writeFile(wb, `attendance-report-${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success("Report downloaded!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <Navbar />
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Students</h1>
            <p className="text-muted-foreground">Total: {filteredStudents.length} students</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={downloadReport} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download Report
            </Button>
            <Button onClick={() => navigate("/add")}>
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or register number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <FilterDialog students={students} onFilterChange={setFilters} />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onDelete={(id) => setDeleteId(id)}
            />
          ))}
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No students found</p>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the student record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
