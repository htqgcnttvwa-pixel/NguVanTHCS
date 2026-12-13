import JSZip from 'jszip';
import mammoth from 'mammoth/mammoth.browser';
import type { LessonAttachmentType, LessonSection } from '../types';

export interface ParsedLessonFile {
  attachmentType: Exclude<LessonAttachmentType, 'none'>;
  attachmentName: string;
  suggestedTitle: string;
  suggestedSummary: string;
  suggestedReadingMinutes: number;
  sections: LessonSection[];
  suggestedKeyNotes: string[];
  warnings: string[];
}

function clamp(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function stripExtension(filename: string): string {
  return filename.replace(/\.(pptx|docx)$/i, '').replace(/[_-]+/g, ' ').trim();
}

function extractXmlTextFromParagraphs(container: Element): string[] {
  const paragraphs = Array.from(container.getElementsByTagName('a:p'));
  const lines: string[] = [];

  for (const p of paragraphs) {
    const runs = Array.from(p.getElementsByTagName('a:t'));
    const text = runs.map((r) => r.textContent ?? '').join('').trim();
    if (text) {
      lines.push(text);
    }
  }
  return lines;
}

async function parsePptxFile(file: File): Promise<ParsedLessonFile> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const slideFiles = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/i.test(path))
    .sort((a, b) => {
      const numA = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      const numB = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      return numA - numB;
    });

  if (slideFiles.length === 0) {
    throw new Error('Không tìm thấy slide nào trong tệp PowerPoint (.pptx).');
  }

  const warnings: string[] = [];
  const limitedSlideFiles = slideFiles.slice(0, 60);
  if (slideFiles.length > 60) {
    warnings.push(`Bài trình chiếu có ${slideFiles.length} slide, hệ thống đã lấy 60 slide đầu tiên.`);
  }

  const domParser = new DOMParser();
  const sections: LessonSection[] = [];
  const speakerNotes: string[] = [];

  for (let idx = 0; idx < limitedSlideFiles.length; idx++) {
    const slidePath = limitedSlideFiles[idx];
    const slideNum = idx + 1;
    const xmlStr = await zip.file(slidePath)?.async('string');
    if (!xmlStr) continue;

    const doc = domParser.parseFromString(xmlStr, 'application/xml');
    const shapes = Array.from(doc.getElementsByTagName('p:sp'));

    let slideTitle = '';
    const bodyLines: string[] = [];

    for (const sp of shapes) {
      const ph = sp.getElementsByTagName('p:ph')[0];
      const phType = ph?.getAttribute('type') ?? '';
      const isTitlePlaceholder = phType === 'title' || phType === 'ctrTitle';
      const lines = extractXmlTextFromParagraphs(sp);
      if (lines.length === 0) continue;

      if (isTitlePlaceholder && !slideTitle) {
        slideTitle = lines.join(' ');
      } else {
        bodyLines.push(...lines);
      }
    }

    // Extract tables inside graphicFrame if present
    const tables = Array.from(doc.getElementsByTagName('a:tbl'));
    for (const tbl of tables) {
      const rows = Array.from(tbl.getElementsByTagName('a:tr'));
      for (const row of rows) {
        const cells = Array.from(row.getElementsByTagName('a:tc'))
          .map((cell) => extractXmlTextFromParagraphs(cell).join(' '))
          .filter(Boolean);
        if (cells.length > 0) {
          bodyLines.push(cells.join(' | '));
        }
      }
    }

    if (!slideTitle && bodyLines.length > 0) {
      slideTitle = bodyLines.shift() ?? '';
    }

    const heading = clamp(
      slideTitle ? `Slide ${slideNum}: ${slideTitle}` : `Slide ${slideNum}`,
      160
    );
    const body = clamp(
      bodyLines.length > 0 ? bodyLines.join('\n') : slideTitle || `Nội dung Slide ${slideNum}`,
      8000
    );

    sections.push({
      heading,
      body,
      isVerse: false,
    });

    // Try reading matching speaker notes
    const notesPath = `ppt/notesSlides/notesSlide${slideNum}.xml`;
    if (zip.files[notesPath]) {
      const notesXml = await zip.file(notesPath)?.async('string');
      if (notesXml) {
        const notesDoc = domParser.parseFromString(notesXml, 'application/xml');
        const noteShapes = Array.from(notesDoc.getElementsByTagName('p:sp'));
        for (const nsp of noteShapes) {
          const ph = nsp.getElementsByTagName('p:ph')[0];
          const phType = ph?.getAttribute('type') ?? '';
          if (phType === 'body') {
            const noteText = extractXmlTextFromParagraphs(nsp).join(' ').trim();
            if (noteText && !/^\d+$/.test(noteText)) {
              speakerNotes.push(clamp(`Slide ${slideNum}: ${noteText}`, 400));
            }
          }
        }
      }
    }
  }

  if (sections.length === 0) {
    throw new Error('Các slide trong tệp PowerPoint không có nội dung văn bản để hiển thị.');
  }

  const firstTitle = sections[0]?.heading.replace(/^Slide\s*\d+:\s*/i, '') || stripExtension(file.name);
  const suggestedTitle = clamp(firstTitle || stripExtension(file.name), 160);
  const summarySource = sections
    .slice(0, 2)
    .map((s) => s.body)
    .join(' ')
    .replace(/\n+/g, ' ');
  const suggestedSummary = clamp(
    summarySource || `Bài giảng trình chiếu PowerPoint (${sections.length} slide).`,
    500
  );

  const fallbackNotes = sections
    .slice(0, 5)
    .map((s) => clamp(s.heading, 400))
    .filter(Boolean);

  return {
    attachmentType: 'pptx',
    attachmentName: clamp(file.name, 160),
    suggestedTitle,
    suggestedSummary,
    suggestedReadingMinutes: Math.max(3, Math.min(60, Math.round(sections.length * 1.5))),
    sections,
    suggestedKeyNotes: (speakerNotes.length > 0 ? speakerNotes : fallbackNotes).slice(0, 15),
    warnings,
  };
}

