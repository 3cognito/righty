import { ArticleGenerationContext, StageOutputs } from "../orchestrator/context-manager.js";
import { IArticle } from "../types/article_data.js";
import { LLMResponse } from "../types/llm.js";
import { BaseAgent } from "./base.js";

export class ResearchPlanner extends BaseAgent<string[]> {
  protected buildPrompt(ctx: ArticleGenerationContext): string {
    return ``.trim();
  }

  protected parseResponse(response: LLMResponse): string[] {
    return JSON.parse(`{}`);
  }
}
