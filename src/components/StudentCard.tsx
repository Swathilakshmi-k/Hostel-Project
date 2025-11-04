import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, LogIn, LogOut, Edit, Trash2, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Student {
  id: string;
  name: string;
  year: string;
  branch: string;
  register_number: string;
  parents_number: string;
  photo_url?: string | null;
  institution_name?: string;
  batch?: string;
}

interface StudentCardProps {
  student: Student;
  onCheckIn: (student: Student) => void;
  onCheckOut: (student: Student) => void;
  onDelete: (id: string) => void;
}

export const StudentCard = ({ student, onCheckIn, onCheckOut, onDelete }: StudentCardProps) => {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div 
            className="flex-1 cursor-pointer"
            onClick={() => navigate(`/student/${student.id}`)}
          >
            <div className="flex items-center gap-3 mb-2">
              {student.photo_url ? (
                <img 
                  src={student.photo_url} 
                  alt={student.name}
                  className="h-12 w-12 rounded-full object-cover border-2 border-primary"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-6 w-6 text-primary" />
                </div>
              )}
              <div>
                <h3 className="font-semibold text-lg hover:text-primary transition-colors">
                  {student.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {student.register_number}
                </p>
              </div>
            </div>
            <div className="ml-15 space-y-1 text-sm text-muted-foreground">
              <p>{student.year} - {student.branch}</p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate(`/edit/${student.id}`)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(student.id)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Remove Student
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            onClick={() => onCheckIn(student)}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Check In
          </Button>
          <Button
            onClick={() => onCheckOut(student)}
            className="flex-1 bg-amber-600 hover:bg-amber-700"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Check Out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
