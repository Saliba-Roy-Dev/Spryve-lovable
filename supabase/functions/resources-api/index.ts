import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get the authorization header for authentication
    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        },
      )
    }

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        },
      )
    }

    const url = new URL(req.url)
    const type = url.searchParams.get('type')
    const industriesParam = url.searchParams.get('industries')

    // Use specific columns instead of SELECT *
    let query = supabaseClient
      .from('resources')
      .select('id, slug, title, external_url, kind, short_desc, logo_url, tags, is_public, created_at, industries')
      .order('created_at', { ascending: false })

    if (type && type !== 'all') {
      query = query.eq('kind', type)
    }

    // Filter by industries if provided (supports multi-select)
    if (industriesParam) {
      const industries = industriesParam.split(',').map(s => s.trim()).filter(Boolean)
      if (industries.length > 0) {
        query = query.overlaps('industries', industries)
      }
    }

    const { data: resources, error } = await query

    if (error) {
      throw error
    }

    return new Response(
      JSON.stringify({ resources }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})