import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import mammoth from 'mammoth/mammoth.browser';
import type { QuizQuestion } from '../types';

export interface DocxParseResult {
  questions: QuizQuestion[];
  warnings: string[];
}

export async function downloadSampleQuizDocx(): Promise<void> {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: 'MẪU FILE WORD NHẬP CÂU HỎI TRẮC NGHIỆM NGỮ VĂN THCS',
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 160 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Hướng dẫn sử dụng: Giữ nguyên các từ khóa đầu dòng như Câu 1:, Trích dẫn: (nếu có), A., B., C., D., Đáp án:, Giải thích:. Mỗi đề tối đa 50 câu hỏi.',
                italics: true,
              }),
            ],
            spacing: { after: 280 },
          }),

          // Sample Question 1 (with quote)
          new Paragraph({
            children: [
              new TextRun({
                text: 'Câu 1: Hai câu thơ đầu trong đoạn trích "Cảnh ngày xuân" cho biết thời điểm nào của mùa xuân?',
                bold: true,
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({
            text: 'Trích dẫn: Ngày xuân con én đưa thoi,\nThiều quang chín chục đã ngoài sáu mươi.',
            spacing: { after: 80 },
          }),
          new Paragraph({ text: 'A. Những ngày đầu tháng Giêng khi mùa xuân vừa bắt đầu' }),
          new Paragraph({ text: 'B. Thời điểm cuối xuân (đầu tháng Ba âm lịch), đã qua hơn 60 ngày xuân' }),
          new Paragraph({ text: 'C. Những ngày cuối đông lạnh giá chuẩn bị sang năm mới' }),
          new Paragraph({ text: 'D. Giữa mùa hạ nắng gắt' }),
          new Paragraph({ text: 'Đáp án: B' }),
          new Paragraph({
            text: 'Giải thích: Mùa xuân có chín mươi ngày ("thiều quang chín chục"), đã trôi qua hơn sáu mươi ngày tức là đã bước sang tháng Ba âm lịch.',
            spacing: { after: 260 },
          }),

          // Sample Question 2 (without quote)
          new Paragraph({
            children: [
              new TextRun({
                text: 'Câu 2: Chi tiết "cả làng góp gạo thổi cơm nuôi Thánh Gióng" trong truyền thuyết cùng tên mang ý nghĩa gì?',
                bold: true,
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({ text: 'A. Gia đình Gióng rất giàu có nhưng muốn thử lòng hàng xóm' }),
          new Paragraph({ text: 'B. Thể hiện thói quen sinh hoạt riêng của vùng đồng bằng Bắc Bộ' }),
          new Paragraph({ text: 'C. Khẳng định sức mạnh đánh giặc cứu nước bắt nguồn từ tình đoàn kết của toàn dân' }),
          new Paragraph({ text: 'D. Cho thấy triều đình không kịp gửi lương thảo về làng' }),
          new Paragraph({ text: 'Đáp án: C' }),
          new Paragraph({
            text: 'Giải thích: Nhân dân cùng chung sức nuôi dưỡng người anh hùng, gửi gắm tư tưởng sức mạnh giữ nước là sức mạnh của toàn thể nhân dân.',
            spacing: { after: 260 },
          }),

          // Sample Question 3 (grammar/vocabulary)
          new Paragraph({
            children: [
              new TextRun({
                text: 'Câu 3: Trong câu "Bàn đá chông chênh dịch sử Đảng", từ "chông chênh" thuộc loại từ nào?',
                bold: true,
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({ text: 'A. Từ ghép đẳng lập' }),
          new Paragraph({ text: 'B. Từ láy gợi hình, miêu tả trạng thái không bằng phẳng' }),
          new Paragraph({ text: 'C. Từ Hán Việt chỉ địa danh' }),
          new Paragraph({ text: 'D. Số từ chỉ lượng' }),
          new Paragraph({ text: 'Đáp án: B' }),
          new Paragraph({
            text: 'Giải thích: "Chông chênh" là từ láy phụ âm đầu ch-, gợi tả dáng vẻ ghềnh đá không bằng phẳng nơi hang Pác Bó.',
            spacing: { after: 200 },
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Mau_Cau_Hoi_Trac_Nghiem_Ngu_Van.docx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const QUESTION_START_RE = /^(?:câu\s*)?(\d+)\s*[:.)]\s*(.+)$/i;
const QUOTE_START_RE = /^(?:trích\s*dẫn|ngữ\s*liệu|đoạn\s*trích)\s*[:.]\s*(.*)$/i;
const OPTION_LINE_RE = /^([A-D])\s*[.)]\s*(.+)$/i;
const ANSWER_LINE_RE = /^(?:đáp\s*án(?:\s*đúng)?)\s*[:.]\s*([A-D1-4])\b.*$/i;
const EXPLANATION_START_RE = /^(?:giải\s*thích|lời\s*giải|hướng\s*dẫn)\s*[:.]\s*(.*)$/i;

function clamp(text: string, maxLen: number): string {
  return text.trim().slice(0, maxLen);
}

export async function parseQuizDocx(file: File): Promise<DocxParseResult> {
  if (!file.name.toLowerCase().endsWith('.docx')) {
    throw new Error('Vui lòng chọn đúng tệp định dạng Microsoft Word (.docx).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Dung lượng tệp Word vượt quá 10MB.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const rawLines = result.value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim());

  interface DraftBlock {
    numberLabel: string;
    promptLines: string[];
    quoteLines: string[];
    options: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3 | null;
    explanationLines: string[];
    mode: 'prompt' | 'quote' | 'option' | 'explanation';
    lastOptionIdx: number;
  }

  const blocks: DraftBlock[] = [];
  let current: DraftBlock | null = null;

  for (const line of rawLines) {
    if (!line) continue;

    // Skip template header/instruction lines before first question
    const qMatch = line.match(QUESTION_START_RE);
    if (qMatch) {
      if (current) {
        blocks.push(current);
      }
      current = {
        numberLabel: qMatch[1],
        promptLines: [qMatch[2]],
        quoteLines: [],
        options: ['', '', '', ''],
        correctIndex: null,
        explanationLines: [],
        mode: 'prompt',
        lastOptionIdx: -1,
      };
      continue;
    }

    if (!current) continue;

    const quoteMatch = line.match(QUOTE_START_RE);
    if (quoteMatch) {
      current.mode = 'quote';
      if (quoteMatch[1].trim()) {
        current.quoteLines.push(quoteMatch[1].trim());
      }
      continue;
    }

    const optMatch = line.match(OPTION_LINE_RE);
    if (optMatch) {
      const letter = optMatch[1].toUpperCase();
      const idx = ['A', 'B', 'C', 'D'].indexOf(letter);
      if (idx >= 0) {
        current.options[idx] = optMatch[2].trim();
        current.mode = 'option';
        current.lastOptionIdx = idx;
      }
      continue;
    }

    const ansMatch = line.match(ANSWER_LINE_RE);
    if (ansMatch) {
      const token = ansMatch[1].toUpperCase();
      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(token);
      if (letterIdx >= 0) {
        current.correctIndex = letterIdx as 0 | 1 | 2 | 3;
      } else {
        const numIdx = Number(token) - 1;
        if (numIdx >= 0 && numIdx <= 3) {
          current.correctIndex = numIdx as 0 | 1 | 2 | 3;
        }
      }
      current.mode = 'explanation';
      continue;
    }

    const expMatch = line.match(EXPLANATION_START_RE);
    if (expMatch) {
      current.mode = 'explanation';
      if (expMatch[1].trim()) {
        current.explanationLines.push(expMatch[1].trim());
      }
      continue;
    }

    // Continuation lines
    if (current.mode === 'quote') {
      current.quoteLines.push(line);
    } else if (current.mode === 'explanation') {
      current.explanationLines.push(line);
    } else if (current.mode === 'option' && current.lastOptionIdx >= 0) {
      current.options[current.lastOptionIdx] = `${current.options[current.lastOptionIdx]} ${line}`.trim();
    } else {
      current.promptLines.push(line);
    }
  }

  if (current) {
    blocks.push(current);
  }

  if (blocks.length === 0) {
    throw new Error(
      'Không tìm thấy câu hỏi nào trong tệp Word. Hãy đảm bảo mỗi câu bắt đầu bằng "Câu 1:", có 4 phương án A. B. C. D. và dòng "Đáp án:".'
    );
  }

  const warnings: string[] = [];
  let truncatedCount = 0;
  const limitedBlocks = blocks.slice(0, 50);
  if (blocks.length > 50) {
    truncatedCount = blocks.length - 50;
    warnings.push(`Hệ thống chỉ lấy tối đa 50 câu hỏi đầu tiên (đã bỏ qua ${truncatedCount} câu dư).`);
  }

  const timestamp = Date.now();
  const questions: QuizQuestion[] = limitedBlocks.map((b, idx) => {
    const prompt = clamp(b.promptLines.join(' '), 600);
    const quote = clamp(b.quoteLines.join('\n'), 1200);
    const missingOpts: string[] = [];

    const options = b.options.map((opt, optIdx) => {
      const cleaned = clamp(opt, 300);
      if (!cleaned) {
        missingOpts.push(['A', 'B', 'C', 'D'][optIdx]);
        return `Phương án ${['A', 'B', 'C', 'D'][optIdx]}`;
      }
      return cleaned;
    }) as [string, string, string, string];

    if (missingOpts.length > 0) {
      warnings.push(
        `Câu ${b.numberLabel}: thiếu nội dung phương án ${missingOpts.join(', ')} (đã điền tạm để bạn bổ sung).`
      );
    }

    let correctIndex: 0 | 1 | 2 | 3 = 0;
    if (b.correctIndex === null) {
      warnings.push(`Câu ${b.numberLabel}: chưa ghi rõ "Đáp án: A/B/C/D" (tạm chọn A).`);
    } else {
      correctIndex = b.correctIndex;
    }

    const rawExp = clamp(b.explanationLines.join(' '), 1000);
    const explanation = rawExp || 'Xem lại kiến thức trọng tâm trong bài giảng liên quan.';
    if (!rawExp) {
      warnings.push(`Câu ${b.numberLabel}: chưa có dòng "Giải thích:", hệ thống đã điền lời giải mặc định.`);
    }

    return {
      id: `q_docx_${timestamp}_${idx + 1}`,
      prompt: prompt || `Câu hỏi số ${idx + 1}`,
      quote,
      options,
      correctIndex,
      explanation,
    };
  });

  return { questions, warnings };
}
