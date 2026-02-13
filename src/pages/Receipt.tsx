import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { Button } from "@/components/ui/button";
import { Printer, Download, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ReceiptSnapshot {
  amount: number;
  currency: string;
  method: string;
  reference: string;
  provider_payment_id?: string;
  payer_name: string;
  billing_email: string;
  billing_name: string;
  billing_company?: string;
  billing_country?: string;
  billing_city?: string;
  billing_address?: string;
  line_items: Array<{
    name: string;
    description?: string;
    amount: number;
  }>;
  payment_date: string;
  notes?: string;
}

interface Receipt {
  id: string;
  receipt_number: string;
  user_id: string;
  issued_at: string;
  snapshot: ReceiptSnapshot;
}

const Receipt = () => {
  const { receiptNumber } = useParams<{ receiptNumber: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReceipt = async () => {
      if (!receiptNumber || !user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('receipts')
          .select('*')
          .eq('id', receiptNumber)
          .single();

        if (error) throw error;

        // Check access
        if (!isAdmin && data.user_id !== user.id) {
          toast.error("You don't have permission to view this receipt");
          navigate('/dashboard');
          return;
        }

        // Map database receipt to Receipt interface
        setReceipt({
          ...data,
          receipt_number: data.provider_txn_id,
          issued_at: data.paid_at,
          snapshot: data.extra as any
        } as Receipt);
      } catch (error: any) {
        console.error('Error fetching receipt:', error);
        toast.error('Failed to load receipt');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [receiptNumber, user, isAdmin, navigate]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    if (!receiptNumber) return;
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      const SUPABASE_URL = 'https://jkiwobwsygxsgsywwcuf.supabase.co';

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/generate-receipt-pdf?receipt=${receiptNumber}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to generate PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Spryve-Receipt-${receiptNumber}.html`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Receipt downloaded');
    } catch (error) {
      console.error('Error downloading receipt:', error);
      toast.error('Failed to download receipt');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-20 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Receipt Not Found</h1>
          <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </div>
        <Footer />
      </div>
    );
  }

  const snapshot = receipt.snapshot;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Action buttons - hidden on print */}
      <div className="print:hidden sticky top-[var(--header-h)] z-40 bg-background/80 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleDownload}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
            <Button
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </div>
      </div>

      {/* Receipt content - printable */}
      <div className="container mx-auto px-4 py-8 sm:py-12 max-w-4xl">
        <div className="bg-white/5 rounded-2xl ring-1 ring-white/10 p-6 sm:p-10 print:bg-white print:text-black print:ring-0">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-8 pb-6 border-b-2 border-primary">
            <div className="text-3xl sm:text-4xl font-bold text-primary">Spryve</div>
            <div className="text-xl sm:text-2xl text-muted-foreground">RECEIPT</div>
          </div>

          {/* Info Grid */}
          <div className="grid sm:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-xs uppercase text-muted-foreground mb-3 tracking-wide">
                Receipt Details
              </h3>
              <div className="space-y-1 text-foreground">
                <p><span className="font-semibold">Receipt Number:</span> {receipt.receipt_number}</p>
                <p><span className="font-semibold">Issue Date:</span> {formatDate(receipt.issued_at)}</p>
                <p><span className="font-semibold">Payment Date:</span> {formatDate(snapshot.payment_date)}</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-xs uppercase text-muted-foreground mb-3 tracking-wide">
                Billed To
              </h3>
              <div className="space-y-1 text-foreground">
                <p className="font-semibold">{snapshot.billing_name}</p>
                {snapshot.billing_company && <p>{snapshot.billing_company}</p>}
                {snapshot.billing_address && <p>{snapshot.billing_address}</p>}
                {snapshot.billing_city && snapshot.billing_country && (
                  <p>{snapshot.billing_city}, {snapshot.billing_country}</p>
                )}
                <p>{snapshot.billing_email}</p>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-white/5 print:bg-gray-50 rounded-xl p-5 mb-8">
            <h3 className="font-semibold mb-4 text-foreground">Payment Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-white/10 print:border-gray-200">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-semibold text-foreground">
                  {snapshot.method === 'card' ? 'Credit Card' : snapshot.method.toUpperCase()}
                </span>
              </div>
              {snapshot.reference && (
                <div className="flex justify-between py-2 border-b border-white/10 print:border-gray-200">
                  <span className="text-muted-foreground">Reference</span>
                  <span className="font-semibold text-foreground">{snapshot.reference}</span>
                </div>
              )}
              {snapshot.provider_payment_id && (
                <div className="flex justify-between py-2 border-b border-white/10 print:border-gray-200">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-semibold text-foreground">{snapshot.provider_payment_id}</span>
                </div>
              )}
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Currency</span>
                <span className="font-semibold text-foreground">{snapshot.currency}</span>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="bg-primary text-primary-foreground">
                  <th className="text-left py-3 px-4 rounded-l-lg font-semibold">Description</th>
                  <th className="text-right py-3 px-4 rounded-r-lg font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.line_items.map((item, index) => (
                  <tr key={index} className="border-b border-white/10 print:border-gray-200">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{item.name}</div>
                      {item.description && (
                        <div className="text-sm text-muted-foreground">{item.description}</div>
                      )}
                    </td>
                    <td className="text-right py-3 px-4 font-semibold text-foreground">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="bg-white/5 print:bg-gray-50 rounded-xl p-5 mb-8">
            <div className="flex justify-between items-center text-xl font-bold text-foreground">
              <span>Total Amount</span>
              <span>{formatCurrency(snapshot.amount)}</span>
            </div>
          </div>

          {/* Notes */}
          {snapshot.notes && (
            <div className="bg-white/5 print:bg-gray-50 rounded-xl p-5 mb-8">
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Notes</h3>
              <p className="text-foreground">{snapshot.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="text-center text-muted-foreground pt-8 border-t border-white/10 print:border-gray-200">
            <p className="font-medium">Thank you for your purchase!</p>
            <p className="text-sm mt-2">This is an official receipt from Spryve</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Receipt;
