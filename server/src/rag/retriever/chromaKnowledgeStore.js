import { Document } from "@langchain/core/documents";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { OpenAIEmbeddings } from "@langchain/openai";

let cachedVectorStore = null;

const getCollectionName = () => process.env.CHROMA_COLLECTION || "dental_knowledge";

const hasEmbeddingConfig = () => Boolean(process.env.OPENAI_API_KEY);

const getVectorStore = async () => {
    if (!hasEmbeddingConfig()) return null;
    if (cachedVectorStore) return cachedVectorStore;

    const embeddings = new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY });
    const config = { collectionName: getCollectionName() };

    try {
        cachedVectorStore = await Chroma.fromExistingCollection(embeddings, config);
    } catch {
        cachedVectorStore = await Chroma.fromDocuments([], embeddings, config);
    }

    return cachedVectorStore;
};

export const getKnowledgeVectorId = (knowledgeId) => `knowledge:${knowledgeId}`;

export const knowledgeToDocument = (knowledge) => {
    const id = String(knowledge._id || knowledge.id);
    return new Document({
        pageContent: `[${knowledge.title || "Knowledge"}]\n${knowledge.content || ""}`.trim(),
        metadata: {
            title: knowledge.title || "",
            source: knowledge.source || "manual",
            category: knowledge.category || "general",
            knowledgeId: id,
        },
    });
};

export const deleteKnowledgeVectorsByIds = async (ids = []) => {
    const cleanIds = ids.filter(Boolean);
    if (cleanIds.length === 0) return;

    try {
        const vectorStore = await getVectorStore();
        if (!vectorStore || typeof vectorStore.delete !== "function") return;
        await vectorStore.delete({ ids: cleanIds });
    } catch (error) {
        console.warn("[RAG] Chroma delete warning:", error.message);
    }
};

export const upsertKnowledgeVectors = async (knowledgeItems = []) => {
    const items = Array.isArray(knowledgeItems) ? knowledgeItems : [knowledgeItems];
    const activeItems = items.filter((item) => item && item.isActive !== false && item.content);
    if (activeItems.length === 0) return;

    try {
        const vectorStore = await getVectorStore();
        if (!vectorStore) return;

        const ids = activeItems.map((item) => getKnowledgeVectorId(item._id || item.id));
        await deleteKnowledgeVectorsByIds(ids);
        await vectorStore.addDocuments(activeItems.map(knowledgeToDocument), { ids });
    } catch (error) {
        console.warn("[RAG] Chroma ingest warning:", error.message);
    }
};
