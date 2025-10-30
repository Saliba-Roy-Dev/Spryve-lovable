import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AdminGuard from '@/routes/AdminGuard';
import PaymentEventsTable from '@/components/admin/PaymentEventsTable';
import PaymentStatsCards from '@/components/admin/PaymentStatsCards';

export default function AdminPaymentVerification() {
  return (
    <AdminGuard>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Payment Verification</h1>
            <p className="text-sm text-muted-foreground">Review and approve pending payment submissions</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Admin Home
            </Link>
          </Button>
        </div>

        <PaymentStatsCards />

        <Card className="rounded-2xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Pending Payment Events</CardTitle>
                <CardDescription>Review uploaded receipts and approve or reject payments</CardDescription>
              </div>
              <Link to="/admin/payment-verification/docs" className="text-sm text-primary hover:underline">
                View Workflow Guide
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <PaymentEventsTable />
          </CardContent>
        </Card>

        {/* Security Guidelines */}
        <Card className="rounded-2xl border-yellow-500/20 bg-yellow-500/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <CardTitle className="text-base">Verification Guidelines</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span>Verify receipt contains correct amount, currency, and transaction reference</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span>Check for duplicate submissions (system flags duplicates automatically)</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span>Confirm payer name matches billing information</span>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <span>Review suspicious patterns: rapid submissions, unusual amounts, or inconsistent details</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminGuard>
  );
}
