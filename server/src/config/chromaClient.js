import { ChromaClient } from "chromadb";
import dotenv from "dotenv";

dotenv.config();

const chromaClient = new ChromaClient({
    path: `http://${process.env.CHROMA_HOST || "localhost"}:${process.env.CHROMA_PORT || 8000}`
});

export default chromaClient;
