-- Add gender column to warden_profiles table
ALTER TABLE public.warden_profiles 
ADD COLUMN IF NOT EXISTS gender text;

-- Add check constraint for valid gender values
ALTER TABLE public.warden_profiles 
ADD CONSTRAINT valid_gender CHECK (gender IN ('male', 'female', 'others'));