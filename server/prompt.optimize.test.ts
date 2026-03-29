/**
 * Tests for the prompt.optimize tRPC procedure.
 * Uses a mocked invokeLLM to avoid real API calls and keep tests fast.
 */

import { describe, expect, it, vi, beforeEach } from "vitest";

// ── Mock the LLM helper before importing the router ──────────────────────────
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

// ── Mock the DB helper to avoid real DB calls ────────────────────────────────
vi.mock("./db", () => ({
  savePromptHistory: vi.fn().mockResolvedValue(undefined),
  getUserPromptHistory: vi.fn().mockResolvedValue([]),
}));

import { appRouter } from "./routers";
import { invokeLLM } from "./_core/llm";
import type { TrpcContext } from "./_core/context";

const MOCK_RESULT = {
  score: 7,
  promptType: "Programming",
  issues: ["Missing language specification", "No output format defined"],
  missingInfo: ["Target language", "Expected output format"],
  optimizedPrompt:
    "Write a Python function that takes a list of integers and returns the sum. Include type hints and a docstring.",
  superPrompt:
    "Role: Python developer\nTask: Write a sum function\nInput: list of integers\nOutput: integer\nConstraints: type hints, docstring",
  simulatedResponse:
    "Here is a Python function that sums a list of integers. It uses type hints for clarity and includes a docstring explaining the parameters and return value.",
  reusableTemplate:
    "Write a [LANGUAGE] function that [TASK_DESCRIPTION].\nInput: [INPUT_TYPE]\nOutput: [OUTPUT_TYPE]\nConstraints: [CONSTRAINTS]",
};

function createAnonContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("prompt.optimize", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (invokeLLM as ReturnType<typeof vi.fn>).mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(MOCK_RESULT) } }],
    });
  });

  it("returns structured analysis for a valid prompt", async () => {
    const ctx = createAnonContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompt.optimize({
      prompt: "Write a function to sum a list",
    });

    expect(result.score).toBe(7);
    expect(result.promptType).toBe("Programming");
    expect(result.issues).toHaveLength(2);
    expect(result.missingInfo).toHaveLength(2);
    expect(result.optimizedPrompt).toBeTruthy();
    expect(result.superPrompt).toBeTruthy();
    expect(result.simulatedResponse).toBeTruthy();
    expect(result.reusableTemplate).toBeTruthy();
  });

  it("calls invokeLLM with the user prompt in the messages", async () => {
    const ctx = createAnonContext();
    const caller = appRouter.createCaller(ctx);

    await caller.prompt.optimize({ prompt: "Explain quantum computing" });

    expect(invokeLLM).toHaveBeenCalledOnce();
    const callArgs = (invokeLLM as ReturnType<typeof vi.fn>).mock.calls[0][0];
    const userMessage = callArgs.messages.find(
      (m: { role: string }) => m.role === "user"
    );
    expect(userMessage?.content).toContain("Explain quantum computing");
  });

  it("throws on a prompt that is too short", async () => {
    const ctx = createAnonContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.prompt.optimize({ prompt: "hi" })).rejects.toThrow();
  });

  it("throws on a prompt that exceeds 4000 characters", async () => {
    const ctx = createAnonContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.prompt.optimize({ prompt: "a".repeat(4001) })
    ).rejects.toThrow();
  });

  it("validates the score is within 1-10 range", async () => {
    const ctx = createAnonContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompt.optimize({ prompt: "Write a blog post" });
    expect(result.score).toBeGreaterThanOrEqual(1);
    expect(result.score).toBeLessThanOrEqual(10);
  });
});
