export interface SentenceItem {
  id: string;
  pageNumber: number;
  text: string;
  globalIndex: number;
}

export interface ParsedPage {
  pageNumber: number;
  sentences: SentenceItem[];
}

export interface ParsedPDF {
  fileName: string;
  totalPages: number;
  pages: ParsedPage[];
  allSentences: SentenceItem[];
}

function cleanPDFText(rawText: string): string {
  return rawText
    .replace(/([a-zA-Z])-\s*\n\s*([a-zA-Z])/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoSentences(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
    return Array.from(segmenter.segment(text))
      .map((s) => s.segment.trim())
      .filter((s) => s.length > 0);
  }
  return (
    text
      .match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)
      ?.map((s) => s.trim())
      .filter((s) => s.length > 0) || [text]
  );
}

export async function parsePDFFile(file: File): Promise<ParsedPDF> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pages: ParsedPage[] = [];
  const allSentences: SentenceItem[] = [];
  let globalIndex = 0;

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    const rawStrings = textContent.items.map((item: any) =>
      "str" in item ? item.str : ""
    );

    const cleanedText = cleanPDFText(rawStrings.join(" "));
    const rawSentences = splitIntoSentences(cleanedText);

    const pageSentences: SentenceItem[] = rawSentences.map(
      (sentenceText, idx) => {
        const item: SentenceItem = {
          id: `p${pageNum}-s${idx}`,
          pageNumber: pageNum,
          text: sentenceText,
          globalIndex: globalIndex++,
        };
        allSentences.push(item);
        return item;
      }
    );

    pages.push({
      pageNumber: pageNum,
      sentences: pageSentences,
    });
  }

  return {
    fileName: file.name,
    totalPages: pdf.numPages,
    pages,
    allSentences,
  };
}
