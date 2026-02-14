import { ArticleGenerationContext, StageOutputs } from "../orchestrator/context-manager.js";
import { LLMResponse } from "../types/llm.js";
import { BaseAgent } from "./base.js";

export class ResearchPlanner extends BaseAgent<string[]> {
  protected buildPrompt(ctx: ArticleGenerationContext): string {
    const outline = ctx.getOutline();

    return `Generate 10 search queries I can use to conduct research on a search engine to gather the data needed to write an article with the outline below.

Outline:
${outline}

Please return the queries as a list with each query on a separate line
Only return the JSON array, no additional text.`.trim();
  }

  protected parseResponse(response: LLMResponse): string[] {
    return [response.content];
  }
}
