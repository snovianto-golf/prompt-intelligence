import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import { savePromptHistory, getUserPromptHistory } from "./db";

// ─── Zod schema for the structured LLM response ───────────────────────────────

const PromptAnalysisSchema = z.object({
  score: z.number().min(1).max(10),
  promptType: z.enum([
    "Content Creation",
    "Education",
    "Programming",
    "Research",
    "Business",
    "Creative Writing",
    "Data Analysis",
    "Customer Support",
    "General",
  ]),
  issues: z.array(z.string()),
  missingInfo: z.array(z.string()),
  optimizedPrompt: z.string(),
  superPrompt: z.string(),
  simulatedResponse: z.string(),
  reusableTemplate: z.string(),
});

export type PromptAnalysisResult = z.infer<typeof PromptAnalysisSchema>;

// ─── System prompt for credit-efficient LLM analysis ─────────────────────────

const SYSTEM_PROMPT = `You are an expert AI prompt engineer. Analyze the user's prompt and return a JSON object with these exact fields:

- score (integer 1-10): overall prompt quality
- promptType (string): one of "Content Creation", "Education", "Programming", "Research", "Business", "Creative Writing", "Data Analysis", "Customer Support", "General"
- issues (array of strings): up to 4 specific problems with the prompt (vague language, missing context, etc.)
- missingInfo (array of strings): up to 4 pieces of information that would improve the prompt
- optimizedPrompt (string): a rewritten, improved version of the original prompt (1-3 paragraphs max)
- superPrompt (string): an ultra-concise version with ONLY essential instructions — role, task, audience, constraints — max 10 lines, no fluff
- simulatedResponse (string): a 2-3 sentence simulation of how an AI would respond to the optimized prompt
- reusableTemplate (string): a generic template derived from this prompt that can be reused with [VARIABLE] placeholders, max 8 lines

Be concise and direct. No verbose explanations. Return only valid JSON.`;

// ─── Router ───────────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  prompt: router({
    /**
     * Core procedure: analyze and optimize a prompt using the LLM.
     * Public so anonymous users can use the tool without logging in.
     * Saves result to history when userId is available.
     */
    optimize: publicProcedure
      .input(z.object({ prompt: z.string().min(3).max(4000) }))
      .mutation(async ({ input, ctx }) => {
        const rawResponse = await invokeLLM({
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Analyze this prompt:\n\n${input.prompt}` },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "prompt_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  score: { type: "integer", description: "Quality score 1-10" },
                  promptType: {
                    type: "string",
                    description: "Category of the prompt",
                    enum: [
                      "Content Creation",
                      "Education",
                      "Programming",
                      "Research",
                      "Business",
                      "Creative Writing",
                      "Data Analysis",
                      "Customer Support",
                      "General",
                    ],
                  },
                  issues: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of issues found in the prompt",
                  },
                  missingInfo: {
                    type: "array",
                    items: { type: "string" },
                    description: "Missing information that would improve the prompt",
                  },
                  optimizedPrompt: {
                    type: "string",
                    description: "Improved version of the prompt",
                  },
                  superPrompt: {
                    type: "string",
                    description: "Ultra-concise prompt, max 10 lines",
                  },
                  simulatedResponse: {
                    type: "string",
                    description: "2-3 sentence simulated AI response",
                  },
                  reusableTemplate: {
                    type: "string",
                    description: "Reusable template with [VARIABLE] placeholders",
                  },
                },
                required: [
                  "score",
                  "promptType",
                  "issues",
                  "missingInfo",
                  "optimizedPrompt",
                  "superPrompt",
                  "simulatedResponse",
                  "reusableTemplate",
                ],
                additionalProperties: false,
              },
            },
          },
        });

        const rawContent = rawResponse.choices[0]?.message?.content;
        const content = typeof rawContent === "string" ? rawContent : null;
        if (!content) throw new Error("No response from LLM");

        const parsed = PromptAnalysisSchema.parse(JSON.parse(content));

        // Persist to history (best-effort, don't fail the request if DB is unavailable)
        try {
          await savePromptHistory({
            userId: ctx.user?.id ?? null,
            originalPrompt: input.prompt,
            resultJson: JSON.stringify(parsed),
            promptType: parsed.promptType,
            score: parsed.score,
          });
        } catch (err) {
          console.warn("[PromptHistory] Failed to save:", err);
        }

        return parsed;
      }),

    /**
     * Retrieve the authenticated user's recent prompt history.
     */
    history: protectedProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(10) }))
      .query(async ({ ctx, input }) => {
        const rows = await getUserPromptHistory(ctx.user.id, input.limit);
        return rows.map(row => ({
          id: row.id,
          originalPrompt: row.originalPrompt,
          promptType: row.promptType,
          score: row.score,
          createdAt: row.createdAt,
          result: JSON.parse(row.resultJson) as PromptAnalysisResult,
        }));
      }),
  }),
});

export type AppRouter = typeof appRouter;
