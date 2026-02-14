import { ZodSchema } from "zod";
import { LLMService, type LLMGenerateOptions, type LLMResponse } from "../types/llm.js";
import { GenerateResponse, Ollama } from "ollama";

const BASE_MODEL_OLLAMA = "gemma3";

export class OllamaService extends LLMService {
  private client: Ollama;
  private baseModel: string;

  constructor() {
    super();
    this.client = new Ollama();
    this.baseModel = BASE_MODEL_OLLAMA;
  }

  async generate(prompt: string, options?: LLMGenerateOptions): Promise<LLMResponse> {
    const model = options?.model || this.baseModel;

    if (options?.format) {
      return this.generateStructured(prompt, options);
    }
    
    if (options?.stream) {
      return this.generateStreaming(prompt, model);
    } else {
      return this.generateNonStreaming(prompt, model);
    }
  }

  private async generateStructured(
    prompt: string,
    options: LLMGenerateOptions,
  ): Promise<LLMResponse> {
    const model = options?.model || this.baseModel;

    const response = await this.client.generate({
      model,
      prompt,
      format: options.format,
      stream: false,
    });

    return this.mapToLLMResponse(response);
  }

  private async generateStreaming(prompt: string, model: string): Promise<LLMResponse> {
    const stream = await this.client.generate({
      model,
      prompt,
      stream: true,
    });

    let fullContent = "";
    let lastResponse: GenerateResponse | undefined;

    for await (const chunk of stream) {
      process.stdout.write(chunk.response);
      fullContent += chunk.response;
      lastResponse = chunk;
    }

    process.stdout.write("\n"); //TODO: Add output options later.

    if (!lastResponse) {
      throw new Error("Invalid response received from stream");
    }

    return this.mapToLLMResponse(lastResponse, fullContent);
  }

  private async generateNonStreaming(prompt: string, model: string): Promise<LLMResponse> {
    const response = await this.client.generate({
      model,
      prompt,
      stream: false,
    });

    return this.mapToLLMResponse(response);
  }

  private mapToLLMResponse(response: GenerateResponse, content?: string): LLMResponse {
    return {
      content: content ?? response.response,
      model: response.model,
      tokensUsed: (response.prompt_eval_count || 0) + (response.eval_count || 0),
      finishReason: response.done ? "stop" : "length",
      createdAt: response.created_at,
      totalDuration: response.total_duration,
      evalCount: response.eval_count,
      promptEvalCount: response.prompt_eval_count,
      promptEvalDuration: response.prompt_eval_duration,
      eval_duration: response.eval_duration,
    };
  }
}
