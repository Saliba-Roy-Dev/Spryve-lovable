import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@3.5.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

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

    const emailResponse = await resend.emails.send({
      from: "Ignitia Support <info@ignitiaglobal.com>",
      to: ["info@ignitiaglobal.com"],
      reply_to: email,
      subject: emailSubject,
      html: emailBody,
    });

    console.log("Contact email sent successfully:", emailResponse);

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