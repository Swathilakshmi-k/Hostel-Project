-- Create students table
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  year TEXT NOT NULL,
  branch TEXT NOT NULL,
  register_number TEXT NOT NULL UNIQUE,
  mobile_number TEXT NOT NULL,
  parents_name TEXT NOT NULL,
  parents_number TEXT NOT NULL,
  address TEXT NOT NULL,
  batch TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create attendance logs table
CREATE TABLE public.attendance_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('check_in', 'check_out')),
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users (wardens)
CREATE POLICY "Wardens can view all students" 
ON public.students 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Wardens can insert students" 
ON public.students 
FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "Wardens can update students" 
ON public.students 
FOR UPDATE 
TO authenticated
USING (true);

CREATE POLICY "Wardens can delete students" 
ON public.students 
FOR DELETE 
TO authenticated
USING (true);

CREATE POLICY "Wardens can view all attendance logs" 
ON public.attendance_logs 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Wardens can insert attendance logs" 
ON public.attendance_logs 
FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_students_updated_at
BEFORE UPDATE ON public.students
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();