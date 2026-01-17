import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface UnsubscribeRequest {
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email }: UnsubscribeRequest = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Check if email is subscribed
    const { data: subscriber, error: checkError } = await supabase
      .from('newsletter_subscribers')
      .select('email')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle();

    if (checkError) {
      console.error("Error checking subscription:", checkError);
      throw checkError;
    }

    if (!subscriber) {
      return new Response(
        JSON.stringify({ error: "Email not found in subscribers" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Generate a secure random token
    const token = crypto.randomUUID();

    // Store the token in the database
    const { error: tokenError } = await supabase
      .from('unsubscribe_tokens')
      .insert({
        email: email.trim().toLowerCase(),
        token: token,
      });

    if (tokenError) {
      console.error("Error creating unsubscribe token:", tokenError);
      throw tokenError;
    }

    // Get the app URL from environment or construct it
    const appUrl = Deno.env.get("APP_URL") || "https://002acd1e-566c-4786-a133-a68450f73aa8.lovableproject.com";
    const confirmUrl = `${appUrl}/newsletter/unsubscribe/confirm?token=${token}`;

    // Send confirmation email
    const emailResponse = await resend.emails.send({
      from: "Ignitia <onboarding@resend.dev>",
      to: [email],
      subject: "Confirm Your Newsletter Unsubscription",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333; text-align: center;">Confirm Unsubscription</h1>
          <p style="color: #666; font-size: 16px;">
            We received a request to unsubscribe your email address from Ignitia's Newsletter.
          </p>
          <p style="color: #666; font-size: 16px;">
            If you made this request, please click the button below to confirm:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${confirmUrl}" 
               style="background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-glow))); 
                      color: white; 
                      padding: 12px 32px; 
                      text-decoration: none; 
                      border-radius: 8px; 
                      display: inline-block;
                      font-weight: 600;">
              Confirm Unsubscription
            </a>
          </div>
          <p style="color: #999; font-size: 14px;">
            If you didn't request this, you can safely ignore this email. Your subscription will remain active.
          </p>
          <p style="color: #999; font-size: 14px;">
            This link will expire in 24 hours.
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #999; font-size: 12px; text-align: center;">
            Ignitia - Empowering Entrepreneurs
          </p>
        </div>
      `,
    });

    console.log("Unsubscribe confirmation email sent:", emailResponse);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Confirmation email sent. Please check your inbox." 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-unsubscribe-confirmation function:", error);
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
