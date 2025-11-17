import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UpdateStatusRequest {
  payment_id: string;
  new_status: string;
  reason?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Verify admin user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Check if user is super admin (only super admins can update payment status)
    const { data: adminData } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (!adminData) {
      throw new Error('User is not an admin');
    }

    if (adminData.role !== 'super_admin') {
      throw new Error('Only super admins can update payment status');
    }

    const { payment_id, new_status, reason }: UpdateStatusRequest = await req.json();

    if (!payment_id || !new_status) {
      return new Response(
        JSON.stringify({ error: 'Missing payment_id or new_status' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get current payment
    const { data: payment, error: fetchError } = await supabase
      .from('payments_purpl')
      .select('*')
      .eq('id', payment_id)
      .single();

    if (fetchError || !payment) {
      throw new Error('Payment not found');
    }

    const old_status = payment.status;

    // Update payment status
    const { error: updateError } = await supabase
      .from('payments_purpl')
      .update({ 
        status: new_status,
        updated_at: new Date().toISOString()
      })
      .eq('id', payment_id);

    if (updateError) {
      throw updateError;
    }

    // Log the action in activity_log
    const { error: logError } = await supabase
      .from('activity_log')
      .insert({
        actor: user.id,
        action: 'update_payment_status',
        subject_type: 'payments_purpl',
        subject_id: payment_id,
        metadata: {
          old_status,
          new_status,
          reason: reason || null,
          order_id: payment.order_id,
          user_id: payment.user_id,
          plan_key: payment.plan_key,
          amount_cents: payment.amount_cents
        }
      });

    if (logError) {
      console.error('Failed to log activity:', logError);
      // Don't fail the request if logging fails
    }

    console.log('Payment status updated:', {
      payment_id,
      old_status,
      new_status,
      updated_by: user.id
    });

    return new Response(
      JSON.stringify({ 
        success: true,
        old_status,
        new_status
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error updating payment status:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
