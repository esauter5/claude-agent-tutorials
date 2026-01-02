/**
 * PROJECT 1: Hello Agent
 *
 * Your first Claude Agent SDK program!
 *
 * CONCEPTS:
 * - query() - The main entry point for running an agent
 * - Message types - Different kinds of responses from the agent
 * - allowed_tools - Controlling what the agent can do
 * - Async iteration - Processing messages as they stream in
 */

import { query, type SDKMessage } from "@anthropic-ai/claude-code";

async function main() {
  console.log("Starting your first agent...\n");

  /**
   * query() is the main way to run an agent.
   *
   * It returns an async generator that yields messages as the agent works.
   * Think of it like a stream of updates from the agent.
   */
  const agentStream = query({
    // The prompt tells the agent what to do
    prompt: `Say hello by running: echo "Hello from Claude Agent SDK!"`,

    options: {
      // allowed_tools limits what the agent can use
      // Here we only allow Bash (terminal commands)
      allowedTools: ["Bash"],

      // Working directory for the agent
      cwd: process.cwd(),
    },
  });

  /**
   * Messages come in different types:
   *
   * - "assistant" - The agent's thinking/responses (has content blocks)
   * - "result"    - Final result when the agent is done
   * - "system"    - System info like session initialization
   */
  for await (const message of agentStream) {
    handleMessage(message);
  }

  console.log("\nAgent finished!");
}

/**
 * Handle different message types from the agent
 */
function handleMessage(message: SDKMessage) {
  switch (message.type) {
    case "assistant":
      // Assistant messages contain content blocks
      for (const block of message.message.content) {
        if (block.type === "text") {
          // Text blocks are the agent's thoughts/responses
          console.log("[Agent]:", block.text);
        } else if (block.type === "tool_use") {
          // Tool use blocks show what tool the agent is calling
          console.log(`[Tool]: ${block.name}`, block.input);
        }
      }
      break;

    case "user":
      // User messages contain tool results
      for (const block of message.message.content) {
        if (block.type === "tool_result") {
          // This is the output from a tool execution
          const output =
            typeof block.content === "string"
              ? block.content
              : JSON.stringify(block.content, null, 2);
          console.log("[Output]:", output.slice(0, 500)); // Truncate long output
        }
      }
      break;

    case "result":
      // Result message contains final stats
      const result = message.result as Record<string, unknown>;
      console.log("\n--- Agent Complete ---");
      if (result.cost_usd) console.log(`Cost: $${result.cost_usd}`);
      if (result.total_cost_usd) console.log(`Total Cost: $${result.total_cost_usd}`);
      break;

    case "system":
      // System messages include session info
      if (message.subtype === "init") {
        console.log(`[Session started: ${message.session_id}]\n`);
      }
      break;
  }
}

// Run the agent
main().catch(console.error);
