import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Loader2, X } from "lucide-react";

const profileSchema = z.object({
  full_name: z.string().min(1, "Full name is required").max(100, "Full name must be less than 100 characters"),
  age: z.string().min(1, "Age is required").regex(/^\d+$/, "Age must be a number").refine(v => { const n = parseInt(v, 10); return n >= 14 && n <= 120; }, "Age must be between 14 and 120"),
  country: z.string().min(1, "Country is required"),
  country_other: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  industry: z.string().min(1, "Industry is required"),
  industry_other: z.string().optional(),
  startup_name: z.string().optional(),
  brief: z.string().max(250, "Brief must be 250 characters or less").optional(),
}).refine((data) => {
  // If country is "Other", country_other must be provided
  if (data.country === "Other") {
    return !!data.country_other && data.country_other.trim().length > 0;
  }
  return true;
}, {
  message: "Please specify your country",
  path: ["country_other"],
}).refine((data) => {
  // If industry is "Other", industry_other must be provided
  if (data.industry === "Other") {
    return !!data.industry_other && data.industry_other.trim().length > 0;
  }
  return true;
}, {
  message: "Please specify your industry",
  path: ["industry_other"],
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: any) => void;
  currentData?: any;
  allowSkip?: boolean;
}

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda",
  "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China",
  "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica", "Côte d'Ivoire", "Croatia", "Cuba", "Cyprus", "Czechia",
  "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico",
  "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
  "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States of America", "Uruguay", "Uzbekistan",
  "Vanuatu", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe",
  "Other"
];

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce', 'SaaS', 
  'Mobile Apps', 'AI/ML', 'Blockchain', 'IoT', 'Gaming', 'Other'
];

const ProfileFormModal = ({ isOpen, onClose, onComplete, currentData, allowSkip = false }: ProfileFormModalProps) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      age: "",
      country: "",
      country_other: "",
      email: user?.email || "",
      phone: "",
      industry: "",
      industry_other: "",
      startup_name: "",
      brief: "",
    },
  });

  // Update form when currentData changes or modal opens
  useEffect(() => {
    if (isOpen) {
      if (currentData) {
        form.reset({
          full_name: currentData.full_name || "",
          age: currentData.age ? String(currentData.age) : "",
          country: currentData.country || "",
          country_other: currentData.country_other || "",
          email: currentData.email || user?.email || "",
          phone: currentData.phone || "",
          industry: currentData.industry || "",
          industry_other: currentData.industry_other || "",
          startup_name: currentData.startup_name || "",
          brief: currentData.brief || "",
        });
      } else {
        form.reset({
          full_name: "",
          age: "",
          country: "",
          country_other: "",
          email: user?.email || "",
          phone: "",
          industry: "",
          industry_other: "",
          startup_name: "",
          brief: "",
        });
      }
    }
  }, [currentData, isOpen, form, user?.email]);

  const briefValue = form.watch("brief");
  const briefLength = briefValue?.length || 0;
  const selectedCountry = form.watch("country");
  const selectedIndustry = form.watch("industry");

  const onSubmit = async (data: ProfileFormData) => {
    if (!user?.id) return;

    setIsSubmitting(true);
    try {
      const profileData = {
        user_id: user.id,
        full_name: data.full_name,
        age: parseInt(data.age, 10),
        country: data.country,
        country_other: data.country === "Other" ? data.country_other : null,
        email: data.email,
        phone: data.phone,
        industry: data.industry,
        industry_other: data.industry === "Other" ? data.industry_other : null,
        startup_name: data.startup_name || null,
        brief: data.brief || "",
      };

      // Use upsert to handle both insert and update cases
      const { data: savedData, error } = await supabase
        .from('signup_info')
        .upsert(profileData, {
          onConflict: 'user_id'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Profile saved!",
        description: currentData ? "Your profile has been updated successfully." : "Thanks! Your profile has been completed.",
      });

      onComplete(savedData);
      onClose();
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save your profile. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && currentData && onClose()}>
      <DialogContent
        className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto"
        aria-describedby="profile-form-description"
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {currentData ? 'Edit Profile' : 'Tell us about you'}
          </DialogTitle>
          <DialogDescription id="profile-form-description" className="mt-2">
            {currentData 
              ? 'Update your profile information to get personalized recommendations.'
              : 'Help us personalize your experience by sharing some information about yourself.'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name and Age in two columns */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter your full name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age *</FormLabel>
                    <FormControl>
                      <Input 
                        type="text"
                        inputMode="numeric"
                        value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ''))}
                        placeholder="Your age" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Country */}
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country *</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      // Clear country_other when changing away from "Other"
                      if (value !== "Other") {
                        form.setValue("country_other", "");
                      }
                    }} 
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[300px]">
                      {COUNTRIES.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Country Other - shown only when "Other" is selected */}
            {selectedCountry === "Other" && (
              <FormField
                control={form.control}
                name="country_other"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Country *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter your country name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" disabled className="bg-muted" />
                  </FormControl>
                  <FormDescription>
                    Email is locked to your account email
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone */}
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number *</FormLabel>
                    <FormControl>
                      <Input {...field} type="tel" placeholder="+1 (555) 123-4567" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            {/* Industry */}
              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry Preference *</FormLabel>
                    <Select 
                      onValueChange={(value) => {
                        field.onChange(value);
                        // Clear industry_other when changing away from "Other"
                        if (value !== "Other") {
                          form.setValue("industry_other", "");
                        }
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an industry" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {INDUSTRIES.map((industry) => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

            {/* Industry Other - shown only when "Other" is selected */}
            {selectedIndustry === "Other" && (
              <FormField
                control={form.control}
                name="industry_other"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Industry *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Please specify your industry" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Startup Name */}
              <FormField
                control={form.control}
                name="startup_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Startup Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Your startup name (optional)" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            {/* Brief */}
              <FormField
                control={form.control}
                name="brief"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brief Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder="Describe your startup idea or goals (optional)..."
                        className="resize-none"
                        rows={5}
                        maxLength={250}
                      />
                    </FormControl>
                    <FormDescription className={briefLength > 250 ? "text-destructive" : ""}>
                      {briefLength}/250 characters
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {currentData && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              )}
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="flex-1 bg-gradient-primary hover:shadow-glow"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  currentData ? 'Save Profile' : 'Complete Profile'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileFormModal;
