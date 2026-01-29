import { ArticleGenerationContext } from "../orchestrator/context-manager.js";
import { LLMGenerateOptions, LLMResponse, LLMService } from "../types/llm.js";

export abstract class BaseAgent<TOutput> {
  constructor(protected llmClient: LLMService, protected config: LLMGenerateOptions = {}) {}

  protected abstract buildPrompt(ctx: ArticleGenerationContext): string;

  protected abstract parseResponse(response: LLMResponse): TOutput;

  async generate(ctx: ArticleGenerationContext): Promise<TOutput> {
    const prompt = this.buildPrompt(ctx);

    let lastError: Error | undefined;
    for (let attempt = 1; attempt <= (this.config.maxRetries ?? 2); attempt++) {
      try {
        const response = await this.llmClient.generate(prompt, this.config);
        return this.parseResponse(response);
      } catch (error) {
        lastError = error as Error;
        console.warn(`Attempt ${attempt} failed: ${lastError.message}`);

        if (attempt < (this.config.maxRetries ?? 2)) {
          await this.sleep(this.config.retryDelay ?? 1000);
        }
      }
    }

    throw new Error(`Failed after ${this.config.maxRetries} attempts: ${lastError?.message}`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
