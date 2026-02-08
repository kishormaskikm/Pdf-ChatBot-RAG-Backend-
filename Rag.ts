import "dotenv/config";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import * as readline from "readline";


// load pdf
const pdf_path = 'C:\\Users\\kisho\\OneDrive\\Desktop\\Code_Lyf\\RAG\\nodejs.pdf'
const loader = new PDFLoader(pdf_path);
const doc = await loader.load();

// split the document into chunks
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200
});
const split_doc = await splitter.splitDocuments(doc);
// console.log("showing metadata");
// console.log(split_doc[0].metadata);

//Emmbending
const embedder = new OpenAIEmbeddings({
  apiKey: "your-openai-api-key-here", // Replace with your actual API key or use process.env.OPENAI_API_KEY
  model: "text-embedding-3-large",
});

/* This code for creating and storing the embeddings in the Qdrant vector store. once the embeddings are created and stored, you can comment out this code to avoid re-creating the embeddings every time you run the script. */
// const vectorStore = await QdrantVectorStore.fromExistingCollection(embedder, {
//   url: "http://localhost:6333",
//   collectionName: "Node-Pdf-Collection",
// });

// vectorStore.addDocuments(split_doc);
// console.log("Injection completed");

//retrieval
const retrieval = await QdrantVectorStore.fromExistingCollection(embedder, {
  url: "http://localhost:6333",
  collectionName: "Node-Pdf-Collection",
});
// const search_result = await retrieval.similaritySearch(
//   "What is Node.js?"
// )
// console.log("relevant chunk : ", search_result);


/*Creating chat with LLM and retrival */

// 1. Initialize the chat model
const chatModel = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0,
  apiKey: "your-openai-api-key-here", // Replace with your actual API key or use process.env.OPENAI_API_KEY
});

// 2. Create a simple prompt template
const prompt = ChatPromptTemplate.fromTemplate(`
You are a helpful assistant. Answer the question based ONLY on the following context.
If the answer is not in the context, say "I don't have enough information to answer that."

Context:
{context}

Question: {question}

Answer:`);


// 3. Simple chat function
async function chat(question: string) {
  try {
    const relevantDocs = await retrieval.similaritySearch(question, 4);
    const context = relevantDocs.map((doc) => doc.pageContent).join("\n\n");
    
    const chain = prompt.pipe(chatModel).pipe(new StringOutputParser());
    const answer = await chain.invoke({ context, question });
    
    console.log("\n📝 Answer:", answer);
    console.log("\n📚 Sources:");
    relevantDocs.forEach((doc, i) => {
      const pageNum = doc.metadata.loc?.pageNumber || "N/A";
      const lines = doc.metadata.loc?.lines;
      const totalPages = doc.metadata.pdf?.totalPages;
      
      console.log(`\n[${i + 1}] Page ${pageNum}${totalPages ? `/${totalPages}` : ""}`);
      if (lines) {
        console.log(`   Lines: ${lines.from}-${lines.to}`);
      }
      console.log(`   ${doc.pageContent.substring(0, 200)}...`);
    });
    
    return { answer, sources: relevantDocs };
    
  } catch (error) {
    console.error("Error:", error);
    throw error;
  }
}
// 4. Interactive terminal chat
async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("🤖 RAG Chatbot Ready! Ask me anything about your documents.");
  console.log("Type 'exit' or 'quit' to end the conversation.\n");

  const askQuestion = () => {
    rl.question("You: ", async (input) => {
      const question = input.trim();

      if (question.toLowerCase() === "exit" || question.toLowerCase() === "quit") {
        console.log("👋 Goodbye!");
        rl.close();
        return;
      }

      if (!question) {
        askQuestion();
        return;
      }

      await chat(question);
      console.log("\n" + "=".repeat(50) + "\n");
      askQuestion(); // Ask next question
    });
  };

  askQuestion();
}

main();


