import base64
import io
import logging

log = logging.getLogger("app.document_parser")


def parse_document(file_data: str, file_name: str) -> str | None:
    """
    Parses a base64 encoded document (.pdf, .docx, .xlsx) and extracts text.
    Limits PDF extraction to first 20 pages to avoid context overflow.
    """
    try:
        # Strip data URL scheme if present
        if "," in file_data:
            file_data = file_data.split(",", 1)[1]

        decoded_bytes = base64.b64decode(file_data)
        ext = file_name.split(".")[-1].lower() if "." in file_name else ""

        if ext == "pdf":
            import fitz  # PyMuPDF

            doc = fitz.open(stream=decoded_bytes, filetype="pdf")
            text_blocks = []
            for i in range(min(len(doc), 20)):
                page = doc[i]
                text_blocks.append(f"--- Page {i + 1} ---")
                text_blocks.append(page.get_text("text"))
            doc.close()

        elif ext == "docx" or ext == "doc":
            import docx

            doc = docx.Document(io.BytesIO(decoded_bytes))
            text_blocks = []
            for para in doc.paragraphs:
                text_blocks.append(para.text)
            # Basic table extraction for docx
            for table in doc.tables:
                for row in table.rows:
                    row_data = [cell.text.strip() for cell in row.cells]
                    text_blocks.append(" | ".join(row_data))

        elif ext == "xlsx" or ext == "xls":
            import openpyxl

            wb = openpyxl.load_workbook(
                filename=io.BytesIO(decoded_bytes), data_only=True
            )
            text_blocks = []
            for sheet_name in wb.sheetnames:
                sheet = wb[sheet_name]
                text_blocks.append(f"--- Sheet: {sheet_name} ---")
                for row in sheet.iter_rows(values_only=True):
                    # Filter out None and convert to string
                    row_data = [str(cell) if cell is not None else "" for cell in row]
                    if any(row_data):
                        text_blocks.append(" | ".join(row_data))

        else:
            log.warning(f"Unsupported document extension: {ext}")
            return None

        # Index the extracted text into ChromaDB
        full_text = "\n".join(text_blocks)
        from app.utils.rag_store import index_document
        index_document(file_name, full_text)
        
        # Return a short confirmation instead of the full 500 pages!
        return f"[System Note: The document '{file_name}' was successfully uploaded and indexed into the AI's long-term vector memory. You can now answer questions about it.]"

    except Exception as e:
        log.error(f"Error parsing document {file_name}: {e}")
        return None
