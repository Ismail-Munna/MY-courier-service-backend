import { ChatOpenAI } from "@langchain/openai"
import config from "../config"
import { RunnableLambda } from "@langchain/core/runnables"
import { BaseLanguageModelInput } from "@langchain/core/language_models/base"
import { Embeddings,type EmbeddingsParams } from "@langchain/core/embeddings"



const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"


const fallbackChatModels = (config.openrouter_fallback_chat_models ?? "").split(",").map((model)=>model.trim()).filter(Boolean)

const openRouterChatModel = new ChatOpenAI({
    model:config.openrouter_chat_model,

    apiKey:config.openrouter_api_key,
    temperature:0.2,
    modelKwargs:{

        models:[config.openrouter_chat_model,...fallbackChatModels]
    },


    configuration:{
        baseURL:OPENROUTER_BASE_URL,
        defaultHeaders:{
            "HTTP-Referer" :config.app_url ?? "http://localhost:3000",
            "X-Title" : "Courier service"
        }
    }



})

export const chatModel = RunnableLambda.from(
    async (input : BaseLanguageModelInput,options) => {
        try {
            return await openRouterChatModel.invoke(input, options)
        }catch(error){
            throw error instanceof TypeError ? new Error(`Openrouter returned no completion : ${error.message}`) : error;
        }
    }
).withRetry({stopAfterAttempt : 3})

type TOpenRouterEmbeddingResponse = {
    data: {embedding:number[],index:number}[]
}


class OpenRouterEmbeddings extends Embeddings {
  private readonly models: string[];
  private readonly apiKey: string;

  constructor(
    models: string | string[],
    apiKey: string,
    params: EmbeddingsParams = {}
  ) {
    super(params);
    this.models = Array.isArray(models)
      ? models.filter(Boolean)
      : [models].filter(Boolean);
    this.apiKey = apiKey;
  }

  private async embed(input: string[]) {
    let lastError: Error | null = null;

    for (const model of this.models) {
      try {
        const response = await fetch(`${OPENROUTER_BASE_URL}/embeddings`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            input,
            encoding_format: "float",
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          console.warn(
            `OpenRouter embedding model "${model}" returned status ${response.status}: ${errText}`
          );
          lastError = new Error(
            `OpenRouter embeddings failed on "${model}": ${response.status} ${errText}`
          );
          continue; // Try next fallback model
        }

        const result = (await response.json()) as TOpenRouterEmbeddingResponse;
        if (result?.data && result.data.length > 0) {
          return result.data
            .sort((a, b) => a.index - b.index)
            .map((item) => item.embedding);
        }
      } catch (err: any) {
        console.warn(`OpenRouter embedding network error on "${model}":`, err?.message);
        lastError = err;
      }
    }

    throw lastError || new Error("All OpenRouter embedding models failed");
  }

  async embedDocuments(texts: string[]): Promise<number[][]> {
    return this.caller.call(() => this.embed(texts));
  }

  async embedQuery(text: string): Promise<number[]> {
    const [vector = []] = await this.caller.call(() => this.embed([text]));
    return vector;
  }
}

const fallbackEmbeddingModels = (
  config.openrouter_fallback_embedding_models ?? ""
)
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

export const embeddings = new OpenRouterEmbeddings(
  [
    config.openrouter_embedding_model || "nvidia/nemotron-3-embed-1b:free",
    ...fallbackEmbeddingModels,
  ],
  config.openrouter_api_key,
  { maxRetries: 3 }
);



