# AI-Powered Ecommerce Search Engine  
with Next.js, Hugging Face & Pinecone


## Features

- **AI-powered search** that understands natural language queries  
- **Semantic product discovery** (no more rigid keyword matching!)  
- **Built with Next.js**  
- **Scalable vector database** with Pinecone  
- **Hugging Face Inference API integration**  
- **Responsive UI** with Tailwind CSS  

---

## 📂 Project Structure

src/
├── app/
│   ├── api/
│   │   └── search/
│   │       └── route.ts          # Search API endpoint (semantic search handler)
│   │
│   ├── components/               # Reusable UI components
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   └── SearchFilter.tsx
│   │
│   ├── data/
│   │   └── products.json         # Sample product catalog
│   │
│   ├── lib/
│   │   └── pinecone.ts           # Pinecone client setup
│   │
│   ├── scripts/
│   │   └── seed-pinecone.ts      # Script to generate embeddings & seed Pinecone index
│   │
│   ├── types/
│   │   └── index.ts              # Shared TypeScript types
│   │
│   └── page.tsx                  # Home page (search UI)

