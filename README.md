# RAG Application with Node.js

A Retrieval-Augmented Generation (RAG) chatbot built with LangChain and OpenAI that answers questions based on PDF documents.

## Features
- PDF document loading and processing
- Vector store for efficient similarity search
- Interactive terminal chat interface
- Conversation history support
- Source citation with page numbers

## Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/RAG.git
cd RAG
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in the root directory:
```
OPENAI_API_KEY=your_openai_api_key_here
```

4. Add your PDF documents to the project folder

## Usage

Run the chatbot:
```bash
ts-node rag.ts
```

Type your questions and get answers based on the PDF content!

## Technologies Used
- Node.js
- TypeScript
- LangChain
- OpenAI API
- PDF-Parse

## License
MIT