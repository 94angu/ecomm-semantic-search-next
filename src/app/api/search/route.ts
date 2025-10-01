import { getPineconeClient } from "@/app/lib/pinecone";
import { InferenceClient } from "@huggingface/inference";
import { match } from "assert";
import { stat } from "fs";
import { NextResponse } from "next/server";

export const POST = async (req: Request) => {
    try {
        const hf = new InferenceClient(process.env.HF_TOKEN);
        const { query } = await req.json();

        //Generate embeddings
        const response = await hf.featureExtraction({
            model: process.env.EMBEDDING_MODEL,
            inputs: query,
        });

        //Convert response to flat number array
        const normaliseEmbedding = (embedding: unknown): number [] => {
            if (typeof embedding === "number") {
                return [embedding];
            }
            if (Array.isArray(embedding)) {
                return embedding
                .flatMap((item) => (Array.isArray(item) ? item : [item]))
                .map(Number);
            }
            throw new Error("Invalid embedding format");
        };

        //Get properly formatted embedding
        const embedding = normaliseEmbedding(response);

        //Query pincone DB
        const indexName = process.env.PINECONE_INDEX || "";
        const pinecone = getPineconeClient();
        const results = await pinecone.Index(indexName).query({
            vector: embedding as number[],
            topK: 10,
            includeMetadata: true,
        });

        // Format results
        const products = results.matches.map((match) => ({
            ...match.metadata,
            colors:
             typeof match.metadata?.colors === "string"
              ? match.metadata.colors.split("|") 
              : [],
            features:
             typeof match.metadata?.features === "string"
              ? match.metadata.features.split("|") 
              : [],
        }));

        return NextResponse.json(products);

    } catch (error) {
        console.error("Search error", error);
        return NextResponse.json({error: "Internal Server Error", status:500 } );
    }
}