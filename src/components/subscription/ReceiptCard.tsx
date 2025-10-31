import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Mail, CheckCircle } from 'lucide-react';
import { Receipt } from '@/hooks/useReceipt';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';

interface ReceiptCardProps {
  receipt: Receipt;
}

function formatMoney(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export default function ReceiptCard({ receipt }: ReceiptCardProps) {
  const [emailSending, setEmailSending] = useState(false);

  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) return;

    // Use React's text rendering - no innerHTML injection
    const receiptId = escapeHtml(receipt.id);
    const txnId = escapeHtml(receipt.provider_txn_id);
    const planName = escapeHtml(receipt.plan_name);
    const provider = escapeHtml(receipt.provider);
    const interval = receipt.interval ? escapeHtml(receipt.interval) : '';
    const paidAt = escapeHtml(formatDateTime(receipt.paid_at));
    const periodStart = receipt.period_start ? escapeHtml(formatDate(receipt.period_start)) : '';
    const periodEnd = receipt.period_end ? escapeHtml(formatDate(receipt.period_end)) : '';
    const amount = escapeHtml(formatMoney(receipt.amount_cents, receipt.currency));
    const paymentBrand = receipt.payment_brand ? escapeHtml(receipt.payment_brand) : '';
    const paymentLast4 = receipt.payment_last4 ? escapeHtml(receipt.payment_last4) : '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - ${receiptId}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { margin: 0; font-size: 24px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
          .item { padding: 12px 0; border-bottom: 1px solid #ddd; }
          .label { color: #666; font-size: 14px; display: block; margin-bottom: 4px; }
          .value { font-weight: 600; color: #000; font-size: 14px; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #333; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Payment Receipt</h1>
        </div>
        <div class="grid">
          <div class="item">
            <span class="label">Receipt No.</span>
            <div class="value">${receiptId}</div>
          </div>
          <div class="item">
            <span class="label">Transaction</span>
            <div class="value">${txnId}</div>
          </div>
          <div class="item">
            <span class="label">Plan</span>
            <div class="value">${planName}${interval ? ` (${interval})` : ''}</div>
          </div>
          <div class="item">
            <span class="label">Amount</span>
            <div class="value">${amount}</div>
          </div>
          <div class="item">
            <span class="label">Paid at</span>
            <div class="value">${paidAt}</div>
          </div>
          ${periodStart && periodEnd ? `
          <div class="item">
            <span class="label">Billing period</span>
            <div class="value">${periodStart} → ${periodEnd}</div>
          </div>
          ` : ''}
          ${paymentBrand || paymentLast4 ? `
          <div class="item">
            <span class="label">Payment method</span>
            <div class="value">${paymentBrand} ${paymentLast4 ? `•••• ${paymentLast4}` : ''}</div>
          </div>
          ` : ''}
          <div class="item">
            <span class="label">Provider</span>
            <div class="value">${provider}</div>
          </div>
        </div>
        <div class="footer">
          <p>This is an official payment receipt</p>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
  };

  const handleEmail = async () => {
    try {
      setEmailSending(true);
      const response = await supabase.functions.invoke(`receipts-api/receipts/email?id=${receipt.id}`, {
        method: 'POST',
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      toast({
        title: 'Email sent',
        description: 'Receipt has been sent to your inbox.',
      });
    } catch (error: any) {
      toast({
        title: 'Failed to send email',
        description: error.message || 'Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Banner */}
      <div className="rounded-2xl border bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-primary/20 p-3">
            <CheckCircle className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Payment Successful</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Thank you! Your subscription is now active. A copy of your receipt is shown below.
            </p>
          </div>
        </div>
      </div>

      {/* Receipt Card */}
      <Card className="rounded-2xl border bg-card/60">
        <CardHeader>
          <CardTitle className="text-xl">Receipt</CardTitle>
          <CardDescription>Payment confirmation and details</CardDescription>
        </CardHeader>

        <CardContent id="print-area">
          <div className="space-y-3 text-sm">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <span className="text-muted-foreground block mb-1">Receipt No.</span>
                <div className="font-medium font-mono text-xs break-all">{receipt.id}</div>
              </div>
              <div>
                <span className="text-muted-foreground block mb-1">Transaction</span>
                <div className="font-medium">{receipt.provider_txn_id}</div>
              </div>
              <div>
                <span className="text-muted-foreground block mb-1">Plan</span>
                <div className="font-medium">
                  {receipt.plan_name}
                  {receipt.interval && ` (${receipt.interval})`}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground block mb-1">Amount</span>
                <div className="font-medium text-lg">
                  {formatMoney(receipt.amount_cents, receipt.currency)}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground block mb-1">Paid at</span>
                <div className="font-medium">{formatDateTime(receipt.paid_at)}</div>
              </div>
              {receipt.period_start && receipt.period_end && (
                <div>
                  <span className="text-muted-foreground block mb-1">Billing period</span>
                  <div className="font-medium">
                    {formatDate(receipt.period_start)} → {formatDate(receipt.period_end)}
                  </div>
                </div>
              )}
              {(receipt.payment_brand || receipt.payment_last4) && (
                <div>
                  <span className="text-muted-foreground block mb-1">Payment method</span>
                  <div className="font-medium">
                    {[receipt.payment_brand, receipt.payment_last4 && `•••• ${receipt.payment_last4}`]
                      .filter(Boolean)
                      .join(' ')}
                  </div>
                </div>
              )}
              <div>
                <span className="text-muted-foreground block mb-1">Provider</span>
                <div className="font-medium capitalize">{receipt.provider}</div>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-3 no-print">
          <Button variant="outline" onClick={handlePrint} className="w-full sm:w-auto">
            <Printer className="mr-2 h-4 w-4" />
            Print receipt
          </Button>
          <Button
            onClick={handleEmail}
            disabled={emailSending}
            className="w-full sm:w-auto bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg"
          >
            <Mail className="mr-2 h-4 w-4" />
            {emailSending ? 'Sending...' : 'Email me a copy'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
