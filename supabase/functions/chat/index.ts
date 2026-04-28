import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function buildReply(userText: string) {
  const query = String(userText || "").toLowerCase().trim();

  if (!query) {
    return "Напишите артиста, жанр или настроение, и помощник соберёт короткую подборку.";
  }

  if (query.includes("привет") || query.includes("здрав")) {
    return "Привет! Напишите артиста, настроение или слово \"клипы\", и я соберу точную подборку.";
  }

  if (query.includes("клип")) {
    return "Для клипов лучше всего указывать артиста сразу, например: \"клипы Rihanna\" или \"клипы Егор Крид\".";
  }

  if (query.includes("вечер") || query.includes("ноч")) {
    return "Для вечера попробуйте мягкий поп и R&B, а если нужен более спокойный поток, уточните: романтика, фокус или ночная дорога.";
  }

  return "Помощник работает локально внутри платформы. Напишите артиста, жанр или настроение, и я предложу точные треки и клипы.";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const lastMessage = Array.isArray(messages) ? messages[messages.length - 1]?.content ?? "" : "";
    const reply = buildReply(lastMessage);
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ choices: [{ delta: { content: reply } }] })}\n\n`,
          ),
        );
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
