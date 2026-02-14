import { ArticleGenerationContext } from "../orchestrator/context-manager.js";
import { LLMResponse } from "../types/llm.js";
import { readTextFile } from "../utils/file.js";
import { BaseAgent } from "./base.js";

export class OutlineGenerator extends BaseAgent<string> {
  protected buildPrompt(ctx: ArticleGenerationContext): string {
    const input = ctx.getInput();
    let template = readTextFile("./prompts/outline.txt");

    template = template
      .replace("{title}", input.title)
      .replace("{clientName}", input.clientName)
      .replace("{type}", input.type)
      .replace("{minwords}", String(input.minWordCount ?? 1000))
      .replace("{maxwords}", String(input.maxWordCount ?? 2000))
      .replace("{usps}", input.usps)
      .replace("{guidelines}", input.client_guidelines)
      .replace("{outline_description}", input.outline_description)
      .replace("{example_article}", input.example_article)
      .replace("{general_guidelines}", input.general_guidelines);

    return template.trim();
  }

  protected parseResponse(response: LLMResponse): string {
    return response.content;
  }
}
