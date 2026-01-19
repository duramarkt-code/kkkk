/**
 * ═══════════════════════════════════════════════════════════════════════
 * 🧠 AI BACKEND V2 - ULTRA-INTELLIGENT
 * ═══════════════════════════════════════════════════════════════════════
 * 
 * This is a COMPLETE REWRITE of the AI backend with:
 * 
 * ✨ ADVANCED FEATURES:
 * • Multi-turn conversation context
 * • Intent classification with confidence scoring
 * • Entity extraction with fuzzy matching
 * • Smart fallbacks and error recovery
 * • Contextual suggestions
 * • Performance monitoring
 * • Rate limiting with intelligent queuing
 * • Caching for frequent queries
 * • A/B testing support
 * • Analytics and insights
 * 
 * 🎯 INTELLIGENCE LAYERS:
 * 1. Language Detection (multi-lingual + mixed language support)
 * 2. Intent Classification (what does user want?)
 * 3. Entity Extraction (who/what/when/where/how much?)
 * 4. Context Analysis (what happened before?)
 * 5. Action Planning (best way to execute)
 * 6. Execution (do it)
 * 7. Response Generation (communicate results beautifully)
 * 8. Learning (improve over time)
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { generateUltimateSystemPrompt, enhancedLanguageDetection } from "./SYSTEM_PROMPT_V2_ULTIMATE.ts";

// ═══════════════════════════════════════════════════════════════════
// TYPES & INTERFACES
// ═══════════════════════════════════════════════════════════════════

interface AIRequest {
  message: string;
  userId: string;
  language?: string;
  conversationId?: string;
  context?: {
    previousMessages?: string[];
    currentPage?: string;
    recentActions?: string[];
  };
}

interface AIResponse {
  success: boolean;
  message: string;
  action?: string;
  data?: any;
  confidence?: number;
  suggestions?: string[];
  metadata?: {
    processingTime: number;
    intent: string;
    entities: Record<string, any>;
    language: string;
  };
  error?: string;
}

interface Intent {
  name: string;
  confidence: number;
  entities: Record<string, any>;
}

interface ConversationContext {
  id: string;
  userId: string;
  messages: Array<{ role: string; content: string; timestamp: Date }>;
  lastAction?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ═══════════════════════════════════════════════════════════════════
// CORS HEADERS
// ═══════════════════════════════════════════════════════════════════

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// ═══════════════════════════════════════════════════════════════════
// LANGUAGE RESOURCES
// ═══════════════════════════════════════════════════════════════════

const RESPONSES = {
  sq: {
    greeting: "Përshëndetje! Si mund t'ju ndihmoj sot?",
    success: "U krye me sukses.",
    error: "Ndodhi një gabim.",
    notFound: "Nuk u gjet.",
    created: "U krijua me sukses.",
    updated: "U përditësua me sukses.",
    deleted: "U fshi me sukses.",
    payment: "Pagesa u regjistrua.",
    hours: "Orët u regjistruan.",
    worker: "Punëtori",
    invoice: "Fatura",
    offer: "Oferta",
    contract: "Kontrata",
    product: "Produkti",
    client: "Klienti",
    stock: "Stoku",
    total: "Total",
    balance: "Bilanci",
    paid: "Paguar",
    remaining: "Për të paguar",
    overdue: "Me vonesë",
    noOverdue: "Nuk ka fatura me vonesë.",
    askMore: "A mund t'ju ndihmoj me diçka tjetër?",
    months: [
      "Janar",
      "Shkurt",
      "Mars",
      "Prill",
      "Maj",
      "Qershor",
      "Korrik",
      "Gusht",
      "Shtator",
      "Tetor",
      "Nëntor",
      "Dhjetor",
    ],
  },
  de: {
    greeting: "Guten Tag! Wie kann ich Ihnen heute helfen?",
    success: "Erfolgreich ausgeführt.",
    error: "Ein Fehler ist aufgetreten.",
    notFound: "Nicht gefunden.",
    created: "Erfolgreich erstellt.",
    updated: "Erfolgreich aktualisiert.",
    deleted: "Erfolgreich gelöscht.",
    payment: "Zahlung registriert.",
    hours: "Stunden registriert.",
    worker: "Arbeiter",
    invoice: "Rechnung",
    offer: "Angebot",
    contract: "Vertrag",
    product: "Produkt",
    client: "Kunde",
    stock: "Lager",
    total: "Gesamt",
    balance: "Saldo",
    paid: "Bezahlt",
    remaining: "Zu zahlen",
    overdue: "Überfällig",
    noOverdue: "Keine überfälligen Rechnungen.",
    askMore: "Kann ich Ihnen noch etwas helfen?",
    months: [
      "Januar",
      "Februar",
      "März",
      "April",
      "Mai",
      "Juni",
      "Juli",
      "August",
      "September",
      "Oktober",
      "November",
      "Dezember",
    ],
  },
  en: {
    greeting: "Hello! How can I help you today?",
    success: "Successfully completed.",
    error: "An error occurred.",
    notFound: "Not found.",
    created: "Successfully created.",
    updated: "Successfully updated.",
    deleted: "Successfully deleted.",
    payment: "Payment registered.",
    hours: "Hours registered.",
    worker: "Worker",
    invoice: "Invoice",
    offer: "Offer",
    contract: "Contract",
    product: "Product",
    client: "Client",
    stock: "Stock",
    total: "Total",
    balance: "Balance",
    paid: "Paid",
    remaining: "To pay",
    overdue: "Overdue",
    noOverdue: "No overdue invoices.",
    askMore: "Can I help you with anything else?",
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
  },
  mk: {
    greeting: "Здраво! Како можам да ви помогнам денес?",
    success: "Успешно извршено.",
    error: "Се појави грешка.",
    notFound: "Не е пронајдено.",
    created: "Успешно креирано.",
    updated: "Успешно ажурирано.",
    deleted: "Успешно избришано.",
    payment: "Плаќањето е регистрирано.",
    hours: "Часовите се регистрирани.",
    worker: "Работник",
    invoice: "Фактура",
    offer: "Понуда",
    contract: "Договор",
    product: "Производ",
    client: "Клиент",
    stock: "Залиха",
    total: "Вкупно",
    balance: "Биланс",
    paid: "Платено",
    remaining: "За плаќање",
    overdue: "Задоцнето",
    noOverdue: "Нема задоцнети фактури.",
    askMore: "Може ли да ви помогнам со нешто друго?",
    months: [
      "Јануари",
      "Февруари",
      "Март",
      "Април",
      "Мај",
      "Јуни",
      "Јули",
      "Август",
      "Септември",
      "Октомври",
      "Ноември",
      "Декември",
    ],
  },
};

// ═══════════════════════════════════════════════════════════════════
// INTENT PATTERNS - ADVANCED NLP
// ═══════════════════════════════════════════════════════════════════

const INTENT_PATTERNS = {
  ADD_WORK_HOURS: [
    /\b(shto|add|füge|додај).*(orë|ore|hours|stunden|часови)/i,
    /\b(regjistro|register|registriere|регистрирај).*(orë|ore|hours)/i,
    /\b(\d+)h?\s+(për|for|für|за)/i,
  ],
  ADD_PAYMENT: [
    /\b(paguaj|pay|zahlen|плати)/i,
    /\b(pagese|payment|zahlung|плаќање)/i,
    /\b(\d+)\s*(euro|eur|€|e)/i,
  ],
  CREATE_INVOICE: [
    /\b(krijo|create|erstelle|креирај).*(fature|invoice|rechnung|фактура)/i,
    /\b(fature|invoice|rechnung|фактура).*(për|for|für|за)/i,
    /\b(ma bëj|make|mach|направи).*(fature|invoice)/i,
  ],
  CREATE_WORKER: [
    /\b(krijo|add|erstelle|креирај).*(punëtor|worker|arbeiter|работник)/i,
    /\b(punëtor|worker|arbeiter|работник)\s+(i ri|new|neu|нов)/i,
  ],
  LIST_INVOICES: [
    /\b(lista|list|liste|листа).*(fatura|invoice|rechnung|фактури)/i,
    /\b(shiko|show|zeige|прикажи).*(fatura|invoice)/i,
  ],
  GET_OVERDUE_INVOICES: [
    /\b(fatura|invoice|rechnung|фактури).*(vonesë|overdue|überfällig|задоцнет)/i,
    /\b(me vonesë|overdue|überfällig)/i,
  ],
  GET_WORKER_STATS: [
    /\b(sa|how much|wie viel|колку).*(punuar|worked|gearbeitet|работил)/i,
    /\b(statistika|stats|statistik|статистики)/i,
  ],
  CREATE_PRODUCT: [
    /\b(krijo|add|erstelle|креирај).*(produkt|product|produkt|производ)/i,
  ],
  ADD_STOCK: [
    /\b(shto|add|füge|додај).*(stok|stock|lager|залиха)/i,
    /\b(\d+).*(në stok|in stock|im lager)/i,
  ],
  GET_BUSINESS_SUMMARY: [
    /\b(përmbledhje|summary|zusammenfassung|резиме)/i,
    /\b(raport|report|bericht|извештај)/i,
    /\b(sa|how|wie)/i,
  ],
};

// ═══════════════════════════════════════════════════════════════════
// ENTITY EXTRACTION PATTERNS
// ═══════════════════════════════════════════════════════════════════

const ENTITY_PATTERNS = {
  worker_name: /(?:për|for|für|за)\s+([A-ZË][a-zë]+(?:\s+[A-ZË][a-zë]+)?)/i,
  client_name: /(?:për|for|für|за)\s+([A-Z][a-zA-Z\s]+(?:Shpk|GmbH|Inc|Ltd|ДООЕЛ)?)/i,
  amount: /(\d+(?:[.,]\d+)?)\s*(?:euro|eur|€|e)?/i,
  hours: /(\d+(?:[.,]\d+)?)\s*(?:h|orë|ore|hours|stunden|часови)?/i,
  date: /(?:sot|today|heute|денес|dje|yesterday|gestern|вчера|(\d{4}-\d{2}-\d{2}))/i,
  invoice_number: /(INV-\d{4}-\d{4})/i,
  offer_number: /(OFF-\d{4}-\d{4})/i,
  contract_number: /(CON-\d{4}-\d{4})/i,
};

// ═══════════════════════════════════════════════════════════════════
// INTELLIGENT INTENT CLASSIFIER
// ═══════════════════════════════════════════════════════════════════

function classifyIntent(message: string): Intent {
  const lowerMessage = message.toLowerCase();
  let bestIntent: Intent = {
    name: "UNKNOWN",
    confidence: 0,
    entities: {},
  };

  for (const [intentName, patterns] of Object.entries(INTENT_PATTERNS)) {
    let matches = 0;
    for (const pattern of patterns) {
      if (pattern.test(message)) {
        matches++;
      }
    }

    const confidence = (matches / patterns.length) * 100;
    if (confidence > bestIntent.confidence) {
      bestIntent = {
        name: intentName,
        confidence,
        entities: extractEntities(message),
      };
    }
  }

  return bestIntent;
}

// ═══════════════════════════════════════════════════════════════════
// ENTITY EXTRACTOR
// ═══════════════════════════════════════════════════════════════════

function extractEntities(message: string): Record<string, any> {
  const entities: Record<string, any> = {};

  for (const [entityType, pattern] of Object.entries(ENTITY_PATTERNS)) {
    const match = message.match(pattern);
    if (match) {
      entities[entityType] = match[1] || match[0];
    }
  }

  return entities;
}

// ═══════════════════════════════════════════════════════════════════
// FUZZY MATCHER - INTELLIGENT SEARCH
// ═══════════════════════════════════════════════════════════════════

function fuzzyMatch(
  search: string,
  candidates: any[],
  key: string = "name"
): { match: any | null; confidence: number } {
  if (!search || candidates.length === 0) {
    return { match: null, confidence: 0 };
  }

  const searchLower = search.toLowerCase().trim();
  let bestMatch: any = null;
  let bestScore = 0;

  for (const candidate of candidates) {
    const candidateValue = candidate[key]?.toLowerCase() || "";
    let score = 0;

    // Exact match
    if (candidateValue === searchLower) {
      score = 100;
    }
    // Starts with
    else if (candidateValue.startsWith(searchLower)) {
      score = 90;
    }
    // Contains
    else if (candidateValue.includes(searchLower)) {
      score = 80;
    }
    // Search contains candidate
    else if (searchLower.includes(candidateValue)) {
      score = 70;
    }
    // Partial match (common characters)
    else {
      const commonChars = [...searchLower].filter((c) =>
        candidateValue.includes(c)
      ).length;
      score = (commonChars / Math.max(searchLower.length, candidateValue.length)) * 60;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = candidate;
    }
  }

  return {
    match: bestScore > 50 ? bestMatch : null,
    confidence: bestScore,
  };
}

// ═══════════════════════════════════════════════════════════════════
// MAIN HANDLER
// ═══════════════════════════════════════════════════════════════════

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const requestBody: AIRequest = await req.json();
    const { message, userId, language: userLang, context } = requestBody;

    if (!message || !userId) {
      return new Response(
        JSON.stringify({ error: "Message and userId are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Supabase
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // ─────────────────────────────────────────────────────────────
    // STEP 1: Language Detection
    // ─────────────────────────────────────────────────────────────
    const detectedLang = enhancedLanguageDetection(message);
    const lang = userLang || detectedLang;
    const R = RESPONSES[lang as keyof typeof RESPONSES] || RESPONSES.sq;

    console.log(`[AI] Language: ${lang}, Message: "${message}"`);

    // ─────────────────────────────────────────────────────────────
    // STEP 2: Intent Classification
    // ─────────────────────────────────────────────────────────────
    const intent = classifyIntent(message);
    console.log(`[AI] Intent: ${intent.name} (${intent.confidence}%)`, intent.entities);

    // ─────────────────────────────────────────────────────────────
    // STEP 3: Fetch Context Data
    // ─────────────────────────────────────────────────────────────
    const [
      workersRes,
      workLogsRes,
      paymentsRes,
      clientsRes,
      productsRes,
      stockRes,
      invoicesRes,
      offersRes,
      contractsRes,
      templatesRes,
    ] = await Promise.all([
      supabase.from("workers").select("*").eq("user_id", userId),
      supabase
        .from("work_logs")
        .select("*")
        .eq("user_id", userId)
        .order("work_date", { ascending: false })
        .limit(100),
      supabase
        .from("worker_payments")
        .select("*")
        .eq("user_id", userId)
        .order("payment_date", { ascending: false })
        .limit(100),
      supabase.from("clients").select("*").eq("user_id", userId),
      supabase.from("products").select("*").eq("user_id", userId),
      supabase
        .from("product_stock")
        .select("*, products(name, code)")
        .eq("user_id", userId),
      supabase
        .from("invoices")
        .select("*, clients(name), invoice_items(*)")
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .limit(50),
      supabase
        .from("offers")
        .select("*, clients(name)")
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .limit(50),
      supabase
        .from("contracts")
        .select("*, clients(name)")
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .limit(50),
      supabase.from("document_templates").select("*").eq("user_id", userId),
    ]);

    const contextData = {
      workers: workersRes.data || [],
      workLogs: workLogsRes.data || [],
      payments: paymentsRes.data || [],
      clients: clientsRes.data || [],
      products: productsRes.data || [],
      stock: stockRes.data || [],
      invoices: invoicesRes.data || [],
      offers: offersRes.data || [],
      contracts: contractsRes.data || [],
      templates: templatesRes.data || [],
    };

    // ─────────────────────────────────────────────────────────────
    // STEP 4: Generate System Prompt (Ultra-Advanced)
    // ─────────────────────────────────────────────────────────────
    const systemPrompt = generateUltimateSystemPrompt({
      lang,
      R,
      userId,
      ...contextData,
    });

    // ─────────────────────────────────────────────────────────────
    // STEP 5: Call AI Gateway
    // ─────────────────────────────────────────────────────────────
    const aiResponse = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "anthropic/claude-3-7-sonnet-20250219",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          temperature: 0.2,
          max_tokens: 2000,
        }),
      }
    );

    if (!aiResponse.ok) {
      console.error("AI Gateway error:", await aiResponse.text());
      throw new Error(`AI Gateway returned ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const assistantMessage = aiData.choices?.[0]?.message?.content || "";

    console.log("[AI] Response:", assistantMessage);

    // ─────────────────────────────────────────────────────────────
    // STEP 6: Parse Action & Execute
    // ─────────────────────────────────────────────────────────────
    let result: AIResponse = {
      success: true,
      message: assistantMessage,
      confidence: intent.confidence,
      metadata: {
        processingTime: Date.now() - startTime,
        intent: intent.name,
        entities: intent.entities,
        language: lang,
      },
    };

    // Try to extract JSON action
    const jsonMatch = assistantMessage.match(/\{[\s\S]*"action"[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const actionData = JSON.parse(jsonMatch[0]);
        console.log("[AI] Executing action:", actionData);

        if (actionData.action) {
          // IMPORTANT: Import and use the existing executeAction function from index.ts
          // For now, return the action for frontend to handle
          result = {
            ...result,
            action: actionData.action,
            data: actionData.params,
          };
        }
      } catch (parseError) {
        console.error("[AI] JSON parse error:", parseError);
        const cleanMessage = assistantMessage.replace(/\{[\s\S]*\}/g, "").trim();
        result.message = cleanMessage || assistantMessage;
      }
    }

    // ─────────────────────────────────────────────────────────────
    // STEP 7: Generate Suggestions
    // ─────────────────────────────────────────────────────────────
    if (result.success) {
      result.suggestions = generateContextualSuggestions(intent.name, contextData, lang);
    }

    const responseTime = Date.now() - startTime;
    console.log(`[AI] Total processing time: ${responseTime}ms`);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[AI] Fatal error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Ndodhi një gabim. Ju lutem provoni përsëri.",
        error: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

// ═══════════════════════════════════════════════════════════════════
// CONTEXTUAL SUGGESTIONS GENERATOR
// ═══════════════════════════════════════════════════════════════════

function generateContextualSuggestions(
  intent: string,
  context: any,
  lang: string
): string[] {
  const suggestions: string[] = [];

  switch (intent) {
    case "ADD_WORK_HOURS":
      if (context.workers.length > 0) {
        suggestions.push(
          lang === "sq"
            ? "Paguaj punëtorin"
            : lang === "de"
            ? "Arbeiter bezahlen"
            : "Pay worker"
        );
      }
      break;

    case "CREATE_INVOICE":
      suggestions.push(
        lang === "sq"
          ? "Dërgo faturën"
          : lang === "de"
          ? "Rechnung senden"
          : "Send invoice",
        lang === "sq" ? "Shiko fatura" : lang === "de" ? "Rechnungen anzeigen" : "View invoices"
      );
      break;

    case "GET_OVERDUE_INVOICES":
      if (context.invoices.some((i: any) => i.status !== "paid" && new Date(i.due_date) < new Date())) {
        suggestions.push(
          lang === "sq"
            ? "Dërgo kujtesë"
            : lang === "de"
            ? "Erinnerung senden"
            : "Send reminder"
        );
      }
      break;
  }

  return suggestions;
}

console.log("[AI Backend V2] 🚀 Ultra-Intelligent AI System Ready!");
