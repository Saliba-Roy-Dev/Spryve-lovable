import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface QuestionnaireModalProps {
  open: boolean;
  onClose: () => void;
  onComplete: (data: any) => void;
}

interface FormData {
  fullName: string;
  age: string;
  country: string;
  email: string;
  phone: string;
  industry: string;
  startupName: string;
  brief: string;
}

const QuestionnaireModal: React.FC<QuestionnaireModalProps> = ({ open, onClose, onComplete }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    age: '',
    country: '',
    email: user?.email || '',
    phone: '',
    industry: '',
    startupName: '',
    brief: '',
  });

  const countries = [
    'Lebanon', 'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia', 
    'Japan', 'Singapore', 'United Arab Emirates', 'Netherlands', 'Sweden', 'Other'
  ];

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce', 'SaaS', 
    'Mobile Apps', 'AI/ML', 'Blockchain', 'IoT', 'Gaming', 'Other'
  ];

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    const age = parseInt(formData.age);
    if (!formData.age || isNaN(age) || age < 14 || age > 120) {
      newErrors.age = 'Age must be between 14 and 120';
    }

    if (!formData.country) {
      newErrors.country = 'Country is required';
    }

    if (formData.brief.length > 50) {
      newErrors.brief = 'Brief description must be 50 characters or less';
    }

    if (formData.phone && !/^\+?[\d\s\-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('signup_info')
        .upsert({
          user_id: user?.id,
          full_name: formData.fullName,
          age: parseInt(formData.age),
          country: formData.country,
          email: formData.email,
          phone: formData.phone || null,
          industry: formData.industry || null,
          startup_name: formData.startupName || null,
          brief: formData.brief,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Profile completed!",
        description: "Thanks! Your dashboard has been personalized.",
      });

      onComplete(data);
      onClose();
    } catch (error) {
      console.error('Error saving questionnaire:', error);
      toast({
        title: "Error",
        description: "Failed to save your information. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('ignitia.questionnaire.dismissed', 'true');
    onClose();
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent 
        className="sm:max-w-md max-h-[90vh] overflow-y-auto"
        aria-describedby="questionnaire-description"
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Tell us about you</DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-4 top-4"
            onClick={handleSkip}
            aria-label="Skip questionnaire"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div id="questionnaire-description" className="text-sm text-muted-foreground mb-4">
          Help us personalize your experience by sharing some information about yourself.
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                placeholder="Enter your full name"
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
              />
              {errors.fullName && (
                <p id="fullName-error" className="text-sm text-destructive">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Age *</Label>
              <Input
                id="age"
                type="number"
                min="14"
                max="120"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                placeholder="Your age"
                aria-invalid={!!errors.age}
                aria-describedby={errors.age ? "age-error" : undefined}
              />
              {errors.age && (
                <p id="age-error" className="text-sm text-destructive">
                  {errors.age}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">Country *</Label>
            <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
              <SelectTrigger aria-invalid={!!errors.country}>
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

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              disabled
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number (Optional)</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="+1 (555) 123-4567"
              aria-invalid={!!errors.phone}
            />
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry">Industry Preference (Optional)</Label>
            <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select an industry" />
              </SelectTrigger>
              <SelectContent>
                {industries.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="startupName">Startup Name (Optional)</Label>
            <Input
              id="startupName"
              value={formData.startupName}
              onChange={(e) => handleInputChange('startupName', e.target.value)}
              placeholder="Your startup name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="brief">
              Brief Description 
              <span className="text-sm text-muted-foreground">
                ({formData.brief.length}/50)
              </span>
            </Label>
            <Textarea
              id="brief"
              value={formData.brief}
              onChange={(e) => handleInputChange('brief', e.target.value)}
              placeholder="Describe your startup idea or goals..."
              maxLength={50}
              rows={2}
              aria-invalid={!!errors.brief}
            />
            {errors.brief && (
              <p className="text-sm text-destructive">{errors.brief}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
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
              disabled={isSubmitting}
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
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default QuestionnaireModal;