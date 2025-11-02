// app/api/chat/route.js

import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AgentExecutor, createToolCallingAgent } from "langchain/agents";
import { HumanMessage } from "@langchain/core/messages";
import { travelTools } from "@/tools/travel_tools";
import { travelPlannerPrompt } from "@/prompts/prompts";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const json = await req.json();
    const { messages } = json;
    const lastMessage = messages[messages.length - 1];
    const userInput = lastMessage.content.toString();

    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      temperature: 0,
    });

    const agent = await createToolCallingAgent({
      llm,
      tools: travelTools,
      prompt: travelPlannerPrompt,
    });

    const agentExecutor = new AgentExecutor({
      agent,
      tools: travelTools,
      maxIterations: 10,
    });

    const stream = await agentExecutor.stream({ input: userInput });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  } catch (error) {
    console.error("Agent execution failed:", error);
    return NextResponse.json(
      { error: error.message || "An unknown error occurred during agent execution." },
      { status: 500 }
    );
  }
}
