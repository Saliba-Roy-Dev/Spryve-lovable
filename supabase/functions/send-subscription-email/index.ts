import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import React from 'https://esm.sh/react@18.3.1';
import { renderAsync } from 'https://esm.sh/@react-email/render@0.0.12';
import { PaymentConfirmationEmail } from './_templates/payment-confirmation.tsx';
import { ExpiryReminderEmail } from './_templates/expiry-reminder.tsx';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentConfirmationRequest {
  type: 'payment-confirmation';
  email: string;
  userName: string;
  planName: string;
  amount: number;
  currency: string;
  expiryDate: string;
}

interface ExpiryReminderRequest {
  type: 'expiry-reminder';
  email: string;
  userName: string;
  planName: string;
  expiryDate: string;
  daysRemaining: number;
}

type EmailRequest = PaymentConfirmationRequest | ExpiryReminderRequest;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const request: EmailRequest = await req.json();
    const baseUrl = Deno.env.get("SUPABASE_URL")?.replace("/functions/v1", "") || "https://ignitia.com";

    let html: string;
    let subject: string;

    if (request.type === 'payment-confirmation') {
      html = await renderAsync(
        React.createElement(PaymentConfirmationEmail, {
          userName: request.userName,
          planName: request.planName,
          amount: request.amount,
          currency: request.currency,
          expiryDate: request.expiryDate,
          dashboardUrl: `${baseUrl}/dashboard`,
        })
      );
      subject = "Your Ignitia Subscription is Active! 🎉";
    } else {
      html = await renderAsync(
        React.createElement(ExpiryReminderEmail, {
          userName: request.userName,
          planName: request.planName,
          expiryDate: request.expiryDate,
          daysRemaining: request.daysRemaining,
          renewUrl: `${baseUrl}/subscription`,
        })
      );
      subject = `Your Ignitia subscription expires in ${request.daysRemaining} days`;
    }

    const { data, error } = await resend.emails.send({
      from: "Ignitia <onboarding@resend.dev>",
      to: [request.email],
      subject,
      html,
    });

    if (error) {
      console.error("Error sending email:", error);
      throw error;
    }

    console.log("Email sent successfully:", data);

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-subscription-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
