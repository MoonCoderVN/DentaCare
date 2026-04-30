import { Chroma } from "@langchain/community/vectorstores/chroma";
import { OpenAIEmbeddings } from "@langchain/openai";

let cachedRetriever = null;

export const getChromaRetriever = async () => {
    if (cachedRetriever) {
        return cachedRetriever;
    }

    try {
        const vectorStore = await Chroma.fromExistingCollection(
            new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY }),
            { collectionName: process.env.CHROMA_COLLECTION || "dental_knowledge" }
        );

        cachedRetriever = vectorStore.asRetriever();
        return cachedRetriever;
    } catch (error) {
        const serviceError = new Error(
            "ChromaDB is unavailable. Start ChromaDB before using the chat endpoint."
        );
        serviceError.statusCode = 503;
        serviceError.cause = error;
        throw serviceError;
    }
};
