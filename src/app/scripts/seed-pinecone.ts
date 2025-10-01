import { config } from "dotenv";
import path from "path";
import { getPineconeClient } from "../lib/pinecone";
import { InferenceClient } from "@huggingface/inference";
import products from "../data/products.json";
import { metadata } from "../layout";
config({path: path.resolve(__dirname, "../../../.env.local")});

const seedPinecone = async () => {
    try {
        //Init Clients
        const indexName = process.env.PINECONE_INDEX || "";
        const pinecone = getPineconeClient();
        const index = pinecone.Index(indexName);
        const hf = new InferenceClient(process.env.HF_TOKEN);

        //Prepare Batch Embedding
        const batchSize = 10;
        for (let i = 0; i<products.length; i += batchSize) {
            const batch = products.slice(i, i+batchSize);

            //Generate embeddings
            const embeddings = await hf.featureExtraction({
                model: process.env.EMBEDDING_MODEL,
                inputs: batch.map((p) => `${p.name}: ${p.description}`),
            });

            //Prepare upsert request
            const uppsertRequest = batch.map((product, idx) => ({
                id: product.id,
                values: Array.isArray(embeddings[idx]) ? (embeddings[idx].flat(Infinity) as number[]) : [embeddings[idx] as number],
                metadata: {
                    ...product,
                    colors: product.colors.join("|"),
                    features: product.features.join("|"),
                },
            }));

            await index.upsert(uppsertRequest);
            console.log(`Processsed batch ${i / batchSize + 1}`);
        }

        console.log("Successfully seeded Pinecone DB");
    } catch (error) {
        console.error("Error seeedin Pinecone:", error);
        process.exit();
        
    }
};

seedPinecone();