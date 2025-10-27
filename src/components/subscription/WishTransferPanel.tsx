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
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Receipt must be less than 10MB",
          variant: "destructive",
        });
        return;
      }
      setReceiptFile(file);
    }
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
      // Upload receipt
      const fileExt = receiptFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(fileName, receiptFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('payment-receipts')
        .getPublicUrl(fileName);

      // Create payment event
      const { error: insertError } = await supabase
        .from('payment_events')
        .insert({
          subscription_id: subscriptionId,
          user_id: user.id,
          method: 'WISH',
          status: 'pending_review',
          evidence_url: publicUrl,
          payer_name: senderName,
          notes: `Reference: ${reference}`,
        });

      if (insertError) throw insertError;

      toast({
        title: "Payment Submitted",
        description: "We'll review your payment and confirm shortly.",
      });

      // Reset form
      setSenderName("");
      setReference("");
      setReceiptFile(null);
    } catch (error) {
      console.error('Failed to submit Wish payment:', error);
      toast({
        title: "Submission Failed",
        description: "Please try again or contact support",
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
            <span className="font-medium">Ignitia Platform</span>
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
            <span className="text-xl font-bold">{currency} {amount.toFixed(2)}</span>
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
