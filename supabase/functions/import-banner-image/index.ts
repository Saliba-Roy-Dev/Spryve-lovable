import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ImportImageRequest {
  url: string;
  path: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { url, path }: ImportImageRequest = await req.json();

    console.log(`Importing image from: ${url} to path: ${path}`);

    // Fetch the image from the URL
    let imageResponse: Response;
    try {
      imageResponse = await fetch(url);
    } catch (error) {
      console.error('Failed to fetch image:', error);
      return new Response(
        JSON.stringify({ 
          ok: false, 
          error: 'Failed to fetch image from URL. Please check the URL is valid and accessible.' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    if (!imageResponse.ok) {
      console.error(`Image fetch failed with status: ${imageResponse.status}`);
      return new Response(
        JSON.stringify({ 
          ok: false, 
          error: `Failed to fetch image: ${imageResponse.statusText}` 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Check content type
    const contentType = imageResponse.headers.get('content-type');
    console.log(`Content-Type: ${contentType}`);
    
    if (!contentType || !contentType.startsWith('image/')) {
      // If it's HTML, it might be a Google Photos page or similar
      if (contentType?.includes('text/html')) {
        return new Response(
          JSON.stringify({ 
            ok: false, 
            error: 'The URL points to a webpage, not a direct image. Please use a direct image URL or download and upload the file instead.' 
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        );
      }
      
      return new Response(
        JSON.stringify({ 
          ok: false, 
          error: `Invalid content type: ${contentType}. Expected an image.` 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Get the image data as array buffer
    const imageData = await imageResponse.arrayBuffer();
    console.log(`Image size: ${imageData.byteLength} bytes`);

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('banners')
      .upload(path, imageData, {
        contentType: contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return new Response(
        JSON.stringify({ 
          ok: false, 
          error: `Failed to upload image: ${uploadError.message}` 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    console.log('Upload successful:', uploadData);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('banners')
      .getPublicUrl(path);

    const publicUrl = urlData.publicUrl;
    console.log(`Public URL: ${publicUrl}`);

    return new Response(
      JSON.stringify({ 
        ok: true, 
        publicUrl 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ 
        ok: false, 
        error: error instanceof Error ? error.message : 'An unexpected error occurred' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
