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
  age: z.number().min(13, "Age must be at least 13").max(120, "Age must be less than 120"),
  country: z.string().min(1, "Country is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  industry: z.string().min(1, "Industry is required"),
  startup_name: z.string().min(1, "Startup name is required"),
  brief: z.string().min(100, "Brief must be at least 100 characters").max(250, "Brief must be 250 characters or less"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: any) => void;
  currentData?: any;
  allowSkip?: boolean;
  isBlocking?: boolean;
}

const COUNTRIES = [
  'Lebanon', 'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia', 
  'Japan', 'Singapore', 'United Arab Emirates', 'Netherlands', 'Sweden', 'Other'
];

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce', 'SaaS', 
  'Mobile Apps', 'AI/ML', 'Blockchain', 'IoT', 'Gaming', 'Other'
];

const ProfileFormModal = ({ isOpen, onClose, onComplete, currentData, allowSkip = false, isBlocking = false }: ProfileFormModalProps) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      age: 18,
      country: "",
      email: user?.email || "",
      phone: "",
      industry: "",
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
          age: currentData.age || 18,
          country: currentData.country || "",
          email: currentData.email || user?.email || "",
          phone: currentData.phone || "",
          industry: currentData.industry || "",
          startup_name: currentData.startup_name || "",
          brief: currentData.brief || "",
        });
      } else {
        form.reset({
          full_name: "",
          age: 18,
          country: "",
          email: user?.email || "",
          phone: "",
          industry: "",
          startup_name: "",
          brief: "",
        });
      }
    }
  }, [currentData, isOpen, form, user?.email]);

  const briefValue = form.watch("brief");
  const briefLength = briefValue?.length || 0;
  const isFormValid = form.formState.isValid;

  const onSubmit = async (data: ProfileFormData) => {
    if (!user?.id) return;

    setIsSubmitting(true);
    try {
      const profileData = {
        user_id: user.id,
        full_name: data.full_name,
        age: data.age,
        country: data.country,
        email: data.email,
        phone: data.phone,
        industry: data.industry,
        startup_name: data.startup_name,
        brief: data.brief,
        profile_completed: true,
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

  const handleSkip = () => {
    if (allowSkip) {
      localStorage.setItem('ignitia.questionnaire.dismissed', 'true');
      onClose();
    }
  };

  const handleClose = () => {
    // Prevent closing if this is a blocking modal
    if (isBlocking) {
      return;
    }
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={isBlocking ? undefined : handleClose}>
      <DialogContent 
        className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto"
        aria-describedby="profile-form-description"
        onEscapeKeyDown={(e) => isBlocking && e.preventDefault()}
        onPointerDownOutside={(e) => isBlocking && e.preventDefault()}
        onInteractOutside={(e) => isBlocking && e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <DialogTitle className="text-xl font-semibold">
                {currentData ? 'Edit Profile' : isBlocking ? 'Complete Your Profile' : 'Tell us about you'}
              </DialogTitle>
              <DialogDescription id="profile-form-description" className="mt-2">
                {isBlocking 
                  ? 'Please complete all required fields to continue. This helps us personalize your experience.'
                  : currentData 
                    ? 'Update your profile information to get personalized recommendations.'
                    : 'Help us personalize your experience by sharing some information about yourself.'
                }
              </DialogDescription>
            </div>
            {allowSkip && !isBlocking && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-4 top-4"
                onClick={handleSkip}
                aria-label="Skip profile form"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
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
                        type="number" 
                        {...field} 
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        placeholder="Your age" 
                        min="13"
                        max="120"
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
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
                  <Select onValueChange={field.onChange} value={field.value}>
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

            {/* Startup Name */}
            <FormField
              control={form.control}
              name="startup_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Startup Name *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Your startup name or project" />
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
                  <FormLabel>Brief Description *</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Describe your startup idea or goals (minimum 100 characters)..."
                      className="resize-none"
                      rows={4}
                      maxLength={250}
                    />
                  </FormControl>
                  <FormDescription className={briefLength < 100 || briefLength > 250 ? "text-destructive" : "text-muted-foreground"}>
                    {briefLength}/250 characters {briefLength < 100 && `(minimum 100)`}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {allowSkip && !isBlocking ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSkip}
                    className="flex-1"
                  >
                    Skip for now
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !isFormValid}
                    className="flex-1"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Complete Profile'
                    )}
                  </Button>
                </>
              ) : isBlocking ? (
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !isFormValid}
                  className="w-full bg-gradient-primary hover:shadow-glow"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save & Continue'
                  )}
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={isSubmitting || !isFormValid}
                    className="bg-gradient-primary hover:shadow-glow"
                  >
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Profile
                  </Button>
                </>
              )}
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileFormModal;
