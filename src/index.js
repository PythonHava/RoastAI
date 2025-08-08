export default {
  async fetch(request, env) {
    // CORS headers
    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET'
    };

    try {
      // URL validation
      const url = new URL(request.url);
      const target = url.searchParams.get('url');
      
      if (!target) {
        return new Response(
          JSON.stringify({ error: 'Add ?url=https://example.com' }),
          { status: 400, headers }
        );
      }

      new URL(target); // Validate target URL

      // Fetch and clean content
      const html = await fetch(target, {
        headers: { 'User-Agent': 'RoastMyWebsiteBot/1.0' }
      }).then(res => res.text());

      const textContent = html
        .replace(/<script[^>]*>([\S\s]*?)<\/script>/gi, '')
        .replace(/<style[^>]*>([\S\s]*?)<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .substring(0, 10000);

      // Generate roast
      const { response } = await env.AI.run(
        '@cf/meta/llama-2-7b-chat-int8',
        {
          messages: [
            {
              role: "system",
              content: "You're a web design expert. Roast this website in 3 sentences. Focus on: 1) Design 2) Content 3) UX be as savage as possible all the while being witty, do not hesitate, be funny, dont act like a robot"
            },
            {
              role: "user",
              content: `Site content: ${textContent}`
            }
          ]
        }
      );

      return new Response(
        JSON.stringify({
          url: target,
          roast: response,
          timestamp: new Date().toISOString()
        }),
        { headers }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers }
      );
    }
  }
}