from docling.document_converter import DocumentConverter, PdfFormatOption
from docling.datamodel.pipeline_options import PdfPipelineOptions
from docling.datamodel.base_models import InputFormat

def parse_cv(file_path: str) -> str:
    pipeline_options = PdfPipelineOptions()
    pipeline_options.do_ocr = False  # disable OCR — most CVs are text-based, not scanned

    converter = DocumentConverter(
        format_options={
            InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)
        }
    )
    result = converter.convert(file_path)
    return result.document.export_to_markdown()