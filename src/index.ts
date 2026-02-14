import { OutlineGenerator } from "./agents/outline_generator.js";
import { ResearchPlanner } from "./agents/research_planner.js";
import { ArticleGenerationContext } from "./orchestrator/context-manager.js";
import { ArticleGenerationPipeline } from "./orchestrator/pipeline.js";
import { EndpointPayload } from "./schemas/article_input.schema.js";
import { OllamaService } from "./services/ollama.service.js";
import { ArticleType, IArticle } from "./types/article_data.js";
import { readTextFile } from "./utils/file.js";

const testArticles: EndpointPayload[] = [
  {
    title: "Fender Stratocaster vs Gibson Les Paul: Which Guitar is Right for You?",
    clientName: "samash",
    type: "comparison",
    minWordCount: 1200,
    maxWordCount: 1800,
    preferredSources: [
      "https://www.guitarworld.com",
      "https://www.premierguitar.com",
      "https://www.sweetwater.com",
      "https://www.musicradar.com",
    ],
  },
  {
    title: "Understanding Your Rights Under the Fair Debt Collection Practices Act",
    clientName: "Southwest Recovery Services",
    type: "regular",
    minWordCount: 1000,
    maxWordCount: 1800,
    preferredSources: ["https://www.ftc.gov", "https://www.consumerfinance.gov"],
  },
];

export function buildArticleFromPayload(payload: EndpointPayload): IArticle {
  const {
    title,
    clientName,
    type,
    minWordCount = 1000,
    maxWordCount = 2000,
    preferredSources,
  } = payload;

  const basePath = `./fixed_details/`;

  return {
    title,
    clientName,
    type: type as ArticleType,
    minWordCount,
    maxWordCount,
    preferredSources,
    usps: readTextFile(`${basePath}/usps/${clientName}.txt`) ?? "",
    client_guidelines: readTextFile(`${basePath}/cllient_guidelines/${clientName}.txt`) ?? "",
    example_article: readTextFile(`${basePath}/${type}.txt`) ?? "",
    outline_description: readTextFile(`${basePath}/outline_description.txt`) ?? "",
    general_guidelines: readTextFile(`${basePath}/general_guidelines.txt`) ?? "",
  };
}

export const queriesFormat = {
  type: "object", // Root is an object: { ... }
  properties: {
    // Object has these properties:
    queries: {
      //   - Property named "queries"
      type: "array", //     which is an array: [ ... ]
      items: { type: "string" }, //     containing strings
    },
  },
  required: ["queries"], // "queries" field MUST be present
};

import { z } from "zod";
const queriesSchema = z.object({
  queries: z.array(z.string()),
});

function main() {
  const article = testArticles[0];
  if (!article) {
    throw new Error("No test article found");
  }
  const ctx = new ArticleGenerationContext(buildArticleFromPayload(article));
  const ollama = new OllamaService();
  const pipeline = new ArticleGenerationPipeline(
    {
      outlineGenerator: new OutlineGenerator(ollama, { stream: true }),
      researchPlanner: new ResearchPlanner(ollama, { format: queriesFormat }),
    },
    {},
  );

  pipeline.execute(ctx);
}

main();
