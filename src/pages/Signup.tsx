import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { z } from "zod";

const countries = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", 
  "Spain", "Italy", "Netherlands", "Sweden", "Norway", "Denmark", "Finland",
  "Japan", "South Korea", "Singapore", "India", "Brazil", "Mexico", "Argentina",
  "South Africa", "Nigeria", "Other"
];

const signupSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  age: z.string().min(1, "Age is required").regex(/^\d+$/, "Age must be a number").refine(v => { const n = parseInt(v, 10); return n >= 14 && n <= 120; }, "Age must be between 14 and 120"),
  country: z.string().min(1, "Country is required"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional().refine((val) => {
    if (!val) return true;
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(val.replace(/\s/g, ''));
  }, "Please enter a valid phone number"),
  industry: z.string().optional(),
  startupName: z.string().optional(),
  brief: z.string().max(50, "Brief description must be 50 characters or less"),
});

type SignupFormData = z.infer<typeof signupSchema>;

const Signup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [briefCount, setBriefCount] = useState(0);
  const [formData, setFormData] = useState<SignupFormData>({
    fullName: "",
    age: "",
    country: "",
    email: "",
    phone: "",
    industry: "",
    startupName: "",
    brief: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SignupFormData, string>>>({});

  useEffect(() => {
    document.title = "Sign Up - Spryve";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Join Spryve to access curated startup resources and connect with the entrepreneurial community.');
    }
  }, []);

  const handleInputChange = (field: keyof SignupFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'brief') {
      setBriefCount(String(value).length);
    }
    
    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    try {
      signupSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Partial<Record<keyof SignupFormData, string>> = {};
        error.issues.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as keyof SignupFormData] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Get authenticated user ID or generate a temporary one for anonymous submissions
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id || crypto.randomUUID();

      const { error } = await supabase
        .from('signup_info')
        .insert({
          user_id: userId,
          full_name: formData.fullName,
          age: parseInt(formData.age, 10),
          country: formData.country,
          email: formData.email,
          phone: formData.phone || null,
          industry: formData.industry || null,
          startup_name: formData.startupName || null,
          brief: formData.brief,
        });

      if (error) throw error;

      toast({
        title: "Thanks!",
        description: "We'll tailor your feed to match your interests.",
      });

      // Redirect back to resources with preserved type
      const returnType = searchParams.get('returnType');
      const redirectUrl = returnType ? `/resources?type=${returnType}` : '/resources';
      navigate(redirectUrl);
    } catch (error) {
      console.error('Signup error:', error);
      toast({
        title: "Error",
        description: "Failed to submit your information. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8 pb-2">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent leading-[1.1] md:leading-[1.08] tracking-tight pb-2">
              Join Spryve
            </h1>
            <p className="text-xl text-muted-foreground">
              Tell us about yourself to get personalized startup resources
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className={errors.fullName ? "border-destructive" : ""}
                    />
                    {errors.fullName && (
                      <p className="text-sm text-destructive">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="text"
                      inputMode="numeric"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value.replace(/\D/g, ''))}
                      className={errors.age ? "border-destructive" : ""}
                      placeholder="Your age"
                    />
                    {errors.age && (
                      <p className="text-sm text-destructive">{errors.age}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">Country *</Label>
                  <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                    <SelectTrigger className={errors.country ? "border-destructive" : ""}>
                      <SelectValue placeholder="Select your country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.country && (
                    <p className="text-sm text-destructive">{errors.country}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={errors.email ? "border-destructive" : ""}
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1234567890"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className={errors.phone ? "border-destructive" : ""}
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry Preference</Label>
                    <Input
                      id="industry"
                      placeholder="e.g., Fintech, Healthcare, AI"
                      value={formData.industry}
                      onChange={(e) => handleInputChange('industry', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="startupName">Startup Name</Label>
                    <Input
                      id="startupName"
                      placeholder="Your startup name (if applicable)"
                      value={formData.startupName}
                      onChange={(e) => handleInputChange('startupName', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brief">
                    Brief Description *
                    <span className="ml-2 text-sm text-muted-foreground">
                      ({briefCount}/50 characters)
                    </span>
                  </Label>
                  <Textarea
                    id="brief"
                    placeholder="Tell us about your startup idea or business..."
                    value={formData.brief}
                    onChange={(e) => handleInputChange('brief', e.target.value)}
                    className={errors.brief ? "border-destructive" : ""}
                    maxLength={50}
                  />
                  {errors.brief && (
                    <p className="text-sm text-destructive">{errors.brief}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Join Spryve"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Signup;