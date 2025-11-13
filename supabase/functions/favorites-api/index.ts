import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) {
      throw new Error('Not authenticated')
    }

    if (req.method === 'POST') {
      const { resourceId, programId } = await req.json()
      
      if (!resourceId && !programId) {
        return new Response(
          JSON.stringify({ error: 'Either resourceId or programId must be provided' }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          },
        )
      }

      const insertData: any = { user_id: user.id }
      if (resourceId) insertData.resource_id = resourceId
      if (programId) insertData.program_id = programId
      
      const { data, error } = await supabaseClient
        .from('favorites')
        .insert(insertData)
        .select()

      if (error) {
        throw error
      }

      return new Response(
        JSON.stringify({ favorite: data[0] }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 201,
        },
      )
    }

    if (req.method === 'DELETE') {
      const url = new URL(req.url)
      const pathParts = url.pathname.split('/')
      const id = pathParts.pop()
      const type = url.searchParams.get('type') // 'resource' or 'program'

      if (!type || (type !== 'resource' && type !== 'program')) {
        return new Response(
          JSON.stringify({ error: 'Type parameter must be "resource" or "program"' }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          },
        )
      }

      const columnName = type === 'resource' ? 'resource_id' : 'program_id'
      
      const { error } = await supabaseClient
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq(columnName, id)

      if (error) {
        throw error
      }

      return new Response(
        JSON.stringify({ success: true }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        },
      )
    }

    if (req.method === 'GET') {
      const url = new URL(req.url)
      const withDetails = url.searchParams.get('details') === 'true'

      if (withDetails) {
        // Return full favorite details with resource/program info
        const { data: favorites, error } = await supabaseClient
          .from('favorites')
          .select(`
            id,
            resource_id,
            program_id,
            resources (id, title, short_desc, logo_url, external_url, slug),
            programs (id, title, short_desc, logo_url, external_url, slug)
          `)
          .eq('user_id', user.id)

        if (error) {
          throw error
        }

        const unifiedFavorites: any[] = []
        favorites?.forEach(fav => {
          if (fav.resource_id && fav.resources) {
            const resource = Array.isArray(fav.resources) ? fav.resources[0] : fav.resources
            unifiedFavorites.push({
              id: resource.id,
              type: 'resource',
              title: resource.title,
              shortDesc: resource.short_desc,
              logoUrl: resource.logo_url,
              externalUrl: resource.external_url,
              slug: resource.slug
            })
          }
          
          if (fav.program_id && fav.programs) {
            const program = Array.isArray(fav.programs) ? fav.programs[0] : fav.programs
            unifiedFavorites.push({
              id: program.id,
              type: 'program',
              title: program.title,
              shortDesc: program.short_desc,
              logoUrl: program.logo_url,
              externalUrl: program.external_url,
              slug: program.slug
            })
          }
        })

        return new Response(
          JSON.stringify({ favorites: unifiedFavorites }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          },
        )
      } else {
        // Return just favorite IDs
        const { data: favorites, error } = await supabaseClient
          .from('favorites')
          .select('resource_id, program_id')
          .eq('user_id', user.id)

        if (error) {
          throw error
        }

        const favoriteIds: string[] = []
        favorites?.forEach(fav => {
          if (fav.resource_id) favoriteIds.push(fav.resource_id)
          if (fav.program_id) favoriteIds.push(fav.program_id)
        })

        return new Response(
          JSON.stringify({ favoriteIds }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          },
        )
      }
    }

    throw new Error('Method not allowed')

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