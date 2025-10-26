import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@3.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Supabase client for database operations
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// HTML escape function to prevent XSS
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

interface ContactRequest {
  name: string;
  email: string;
  subject?: string;
  message: string;
  company?: string; // honeypot field
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method not allowed" }),
      {
        status: 405,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }

  try {
    const { name, email, subject, message, company }: ContactRequest = await req.json();

    // Anti-spam: honeypot check
    if (company) {
      console.log("Spam detected: honeypot field filled");
      return new Response(
        JSON.stringify({ ok: false, error: "Spam detected" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Validation
    if (!name || name.trim().length < 2) {
      return new Response(
        JSON.stringify({ ok: false, error: "Name must be at least 2 characters" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    if (!email || !email.includes("@")) {
      return new Response(
        JSON.stringify({ ok: false, error: "Valid email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    if (!message || message.trim().length < 10 || message.trim().length > 2000) {
      return new Response(
        JSON.stringify({ ok: false, error: "Message must be between 10 and 2000 characters" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const userAgent = req.headers.get("user-agent") || "Unknown";
    const timestamp = new Date().toISOString();
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || 
                     req.headers.get("x-real-ip") || 
                     null;

    const emailSubject = `New Contact from ${escapeHtml(name)}${subject ? ` - ${escapeHtml(subject)}` : " - No subject"}`;
    const emailBody = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      ${subject ? `<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>` : ""}
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      <hr>
      <p><small>Submitted at: ${timestamp}</small></p>
      <p><small>User Agent: ${escapeHtml(userAgent)}</small></p>
    `;

    // Store in database for admin backup (fire-and-forget)
    const dbInsert = supabase
      .from("contact_messages")
      .insert({
        name,
        email,
        subject: subject || null,
        message,
        source: "web:contact",
        user_agent: userAgent,
        ip: clientIp,
      })
      .then(({ error }) => {
        if (error) {
          console.error("Failed to store contact message in DB:", error);
        } else {
          console.log("Contact message stored in database");
        }
      });

    // Send email
    const emailSend = resend.emails.send({
      from: "Ignitia Support <info@ignitiaglobal.com>",
      to: ["info@ignitiaglobal.com"],
      reply_to: email,
      subject: emailSubject,
      html: emailBody,
    });

    // Run both in parallel, don't fail if DB insert fails
    const [emailResult] = await Promise.allSettled([emailSend, dbInsert]);
    
    if (emailResult.status === "rejected") {
      throw new Error("Failed to send email");
    }

    console.log("Contact email sent successfully:", emailResult.value);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in contact function:", error);
    return new Response(
      JSON.stringify({ ok: false, error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);