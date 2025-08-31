import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Verify the JWT token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get user role
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (roleError) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch user role' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const userRole = roleData.role;

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        // All authenticated users can GET
        try {
          const { data: items, error } = await supabase
            .from('items')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) throw error;

          return new Response(
            JSON.stringify({ items }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        } catch (error) {
          return new Response(
            JSON.stringify({ error: 'Failed to fetch items' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

      case 'POST':
        // Only admins can POST
        if (userRole !== 'admin') {
          return new Response(
            JSON.stringify({ error: 'Insufficient permissions. Admin role required.' }),
            { 
              status: 403, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        try {
          const body = await req.json();
          const { name, description } = body;

          if (!name) {
            return new Response(
              JSON.stringify({ error: 'Name is required' }),
              { 
                status: 400, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            );
          }

          const { data: item, error } = await supabase
            .from('items')
            .insert([
              {
                name,
                description: description || null,
                created_by: user.id,
              },
            ])
            .select()
            .single();

          if (error) throw error;

          return new Response(
            JSON.stringify({ item }),
            { 
              status: 201,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        } catch (error) {
          return new Response(
            JSON.stringify({ error: 'Failed to create item' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

      case 'PATCH':
        // Only admins can PATCH
        if (userRole !== 'admin') {
          return new Response(
            JSON.stringify({ error: 'Insufficient permissions. Admin role required.' }),
            { 
              status: 403, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        try {
          const url = new URL(req.url);
          const itemId = url.searchParams.get('id');
          
          if (!itemId) {
            return new Response(
              JSON.stringify({ error: 'Item ID is required' }),
              { 
                status: 400, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            );
          }

          const body = await req.json();
          const { name, description } = body;

          const updateData: any = {};
          if (name !== undefined) updateData.name = name;
          if (description !== undefined) updateData.description = description;

          const { data: item, error } = await supabase
            .from('items')
            .update(updateData)
            .eq('id', itemId)
            .select()
            .single();

          if (error) throw error;

          return new Response(
            JSON.stringify({ item }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        } catch (error) {
          return new Response(
            JSON.stringify({ error: 'Failed to update item' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

      case 'DELETE':
        // Only admins can DELETE
        if (userRole !== 'admin') {
          return new Response(
            JSON.stringify({ error: 'Insufficient permissions. Admin role required.' }),
            { 
              status: 403, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        try {
          const url = new URL(req.url);
          const itemId = url.searchParams.get('id');
          
          if (!itemId) {
            return new Response(
              JSON.stringify({ error: 'Item ID is required' }),
              { 
                status: 400, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            );
          }

          const { error } = await supabase
            .from('items')
            .delete()
            .eq('id', itemId);

          if (error) throw error;

          return new Response(
            JSON.stringify({ message: 'Item deleted successfully' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        } catch (error) {
          return new Response(
            JSON.stringify({ error: 'Failed to delete item' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { 
            status: 405, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
    }
  } catch (error) {
    console.error('Error in items-api function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});