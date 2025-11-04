-- Add photo_url and institution_name to students table
ALTER TABLE public.students
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS institution_name TEXT NOT NULL DEFAULT '';

-- Add unique constraint on register_number
ALTER TABLE public.students
ADD CONSTRAINT unique_register_number UNIQUE (register_number);

-- Create storage bucket for student photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-photos', 'student-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage bucket for warden photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('warden-photos', 'warden-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for student photos
CREATE POLICY "Anyone can view student photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'student-photos');

CREATE POLICY "Authenticated users can upload student photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'student-photos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update student photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'student-photos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete student photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'student-photos' AND auth.role() = 'authenticated');

-- Storage policies for warden photos
CREATE POLICY "Anyone can view warden photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'warden-photos');

CREATE POLICY "Authenticated users can upload their warden photo"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'warden-photos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update their warden photo"
ON storage.objects FOR UPDATE
USING (bucket_id = 'warden-photos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete their warden photo"
ON storage.objects FOR DELETE
USING (bucket_id = 'warden-photos' AND auth.role() = 'authenticated');

-- Create warden_profiles table
CREATE TABLE public.warden_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  institution TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on warden_profiles
ALTER TABLE public.warden_profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for warden_profiles
CREATE POLICY "Wardens can view their own profile"
ON public.warden_profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Wardens can insert their own profile"
ON public.warden_profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Wardens can update their own profile"
ON public.warden_profiles FOR UPDATE
USING (auth.uid() = user_id);

-- Add trigger for warden_profiles updated_at
CREATE TRIGGER update_warden_profiles_updated_at
BEFORE UPDATE ON public.warden_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();