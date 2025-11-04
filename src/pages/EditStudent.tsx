import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PhotoUpload } from "@/components/PhotoUpload";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const studentSchema = z.object({
  name: z.string().trim().min(1, { message: "Name is required" }).max(100),
  year: z.string().trim().min(1, { message: "Year is required" }),
  branch: z.string().trim().min(1, { message: "Branch is required" }).max(100),
  register_number: z.string().trim().min(1, { message: "Register number is required" }).max(50),
  institution_name: z.string().trim().min(1, { message: "Institution name is required" }).max(200),
  mobile_number: z.string().trim().min(10, { message: "Valid mobile number required" }).max(15),
  parents_name: z.string().trim().min(1, { message: "Parent's name is required" }).max(100),
  parents_number: z.string().trim().min(10, { message: "Valid parent's number required" }).max(15),
  address: z.string().trim().min(1, { message: "Address is required" }).max(500),
  batch: z.string().trim().min(1, { message: "Batch is required" }).max(50),
}).refine((data) => data.mobile_number !== data.parents_number, {
  message: "Same mobile number can't be used",
  path: ["parents_number"],
});

const EditStudent = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    year: "",
    branch: "",
    register_number: "",
    institution_name: "",
    mobile_number: "",
    parents_name: "",
    parents_number: "",
    address: "",
    batch: "",
  });

  useEffect(() => {
    if (id) {
      fetchStudent();
    }
  }, [id]);

  const fetchStudent = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      if (data) {
        setFormData({
          name: data.name,
          year: data.year,
          branch: data.branch,
          register_number: data.register_number,
          institution_name: data.institution_name || "",
          mobile_number: data.mobile_number,
          parents_name: data.parents_name,
          parents_number: data.parents_number,
          address: data.address,
          batch: data.batch,
        });
        setPhotoUrl(data.photo_url);
      }
    } catch (error) {
      toast.error("Failed to load student details");
      navigate("/");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validated = studentSchema.parse(formData);
      
      const { error } = await supabase
        .from("students")
        .update({
          name: validated.name,
          year: validated.year,
          branch: validated.branch,
          register_number: validated.register_number,
          institution_name: validated.institution_name,
          mobile_number: validated.mobile_number,
          parents_name: validated.parents_name,
          parents_number: validated.parents_number,
          address: validated.address,
          batch: validated.batch,
          photo_url: photoUrl,
        })
        .eq("id", id);

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Student updated successfully!");
        navigate("/");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Failed to update student");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Students
        </Button>

        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
            <CardTitle className="text-2xl">Edit Student</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label className="mb-2 block">Profile Photo</Label>
                <PhotoUpload
                  currentPhotoUrl={photoUrl || undefined}
                  onPhotoChange={setPhotoUrl}
                  bucket="student-photos"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Student Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register_number">Register Number</Label>
                  <Input
                    id="register_number"
                    name="register_number"
                    value={formData.register_number}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Select
                    value={formData.year}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, year: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="I year">I year</SelectItem>
                      <SelectItem value="II year">II year</SelectItem>
                      <SelectItem value="III year">III year</SelectItem>
                      <SelectItem value="IV year">IV year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Input
                    id="branch"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="institution_name">Institution Name</Label>
                  <Input
                    id="institution_name"
                    name="institution_name"
                    value={formData.institution_name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="batch">Batch</Label>
                  <Input
                    id="batch"
                    name="batch"
                    value={formData.batch}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile_number">Mobile Number</Label>
                  <Input
                    id="mobile_number"
                    name="mobile_number"
                    type="tel"
                    value={formData.mobile_number}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parents_name">Parents Name</Label>
                  <Input
                    id="parents_name"
                    name="parents_name"
                    value={formData.parents_name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parents_number">Parents Number</Label>
                  <Input
                    id="parents_number"
                    name="parents_number"
                    type="tel"
                    value={formData.parents_number}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Updating Student..." : "Update Student"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditStudent;
