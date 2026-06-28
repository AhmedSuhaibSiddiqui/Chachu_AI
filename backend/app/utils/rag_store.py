import os
import chromadb
from chromadb.config import Settings
import hashlib

# Initialize ChromaDB client with local persistence
_CHROMA_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "chroma_db")
os.makedirs(_CHROMA_DIR, exist_ok=True)

try:
    _chroma_client = chromadb.PersistentClient(path=_CHROMA_DIR, settings=Settings(anonymized_telemetry=False))
    _collection = _chroma_client.get_or_create_collection(name="document_memory")
except Exception as e:
    print(f"Warning: Failed to initialize ChromaDB: {e}")
    _collection = None

def get_text_chunks(text: str, chunk_size: int = 1000, overlap: int = 200) -> list[str]:
    """Splits text into chunks of `chunk_size` characters with `overlap` characters overlap."""
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks

def index_document(filename: str, text: str) -> None:
    """Chunks and stores a document in the vector database."""
    if not _collection:
        return
        
    chunks = get_text_chunks(text)
    if not chunks:
        return
        
    documents = []
    metadatas = []
    ids = []
    
    for i, chunk in enumerate(chunks):
        chunk_id = hashlib.md5(f"{filename}_{i}".encode()).hexdigest()
        documents.append(chunk)
        metadatas.append({"filename": filename, "chunk_index": i})
        ids.append(chunk_id)
        
    try:
        _collection.upsert(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
    except Exception as e:
        print(f"Error indexing document {filename}: {e}")

def query_memory(query: str, n_results: int = 5) -> str:
    """Queries the vector database for relevant context based on the user's query."""
    if not _collection:
        return ""
        
    try:
        results = _collection.query(
            query_texts=[query],
            n_results=n_results
        )
        
        if not results or not results['documents'] or not results['documents'][0]:
            return ""
            
        retrieved_chunks = results['documents'][0]
        sources = results['metadatas'][0]
        
        context = "--- Retrieved Context from Long-Term Memory ---\n\n"
        for i, chunk in enumerate(retrieved_chunks):
            filename = sources[i].get("filename", "Unknown Source")
            context += f"Source: {filename}\n{chunk}\n\n"
            
        return context.strip()
    except Exception as e:
        print(f"Error querying memory: {e}")
        return ""