async function parseDocxLessonFile(file: File): Promise<ParsedLessonFile> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const domParser = new DOMParser();
  const doc = domParser.parseFromString(result.value, 'text/html');

  const elements = Array.from(doc.body.children);
  const sections: LessonSection[] = [];
  const keyNotes: string[] = [];

  let currentHeading = '';
  let currentParagraphs: string[] = [];
  let currentIsVerse = false;

  const flushSection = () => {
    const bodyText = clamp(currentParagraphs.join('\n\n'), 8000);
    if (bodyText) {
      sections.push({
        heading: clamp(currentHeading || `Phần ${sections.length + 1}`, 160),
        body: bodyText,
        isVerse: currentIsVerse,
      });
    }
    currentParagraphs = [];
    currentIsVerse = false;
  };

  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    const text = (el.textContent ?? '').trim();
    if (!text) continue;

    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      if (currentParagraphs.length > 0) {
        flushSection();
      }
      currentHeading = text;
    } else if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll('li'))
        .map((li) => (li.textContent ?? '').trim())
        .filter(Boolean);
      if (items.length > 0) {
        currentParagraphs.push(items.map((item) => `• ${item}`).join('\n'));
        for (const item of items) {
          if (keyNotes.length < 10 && item.length <= 350) {
            keyNotes.push(clamp(item, 400));
          }
        }
      }
    } else if (tag === 'blockquote') {
      if (currentParagraphs.length > 0) {
        flushSection();
      }
      sections.push({
        heading: clamp(currentHeading || 'Trích đoạn tác phẩm', 160),
        body: clamp(text, 8000),
        isVerse: true,
      });
      currentHeading = '';
    } else {
      currentParagraphs.push(text);
      if (currentParagraphs.join('\n\n').length > 6500) {
        flushSection();
        currentHeading = '';
      }
    }
  }

  flushSection();

  if (sections.length === 0) {
    const fallbackText = (doc.body.textContent ?? '').trim();
    if (!fallbackText) {
      throw new Error('Tệp Word (.docx) không có nội dung văn bản để hiển thị.');
    }
    sections.push({
      heading: 'Nội dung bài giảng',
      body: clamp(fallbackText, 8000),
      isVerse: false,
    });
  }

  const warnings: string[] = [];
  const finalSections = sections.slice(0, 60);
  if (sections.length > 60) {
    warnings.push(`Tài liệu được chia thành ${sections.length} phần, hệ thống giữ 60 phần đầu tiên.`);
  }

  const firstTitle =
    finalSections[0]?.heading && !/^Phần\s+1$/i.test(finalSections[0].heading)
      ? finalSections[0].heading
      : stripExtension(file.name);

  const wordCount = finalSections
    .map((s) => s.body)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  const suggestedKeyNotes =
    keyNotes.length > 0
      ? keyNotes.slice(0, 15)
      : finalSections
          .slice(0, 5)
          .map((s) => clamp(s.heading, 400))
          .filter(Boolean);

  return {
    attachmentType: 'docx',
    attachmentName: clamp(file.name, 160),
    suggestedTitle: clamp(firstTitle || stripExtension(file.name), 160),
    suggestedSummary: clamp(
      finalSections[0]?.body.replace(/\n+/g, ' ') || `Bài giảng tài liệu Word (${file.name}).`,
      500
    ),
    suggestedReadingMinutes: Math.max(2, Math.min(90, Math.ceil(wordCount / 180))),
    sections: finalSections,
    suggestedKeyNotes,
    warnings,
  };
}

export async function parseLessonFile(file: File): Promise<ParsedLessonFile> {
  const lower = file.name.toLowerCase();
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Dung lượng tệp vượt quá giới hạn 20MB.');
  }
  if (lower.endsWith('.pptx')) {
    return parsePptxFile(file);
  }
  if (lower.endsWith('.docx')) {
    return parseDocxLessonFile(file);
  }
  throw new Error('Chỉ hỗ trợ định dạng PowerPoint (.pptx) hoặc Word (.docx).');
}
