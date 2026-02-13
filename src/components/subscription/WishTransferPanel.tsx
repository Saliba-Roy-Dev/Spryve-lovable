import { useState } from "react";
import { Wallet, Upload, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { useRequireAuth } from "@/hooks/useRequireAuth";

interface WishTransferPanelProps {
  subscriptionId: string;
  amount: number;
  currency: string;
}

export function WishTransferPanel({ subscriptionId, amount, currency }: WishTransferPanelProps) {
  const { user } = useAuth();
  const { requireAuth } = useRequireAuth();
  const [loading, setLoading] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [reference, setReference] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB max)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast({
        title: "File Too Large",
        description: "Receipt must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    // Validate MIME type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Only JPG, PNG, GIF, and PDF files are allowed",
        variant: "destructive",
      });
      return;
    }

    // Validate file extension matches MIME type
    const ext = file.name.split('.').pop()?.toLowerCase();
    const validExtensions: Record<string, string[]> = {
      'image/jpeg': ['jpg', 'jpeg'],
      'image/png': ['png'],
      'image/gif': ['gif'],
      'application/pdf': ['pdf'],
    };
    
    const allowedExts = validExtensions[file.type] || [];
    if (!ext || !allowedExts.includes(ext)) {
      toast({
        title: "File Extension Mismatch",
        description: "File extension doesn't match its type",
        variant: "destructive",
      });
      return;
    }

    setReceiptFile(file);
  };

  const handleSubmit = async () => {
    const isAuth = requireAuth({ next: `/subscription?plan=${subscriptionId}` });
    if (!isAuth) return;

    if (!senderName.trim() || !reference.trim() || !receiptFile) {
      toast({
        title: "Missing Information",
        description: "Please fill all fields and upload a receipt",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Sanitize filename
      const fileExt = receiptFile.name.split('.').pop()?.toLowerCase();
      const sanitizedExt = fileExt?.replace(/[^a-z0-9]/g, '') || 'bin';
      const fileName = `${user.id}/${Date.now()}.${sanitizedExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(fileName, receiptFile, {
          contentType: receiptFile.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Generate signed URL with 2-hour expiration
      const { data: signedData, error: signedError } = await supabase.storage
        .from('payment-receipts')
        .createSignedUrl(fileName, 7200);

      if (signedError || !signedData?.signedUrl) {
        throw new Error('Failed to generate secure receipt URL');
      }

      // Create payment event via secure server-side function
      const { data: paymentResult, error: funcError } = await supabase.functions.invoke('create-payment-event', {
        body: {
          subscription_id: subscriptionId,
          method: 'WISH',
          evidence_url: signedData.signedUrl,
          payer_name: senderName.trim(),
          notes: `Reference: ${reference.trim()}`,
        }
      });

      if (funcError) throw funcError;
      if (!paymentResult?.success) {
        throw new Error(paymentResult?.error || 'Failed to create payment event');
      }

      const paymentEvent = { id: paymentResult.id };

      // Notify admins about the pending payment
      try {
        await supabase.functions.invoke('notify-admin-pending-payment', {
          body: {
            payment_id: paymentEvent.id,
            user_id: user.id,
            amount,
            currency,
            method: 'WISH',
            plan_name: 'Subscription Plan',
          }
        });
      } catch (notifyError) {
        // Log but don't fail the payment submission
        console.error('Failed to notify admin:', notifyError);
      }

      toast({
        title: "Payment Submitted",
        description: "We'll review your payment and confirm shortly.",
      });

      // Reset form
      setSenderName("");
      setReference("");
      setReceiptFile(null);
    } catch (error) {
      console.error('Payment submission error:', {
        userId: user?.id,
        method: 'WISH',
        timestamp: new Date().toISOString()
      });
      toast({
        title: "Submission Failed",
        description: "Unable to submit payment. Please try again or contact support.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isValid = senderName.trim() && reference.trim() && receiptFile;

  return (
    <div className="rounded-2xl bg-card ring-1 ring-white/10 p-8 space-y-6">
      <div className="space-y-2">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <Wallet className="w-5 h-5" />
          Wish Transfer Payment
        </h3>
        <p className="text-sm text-muted-foreground">
          Complete your payment via Wish mobile transfer and submit the receipt for verification.
        </p>
      </div>

      {/* Transfer Instructions */}
      <div className="space-y-4 p-6 rounded-xl bg-muted/30 ring-1 ring-white/5">
        <h4 className="font-semibold text-sm uppercase tracking-wide text-primary">Transfer Details</h4>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Receiver Name:</span>
            <span className="font-medium">Spryve Platform</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Wish Account:</span>
            <span className="font-medium">Available on request</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Reference Number:</span>
            <span className="font-mono font-medium">{subscriptionId.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-white/10">
            <span className="text-muted-foreground">Total Amount:</span>
            <span className="text-xl font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD', minimumFractionDigits: 2 }).format(amount)}</span>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="wish-sender">Sender Name *</Label>
          <Input
            id="wish-sender"
            placeholder="Enter your full name"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="wish-reference">Wish Transaction Reference *</Label>
          <Input
            id="wish-reference"
            placeholder="Enter Wish transaction reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="wish-receipt">Upload Receipt *</Label>
          <div className="flex items-center gap-2">
            <Input
              id="wish-receipt"
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              disabled={loading}
              className="cursor-pointer"
            />
            {receiptFile && (
              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Accepted formats: JPG, PNG, PDF (Max 10MB)
          </p>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!isValid || loading}
          size="lg"
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              I Paid by Wish
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
