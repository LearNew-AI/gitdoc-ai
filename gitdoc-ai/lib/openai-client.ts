/**
 * lib/openai-client.ts
 * Sends aggregated repo code to OpenAI and returns generated markdown docs.
 */

import OpenAI from 'openai';

let _client: OpenAI | null = null;

function getClient(): OpenAI {
    if (!_client) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            throw new Error('OPENAI_API_KEY environment variable is not set.');
        }
        _client = new OpenAI({ apiKey });
    }
    return _client;
}

const SYSTEM_PROMPT = `You are an expert technical writer. Your task is to generate clear, comprehensive,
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

/**
 * Generates markdown documentation for a repository using OpenAI.
 *
 * @param repoName  e.g. "vercel/next.js"
 * @param codeContent  Aggregated source code from lib/github.ts
 * @returns  Markdown string
 */
export async function generateDocumentation(
    repoName: string,
    codeContent: string
): Promise<string> {
    const client = getClient();

    const userMessage = `Generate complete documentation for the repository: **${repoName}**

Here is the source code:

\`\`\`
${codeContent}
\`\`\`

Write thorough, accurate documentation based only on what you can see in the code above.`;

    const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage },
        ],
        temperature: 0.3,
        max_tokens: 4096,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
        throw new Error('OpenAI returned an empty response.');
    }

    return content.trim();
}
