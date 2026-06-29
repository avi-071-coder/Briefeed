import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { headline, summary } = body;

    if (!headline || !summary) {
      return NextResponse.json({ error: 'Headline and summary required' }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error("OPENROUTER_API_KEY IS MISSING from environment!");
      return NextResponse.json({ error: 'OpenRouter API key missing' }, { status: 500 });
    }

    const modelConfigs = [
      { id: "liquid/lfm-2.5-1.2b-instruct:free", timeout: 4000, maxTokens: 400 },
      { id: "meta-llama/llama-3.2-3b-instruct:free", timeout: 4000, maxTokens: 400 },
      { id: "google/gemma-4-31b-it:free", timeout: 4000, maxTokens: 400 },
      { id: "openrouter/free", timeout: 16000, maxTokens: 1000 }
    ];

    let content = "";
    let lastError = null;

    for (const config of modelConfigs) {
      try {
        console.log(`Attempting analysis with model: ${config.id}`);
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "BrieFeed Intelligence"
          },
          body: JSON.stringify({
            model: config.id,
            messages: [
              {
                role: "system",
                content: "You are a database API that only outputs JSON in the format {\"quickSummary\": \"...\"}. Never output any normal conversational text, introduction, or explanations before or after the JSON."
              },
              {
                role: "user",
                content: `Write a professional 5-sentence news briefing based on the headline and snippet.
          
NEWS HEADLINE: ${headline}
NEWS SNIPPET: ${summary}

Rules:
1. NEVER output the headline as the summary. NEVER repeat the headline word-for-word.
2. If the NEWS SNIPPET is identical to the headline, too short (under 120 characters), or doesn't provide enough information, write a professional background context briefing (5 sentences) explaining the general topic, entities involved, significance, and typical impacts based on your general knowledge.
3. If the NEWS SNIPPET contains detailed information, strictly base all details on the snippet.
4. Sentence 1: What happened/general context.
5. Sentence 2: Key details or background context.
6. Sentence 3: Why this is significant.
7. Sentence 4: General impacts or reactions.
8. Sentence 5: What to watch next.
9. Write like a journalist, not an AI. Do not use phrases like "This is significant because" or "It remains to be seen".

JSON Response:`
              }
            ],
            temperature: 0.2, // Lower temperature to minimize hallucination risk
            max_tokens: config.maxTokens,
          }),
          signal: AbortSignal.timeout(config.timeout)
        });

        if (response.ok) {
          const data = await response.json();
          content = data.choices?.[0]?.message?.content || "";
          if (content.trim()) {
            console.log(`Successfully generated summary using model: ${config.id}`);
            break; // Success! Exit loop
          }
        } else {
          const errText = await response.text();
          console.warn(`Model ${config.id} returned error status ${response.status}: ${errText}`);
          lastError = errText;
        }
      } catch (e: any) {
        console.warn(`Failed call for model ${config.id}: ${e.message}`);
        lastError = e;
      }
    }

    const cleanHeadline = headline.replace(/(<([^>]+)>)/gi, "").trim().toLowerCase();
    const isOriginalSummaryHeadline = summary.replace(/(<([^>]+)>)/gi, "").trim().toLowerCase() === cleanHeadline ||
      summary.replace(/(<([^>]+)>)/gi, "").trim().toLowerCase().startsWith(cleanHeadline) && summary.length < headline.length + 20;

    const genericFallback = "Summary details are currently unavailable for this report. You can read the full story on the publisher's website.";

    if (!content) {
      console.error("All models failed. Falling back. Last error:", lastError);
      return NextResponse.json({ quickSummary: isOriginalSummaryHeadline ? genericFallback : summary }, { status: 200 });
    }
    
    let quickSummaryText = "";

    // Strip reasoning think tags if they are in the content
    const cleanedContent = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

    // Try to parse JSON from the response
    const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.quickSummary) {
          quickSummaryText = parsed.quickSummary;
        }
      } catch (e) {
        // Parsing failed, try regex extraction of the field
        const fieldMatch = jsonMatch[0].match(/["']quickSummary["']\s*:\s*["']([\s\S]*?)["']/i);
        if (fieldMatch && fieldMatch[1]) {
          quickSummaryText = fieldMatch[1];
        }
      }
    }

    // If no JSON format is found or extraction failed, fallback to raw content (excluding JSON blocks)
    if (!quickSummaryText) {
      let textContent = cleanedContent.replace(/\{[\s\S]*\}/g, '').trim();
      if (!textContent) {
        textContent = cleanedContent;
      }
      quickSummaryText = textContent
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();
    }

    // Clean up escapes and quotes
    quickSummaryText = quickSummaryText
      .replace(/\\"/g, '"')
      .replace(/\\n/g, ' ')
      .replace(/^"|"$/g, '') // strip wrapping quotes if raw text extraction left them
      .trim();

    // Verify the summary is not just the headline
    const cleanGeneratedSummary = quickSummaryText.toLowerCase();
    const isGeneratedHeadline = cleanGeneratedSummary === cleanHeadline ||
      cleanGeneratedSummary.startsWith(cleanHeadline) && cleanGeneratedSummary.length < cleanHeadline.length + 20 ||
      cleanHeadline.startsWith(cleanGeneratedSummary) && cleanHeadline.length < cleanGeneratedSummary.length + 20;

    if (quickSummaryText && quickSummaryText.length > 30 && !isGeneratedHeadline) {
      return NextResponse.json({ quickSummary: quickSummaryText });
    }

    // Ultimate fallback: return non-headline text
    return NextResponse.json({ quickSummary: isOriginalSummaryHeadline ? genericFallback : summary });

  } catch (error: any) {
    console.error("Analysis API error:", error);
    return NextResponse.json({ quickSummary: "Summary details are currently unavailable for this report. You can read the full story on the publisher's website." }, { status: 200 });
  }
}
