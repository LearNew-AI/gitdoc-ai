/**
 * lib/gemini-client.ts
 * Sends aggregated repo code to Google Gemini and returns generated markdown docs.
 * Tries multiple models in order to find one with available quota.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

let _client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
    if (!_client) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY environment variable is not set.');
        }
        _client = new GoogleGenerativeAI(apiKey);
    }
    return _client;
}

const SYSTEM_INSTRUCTION = `You are an expert technical writer. Your task is to generate clear, comprehensive,
and well-structured documentation for a software project based on its source code.

Output ONLY valid Markdown. Do NOT include any preamble, commentary, or explanation outside the markdown document.
Use proper headings (##, ###), bullet lists, code blocks with language tags, and tables where appropriate.

Generate documentation with EXACTLY these sections in order:
1. ## Overview
2. ## Installation
3. ## Folder Structure
4. ## Key Modules
5. ## API Endpoints (skip if not applicable)
6. ## Usage Examples`;

// Models to try in order — different models have different quota buckets
const MODEL_FALLBACK_CHAIN = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
];

/**
 * Generates markdown documentation for a repository using Gemini.
 * Tries multiple models in sequence until one succeeds.
 *
 * @param repoName  e.g. "owner/repo"
 * @param codeContent  Aggregated source code from lib/github.ts
 * @returns  Markdown string
 */
export async function generateDocumentation(
    repoName: string,
    codeContent: string
): Promise<string> {
    const client = getClient();

    // Trim content to ~50K chars to stay within token limits
    const trimmedCode = codeContent.length > 50_000
        ? codeContent.slice(0, 50_000) + '\n// ... (remaining files truncated to fit token limit)'
        : codeContent;

    const prompt = `Generate complete documentation for the repository: **${repoName}**

Here is the source code:

\`\`\`
${trimmedCode}
\`\`\`

Write thorough, accurate documentation based only on what you can see in the code above.`;

    const errors: string[] = [];

    for (const modelName of MODEL_FALLBACK_CHAIN) {
        try {
            console.log(`[gemini-client] Trying model: ${modelName}`);

            const model = client.getGenerativeModel({
                model: modelName,
                systemInstruction: SYSTEM_INSTRUCTION,
            });

            const result = await model.generateContent(prompt);
            const text = result.response.text();

            if (!text) {
                throw new Error(`${modelName} returned an empty response.`);
            }

            console.log(`[gemini-client] Success with model: ${modelName}`);
            return text.trim();
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err);
            console.warn(`[gemini-client] ${modelName} failed: ${message}`);
            errors.push(`${modelName}: ${message}`);

            // If it's a 404 or 429, try the next model
            if (message.includes('404') || message.includes('429') || message.includes('quota')) {
                continue;
            }

            // For other errors (auth, network etc), fail immediately
            throw err;
        }
    }

    // All models failed
    throw new Error(
        `All Gemini models failed. Your API key may not have free-tier quota available. ` +
        `Either enable billing at https://console.cloud.google.com/billing or generate a new API key at https://aistudio.google.com/app/apikey.\n\n` +
        `Model errors:\n${errors.join('\n')}`
    );
}
