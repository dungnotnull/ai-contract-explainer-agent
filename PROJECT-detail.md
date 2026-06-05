# PROJECT-detail.md — ai-contract-explainer-agent

**Full Technical Specification**
Version: 1.0.0 | Last Updated: 2025-06
Status: Pre-Development → Design Finalized

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Solution Architecture](#3-solution-architecture)
4. [Context Engineering — The Core Innovation](#4-context-engineering--the-core-innovation)
5. [Legal-to-Plain Dictionary System](#5-legal-to-plain-dictionary-system)
6. [Component Specifications](#6-component-specifications)
7. [Contract Type Coverage](#7-contract-type-coverage)
8. [Report Format Specification](#8-report-format-specification)
9. [Data Flow (E2E)](#9-data-flow-e2e)
10. [Self-Learning Knowledge System](#10-self-learning-knowledge-system)
11. [Privacy & Legal Ethics](#11-privacy--legal-ethics)
12. [Performance Targets](#12-performance-targets)
13. [Risks & Mitigations](#13-risks--mitigations)
14. [Success Metrics](#14-success-metrics)

---

## 1. Project Overview

### 1.1 Name & Tagline
**ai-contract-explainer-agent** — *"Trợ lý bình dân hóa văn bản pháp lý và hợp đồng"*
The AI that translates legal language into the language of real life — so you know exactly what you're signing.

### 1.2 The Core Promise

When someone reads: *"Bên thuê đồng ý bồi thường thiệt hại thực tế phát sinh do vi phạm hợp đồng bao gồm nhưng không giới hạn ở chi phí tố tụng và phí luật sư..."*

This agent translates it to: *"Nếu bạn vi phạm hợp đồng (như trả tiền trễ hay bỏ trống nhà không báo), bạn phải trả tiền đền bù cho chủ nhà — bao gồm cả tiền luật sư của họ nếu họ kiện bạn. Đây là điều khoản có thể tốn kém."*

### 1.3 Target User Profiles

**Profile 1: Công nhân lao động (Manufacturing Worker)**
- Age: 22-45, education: THCS/THPT
- Situation: First job or changing jobs, signing employment contract
- Key fear: Not understanding probation rules, overtime payment, or termination conditions
- Device: Smartphone

**Profile 2: Người thuê nhà (Tenant)**
- Age: 20-40, student or young worker
- Situation: Renting first apartment, landlord provides pre-written contract
- Key fear: Deposit loss, sudden eviction, undisclosed fees
- Device: Smartphone or laptop

**Profile 3: Công nhân vay tín dụng tiêu dùng (Consumer Borrower)**
- Age: 25-50, worker taking personal loan for appliance/phone/motorbike
- Situation: Signing loan agreement at retail store or finance company
- Key fear: Hidden interest rates, penalty fees, debt trap clauses
- Device: Loan officer's tablet (agent reads aloud) or their phone

**Profile 4: Freelancer / SMES**
- Age: 25-40, independent contractor or small business
- Situation: Service contracts, agency agreements
- Key need: Understanding payment terms, IP clauses, liability caps

---

## 2. Problem Statement

### 2.1 The Information Asymmetry Crisis

Every Vietnamese contract signing event has a fundamental asymmetry:
- **The drafting party** (employer, landlord, lender) has a lawyer or template from a lawyer
- **The signing party** (employee, tenant, borrower) reads the document for the first time, under time pressure, with limited legal knowledge

This is not a failure of intelligence — it's a structural information gap exploited by complex language.

### 2.2 Documented Harms

- **Illegal probation clauses**: Many Vietnamese employers fine employees for resigning during probation — this is illegal under Bộ luật Lao động 2019 Điều 27, yet workers sign without knowing
- **Deposit theft**: Rental contracts often contain vague "hao mòn" (wear and tear) language that lets landlords keep deposits arbitrarily — courts have ruled for tenants, but tenants don't know their rights
- **Consumer credit traps**: BSDF/Mcredit and similar companies use APR calculation tricks; borrowers think they're paying 12% annual but the effective rate is 35-50%
- **Restrictive non-compete clauses**: Service contracts sometimes contain non-compete language far exceeding legal norms, effectively trapping freelancers

### 2.3 Why This Agent Is Needed Now

- LLM reasoning capabilities (2024-2025) finally match the task: understanding complex Vietnamese legal language + translating to plain speech
- Smartphone camera quality is now sufficient for contract photo OCR
- Claude claude-sonnet-4-20250514 Vision handles Vietnamese legal text reliably
- No existing tool does this in Vietnamese for the mass market

---

## 3. Solution Architecture

### 3.1 High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                      INPUT LAYER                                  │
│   Photo (camera)  │  PDF upload  │  Word doc  │  Text paste       │
└──────────────────────────┬───────────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────────┐
│                 DOCUMENT PROCESSOR                                 │
│  Image preprocessing (deskew, denoise, enhance)                   │
│  → Claude Vision API: full text extraction from image             │
│  → pdfjs: digital PDF text extraction                             │
│  → Output: clean plain text, page-separated                       │
└──────────────────────────┬───────────────────────────────────────┘
                           │ Clean contract text
┌──────────────────────────▼───────────────────────────────────────┐
│                CONTRACT CLASSIFIER                                 │
│  Detect: contract type (labor/rental/loan/service)                │
│  Detect: parties (who is signing what)                            │
│  Detect: governing law jurisdiction                               │
│  Load: relevant context (dictionary + baseline + risk patterns)   │
└──────────────────────────┬───────────────────────────────────────┘
                           │ Type + context loaded
┌──────────────────────────▼───────────────────────────────────────┐
│                 CLAUSE EXTRACTOR                                   │
│  Split contract into logical clauses/sections                     │
│  Number them, preserve structure                                  │
│  Detect: clause boundaries, article numbers, sub-clauses          │
└──────────────────────────┬───────────────────────────────────────┘
                           │ Numbered clause list
┌──────────────────────────▼───────────────────────────────────────┐
│           PARALLEL ANALYSIS PIPELINE                              │
│                                                                    │
│  ┌──────────────────────┐  ┌────────────────────────────────────┐ │
│  │ PLAIN LANGUAGE        │  │ RISK ANALYZER                      │ │
│  │ TRANSLATOR            │  │                                    │ │
│  │                       │  │ For each clause:                   │ │
│  │ For each clause:      │  │ • Compare vs legal baseline        │ │
│  │ • Apply dictionary    │  │ • Match known risk patterns        │ │
│  │ • LLM translation     │  │ • Check for illegal terms          │ │
│  │ • Plain Vietnamese    │  │ • Assign risk score                │ │
│  │ • "Means for YOU"     │  │ • Generate specific warning        │ │
│  └──────────┬────────────┘  └────────────────┬───────────────────┘ │
│             └──────────────┬─────────────────┘                     │
└──────────────────────────▼───────────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────────┐
│                 REPORT GENERATOR                                   │
│  Assemble: Summary → Clause walkthrough → Risk list → Checklist  │
│  Format: User-friendly HTML/Markdown                              │
│  Append: Legal disclaimer (non-negotiable)                        │
└──────────────────────────┬───────────────────────────────────────┘
                           │
               Final Plain-Language Report
```

### 3.2 Context Injection Architecture

The "Context Engineering" innovation is implemented as a layered prompt system:

```typescript
interface AnalysisContext {
  // Layer 1: Always present
  legalPlainDictionary: DictionaryEntry[];  // 200+ term mappings
  
  // Layer 2: Contract-type specific
  legalBaseline: LegalBaseline;             // What's normal/required by law
  riskPatterns: RiskPattern[];              // Known dangerous clause patterns
  
  // Layer 3: Session-specific
  contractType: ContractType;
  parties: Party[];
  keyNumbers: KeyNumber[];                  // Pre-extracted dates, amounts
  
  // Layer 4: Augmentation from KB
  recentLegalUpdates: LegalUpdate[];        // New laws since training cutoff
}

function buildAnalysisPrompt(
  clause: Clause,
  context: AnalysisContext
): string {
  return `
${TRANSLATION_SYSTEM_PROMPT}

## Từ điển pháp lý → bình dân (CHỈ DÙNG NHỮNG TỪ NÀY):
${context.legalPlainDictionary.map(e => `• ${e.legal} → ${e.plain}`).join('\n')}

## Tiêu chuẩn hợp pháp cho hợp đồng ${context.contractType}:
${context.legalBaseline.requirements.join('\n')}

## Các điều khoản nguy hiểm cần cảnh báo:
${context.riskPatterns.map(p => `• ${p.description}`).join('\n')}

## Điều khoản cần phân tích:
${clause.text}

## Các con số chính trong hợp đồng này (KHÔNG được thay đổi):
${context.keyNumbers.map(n => `• ${n.label}: ${n.value}`).join('\n')}
  `;
}
```

---

## 4. Context Engineering — The Core Innovation

### 4.1 Why Context Engineering Beats Fine-Tuning

| Approach | Accuracy | Updateability | Cost | Transparency |
|----------|----------|--------------|------|-------------|
| Fine-tuned legal classifier | High for known patterns | Low (retraining needed) | High (GPU + data) | Low (black box) |
| Context-engineered LLM | Very high for any pattern | Instant (edit YAML) | Low (API only) | High (auditable prompts) |
| Pure LLM (no context) | Medium | N/A | Low | Medium |

Context engineering wins because Vietnamese law changes frequently, edge cases are infinite, and the approach is fully auditable — you can always see WHY the agent said what it said.

### 4.2 The Legal-to-Plain Dictionary — Design

The dictionary is the most important artifact in the entire project. It is:
- Human-curated by legal professionals
- Version-controlled
- Domain-tagged (labor / rental / loan / general)
- Bidirectional: legal term → plain, AND the agent won't use the legal term in its output

```yaml
# src/context/legal-plain-dictionary.yaml (excerpt)
# format: legal_term → plain_term + example usage

entries:
  - legal: "bất khả kháng"
    plain: "chuyện ngoài tầm kiểm soát (như thiên tai, chiến tranh, dịch bệnh)"
    domain: [general]
    example_usage: "Điều khoản bất khả kháng → Nếu xảy ra chuyện ngoài tầm kiểm soát như thiên tai..."

  - legal: "đơn phương chấm dứt hợp đồng"
    plain: "tự ý nghỉ/chấm dứt mà không cần bên kia đồng ý"
    domain: [labor, rental, service]
    
  - legal: "bồi thường thiệt hại thực tế"
    plain: "trả tiền đền bù cho những gì thực sự bị mất"
    domain: [general]
    
  - legal: "điều khoản phạt vi phạm"
    plain: "tiền phạt nếu bạn không làm đúng hợp đồng"
    domain: [general]
    
  - legal: "cơ chế giải quyết tranh chấp"
    plain: "cách hai bên giải quyết khi xảy ra mâu thuẫn"
    domain: [general]

  - legal: "thời hạn hợp đồng"
    plain: "hợp đồng kéo dài bao lâu"
    domain: [general]
    
  - legal: "gia hạn tự động"
    plain: "tự động tiếp tục mà không cần ký lại"
    domain: [rental, service]
    warning: "Cẩn thận: bạn có thể bị ràng buộc thêm mà không hay biết"
    
  - legal: "lãi suất trên số dư giảm dần"
    plain: "tính lãi trên số tiền bạn còn nợ thực tế"
    domain: [loan]
    
  - legal: "lãi suất trên dư nợ ban đầu"
    plain: "tính lãi trên tổng tiền vay ban đầu dù bạn đã trả bớt"
    domain: [loan]
    warning: "Phương pháp này tốn kém hơn nhiều cho người vay"

  - legal: "thỏa thuận không cạnh tranh"
    plain: "cam kết không làm việc cho đối thủ sau khi nghỉ"
    domain: [labor, service]
    
  - legal: "quyền sở hữu trí tuệ"
    plain: "ai được giữ bản quyền sản phẩm làm ra"
    domain: [service, labor]
    
  - legal: "miễn trừ trách nhiệm"
    plain: "bên này không chịu trách nhiệm nếu..."
    domain: [general]
    
  - legal: "bảo lưu quyền"
    plain: "bên này giữ quyền được làm..."
    domain: [general]
    
  - legal: "tiền đặt cọc"
    plain: "tiền giữ chỗ bạn trả trước, thường sẽ được trả lại"
    domain: [rental]
    
  - legal: "tiền thế chân"
    plain: "tiền ký quỹ, dùng bù nếu bạn vi phạm"
    domain: [rental]
    
  - legal: "hao mòn tự nhiên"
    plain: "hỏng vì dùng lâu — bình thường, không phải lỗi của bạn"
    domain: [rental]
```

### 4.3 Legal Baseline System

For each contract type, codified "what the law actually says":

```yaml
# src/context/contract-benchmarks/labor-contract-vn.yaml
contract_type: "Hợp đồng Lao động"
governing_law: "Bộ luật Lao động 2019 (Luật số 45/2019/QH14)"
effective_date: "2021-01-01"

minimum_standards:
  probation_period:
    law_article: "Điều 25"
    max_days: 60
    max_days_for_executive: 180
    minimum_wage: "85% lương chính thức"
    
  working_hours:
    law_article: "Điều 105"
    max_hours_per_week: 48
    overtime_max_per_year: 200  # hours
    overtime_premium_weekday: 1.5  # 150% normal wage
    overtime_premium_weekend: 2.0  # 200%
    overtime_premium_holiday: 3.0  # 300%
    
  termination_notice:
    law_article: "Điều 35"
    indefinite_contract: "45 ngày trước"
    fixed_term_contract: "30 ngày trước"
    
  mandatory_benefits:
    law_article: "Điều 168"
    social_insurance: true    # BHXH
    health_insurance: true    # BHYT  
    unemployment_insurance: true  # BHTN

illegal_clauses:
  - description: "Phạt tiền người lao động khi nghỉ việc trước hạn"
    law_article: "Điều 17 khoản 4 — không được phép"
    severity: ILLEGAL
    
  - description: "Cấm người lao động tham gia công đoàn"
    law_article: "Điều 175 khoản 1"
    severity: ILLEGAL
    
  - description: "Yêu cầu đặt cọc/ký quỹ từ người lao động"
    law_article: "Điều 17 khoản 2"
    severity: ILLEGAL
    
  - description: "Lương dưới mức lương tối thiểu vùng"
    law_article: "Điều 91"
    severity: ILLEGAL
    note: "Lương tối thiểu vùng 2025: Vùng I: 4.960.000đ, Vùng II: 4.410.000đ, Vùng III: 3.860.000đ, Vùng IV: 3.450.000đ"

commonly_unfair_not_illegal:
  - description: "Thời gian thử việc > 30 ngày cho lao động phổ thông"
    note: "Hợp pháp nhưng bất lợi — luật cho phép tối đa 60 ngày nhưng thông thường chỉ 30"
    
  - description: "Điều khoản không cạnh tranh kéo dài > 12 tháng"
    note: "Thường không thể thi hành theo luật nếu > 12 tháng và không có bồi thường"
```

```yaml
# src/context/contract-benchmarks/rental-contract-vn.yaml
contract_type: "Hợp đồng Thuê nhà"
governing_law: "Bộ luật Dân sự 2015 + Luật Nhà ở 2023"

tenant_rights:
  eviction_notice:
    law_article: "Điều 132 Luật Nhà ở 2023"
    minimum_notice_days: 30
    note: "Chủ nhà phải báo trước ít nhất 30 ngày trừ vi phạm nghiêm trọng"
    
  deposit_return:
    law_article: "Điều 329 Bộ luật Dân sự 2015"
    max_days_to_return: 30
    deduction_rules: "Chỉ được khấu trừ thiệt hại vượt quá hao mòn tự nhiên"
    
  maintenance_responsibility:
    major_repairs: "Chủ nhà chịu (kết cấu nhà, hệ thống điện nước chính)"
    minor_repairs: "Người thuê chịu (bóng đèn, đồ dùng nhỏ)"

illegal_clauses:
  - description: "Tăng giá thuê trong thời hạn hợp đồng đã ký"
    severity: ILLEGAL
    unless: "Có điều khoản điều chỉnh giá rõ ràng trong hợp đồng"
    
  - description: "Cắt điện/nước để ép người thuê dọn ra"
    law_article: "Điều 132 Luật Nhà ở 2023"
    severity: ILLEGAL
    
  - description: "Không trả tiền đặt cọc khi hợp đồng hết hạn bình thường"
    severity: ILLEGAL

predatory_patterns:
  - pattern: "phí quản lý không rõ ràng"
    risk: HIGH
    warning: "Nếu không có số tiền cụ thể, chủ nhà có thể tăng bất kỳ lúc nào"
    
  - pattern: "điều khoản chấm dứt không đối xứng"
    description: "Chủ nhà có thể chấm dứt ngắn hơn người thuê"
    risk: MEDIUM
    
  - pattern: "tiền đặt cọc > 3 tháng"
    risk: MEDIUM
    warning: "Không có quy định pháp luật cụ thể nhưng > 3 tháng là bất thường"
```

---

## 5. Legal-to-Plain Dictionary System

### 5.1 Dictionary Completeness Strategy

The dictionary is built in three phases:
1. **Core 200 terms** (at launch): most common legal terms across all contract types
2. **Domain-specific 100+ terms** (per contract type): specialized terms for each domain
3. **User-reported terms** (ongoing): when agent encounters unknown legal term, flag for human review and dictionary update

### 5.2 Term Translation Quality Standards

Every dictionary entry must meet:
- **Accuracy**: the plain translation must capture the EXACT legal meaning, not a simplified version
- **Specificity**: "thực hiện nghĩa vụ" → "làm đúng những gì bạn đã cam kết" (not just "thực hiện")
- **Context-preservation**: some terms have different meanings in different contract types — these must have multiple entries
- **Numbers**: any term involving numbers must preserve the numbers exactly

### 5.3 The Contrast Mechanism (Key Innovation)

For pairs where the legal version is deceptive by design:

```yaml
contrasting_pairs:
  - legal_favorable: "lãi suất theo dư nợ giảm dần"
    legal_deceptive: "lãi suất trên dư nợ ban đầu"
    plain_favorable: "lãi tính trên tiền còn nợ thực tế — mỗi tháng số tiền lãi giảm dần"
    plain_deceptive: "lãi tính trên toàn bộ tiền vay ban đầu, dù bạn đã trả bao nhiêu — tổng lãi cao hơn"
    impact_example: "Vay 100 triệu 12 tháng: phương pháp dư nợ gốc bạn trả ~13 triệu lãi, phương pháp ban đầu bạn trả ~26 triệu lãi"
    
  - legal_favorable: "thông báo chấm dứt 30 ngày"
    legal_deceptive: "quyền chấm dứt tức thời vì lý do hợp lý"
    plain_favorable: "cần báo trước 30 ngày — cả hai bên đều cần thời gian"
    plain_deceptive: "bên kia có thể chấm dứt ngay mà không cần báo trước, bất kỳ lúc nào họ muốn"
```

---

## 6. Component Specifications

### 6.1 Document Processor (`src/agents/document-processor/`)

**Image Pre-processing Pipeline:**
```python
# src/tools/image-preprocessor.py

from PIL import Image, ImageEnhance, ImageFilter
import cv2
import numpy as np

def preprocess_contract_photo(image_bytes: bytes) -> bytes:
    """Prepare contract photo for Vision API text extraction."""
    
    img = cv2.imdecode(np.frombuffer(image_bytes, np.uint8), cv2.IMREAD_COLOR)
    
    # Step 1: Deskew (correct tilt from handheld camera)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    angle = detect_rotation_angle(gray)
    if abs(angle) > 0.5:
        img = rotate_image(img, angle)
    
    # Step 2: Denoise
    img = cv2.fastNlMeansDenoisingColored(img, h=10)
    
    # Step 3: Enhance contrast (for faded or low-contrast prints)
    pil_img = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    enhancer = ImageEnhance.Contrast(pil_img)
    pil_img = enhancer.enhance(1.5)
    
    # Step 4: Binarize for text clarity (if grayscale document)
    if is_mostly_black_and_white(pil_img):
        pil_img = pil_img.convert('L')
        pil_img = pil_img.point(lambda x: 255 if x > 128 else 0, '1')
        pil_img = pil_img.convert('RGB')
    
    # Step 5: Resize to optimal OCR resolution (300 DPI equivalent)
    target_width = 2480  # A4 at 300 DPI
    if pil_img.width < target_width:
        ratio = target_width / pil_img.width
        new_height = int(pil_img.height * ratio)
        pil_img = pil_img.resize((target_width, new_height), Image.LANCZOS)
    
    return image_to_bytes(pil_img, format='JPEG', quality=95)
```

**Vision API Text Extraction:**
```typescript
// src/agents/document-processor/vision-extractor.ts

async function extractContractText(
  imageBase64: string,
  pageNumber: number,
  totalPages: number
): Promise<ExtractionResult> {
  
  const response = await anthropicClient.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [{
      role: "user",
      content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
        {
          type: "text",
          text: `Extract ALL text from this contract document image.
          
Page ${pageNumber} of ${totalPages}.

Instructions:
- Extract EVERY word, number, and punctuation mark exactly as written
- Preserve: article numbers (Điều 1, Khoản 2, etc.), bold/underlined text markers
- Preserve: blank lines between clauses (important for structure)  
- For Vietnamese text: ensure all tone marks are correctly transcribed
- For handwritten signatures or stamps: note "[Chữ ký]" or "[Con dấu]"
- For filled-in blanks: include the written value
- Do NOT interpret or summarize — only transcribe

Output the exact text with structure preserved.`
        }
      ]
    }]
  });
  
  return {
    text: response.content[0].text,
    pageNumber,
    confidence: assessConfidence(response),
  };
}
```

### 6.2 Contract Classifier (`src/agents/contract-classifier/`)

```typescript
interface ContractClassification {
  type: 'LABOR' | 'RENTAL' | 'LOAN' | 'SERVICE' | 'FRANCHISE' | 'UNKNOWN';
  confidence: number;
  
  parties: {
    party_a: { name: string; role: string };  // e.g., "Công ty ABC", "Bên thuê"
    party_b: { name: string; role: string };  // e.g., "Nguyễn Văn A", "Người lao động"
  };
  
  jurisdiction: 'VIETNAM' | 'FOREIGN' | 'MIXED';
  
  key_numbers: {
    label: string;
    value: string;
    unit?: string;
  }[];
  
  date_signed?: string;
  effective_date?: string;
  expiry_date?: string;
  
  total_pages?: number;
  pages_provided: number;
  is_complete: boolean;
}
```

### 6.3 Clause Extractor (`src/agents/clause-extractor/`)

Vietnamese contracts use these structural patterns:
```
Điều 1: [Title]
  1.1 [Sub-clause]
  1.2 [Sub-clause]
  
Điều 2: [Title]
  a) [Sub-clause]
  b) [Sub-clause]
  
CHƯƠNG I: [Chapter]
  Điều 1...
```

Extraction handles all formats:
```typescript
function extractClauses(rawText: string): Clause[] {
  // Primary: detect "Điều N:" or "Điều N." headers
  // Secondary: detect "CHƯƠNG" or "MỤC" section headers
  // Tertiary: detect numbered/lettered sub-clauses
  // Fallback: paragraph-based splitting for unstructured contracts
  
  const clauses: Clause[] = [];
  
  // Regex patterns for Vietnamese contract structure
  const ARTICLE_HEADER = /^(Điều\s+\d+[.:]|Khoản\s+\d+[.:]|CHƯƠNG\s+[IVX]+)/m;
  const SUB_CLAUSE = /^\s+([a-z]\)|[0-9]+\.|[0-9]+\))/m;
  
  // ... splitting logic
  
  return clauses.map((c, i) => ({
    id: i + 1,
    article_number: c.articleNumber,
    title: c.title,
    text: c.fullText,
    sub_clauses: c.subClauses,
  }));
}
```

### 6.4 Plain Language Translator (`src/agents/plain-language-translator/`)

The translation prompt is the most carefully engineered component:

```typescript
async function translateClause(
  clause: Clause,
  context: AnalysisContext,
  contractType: ContractType
): Promise<TranslationResult> {
  
  // Select relevant dictionary entries (semantic matching)
  const relevantDictEntries = await selectRelevantDictEntries(
    clause.text, 
    context.legalPlainDictionary,
    contractType
  );
  
  const prompt = `
Bạn đang giúp một người bình thường hiểu một điều khoản hợp đồng.
Người này chưa học luật. Hãy giải thích như thể bạn đang nói chuyện với họ ngoài đời.

QUY TẮC TUYỆT ĐỐI:
- Không dùng bất kỳ thuật ngữ pháp lý nào trong câu trả lời
- Giữ nguyên 100% các con số: tiền, ngày, phần trăm
- Nói thẳng điều khoản này có tốt hay xấu cho người ký
- Xưng hô: gọi người đọc là "bạn"
- Độ dài: ngắn gọn, tối đa 5 câu cho phần giải thích

TỪ ĐIỂN BẮT BUỘC SỬ DỤNG (khi gặp những từ này, PHẢI dùng bản dịch bình dân):
${relevantDictEntries.map(e => `• "${e.legal}" → nói thành "${e.plain}"`).join('\n')}

ĐIỀU KHOẢN CẦN GIẢI THÍCH:
"""
${clause.text}
"""

HÃY TRẢ LỜI THEO ĐÚNG FORMAT NÀY:

📌 Điều khoản này nói gì:
[Giải thích bằng tiếng thường, không dùng thuật ngữ pháp lý. Tối đa 3 câu.]

💼 Điều này có nghĩa là với BẠN:
[Cụ thể: bạn phải làm gì / không được làm gì / điều gì có thể xảy ra với bạn. Tối đa 2 câu.]

🎯 Mức độ: [🔴 Nguy hiểm cao | 🟠 Cần chú ý | 🟡 Bình thường | 🟢 Có lợi cho bạn]

[Chỉ khi là 🔴 hoặc 🟠]: Cụ thể hơn: [1 câu về điều tệ nhất có thể xảy ra từ điều khoản này]
`;

  const response = await anthropicClient.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 512,
    temperature: 0.1,  // Low temperature: factual, consistent
    system: PLAIN_LANGUAGE_SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }]
  });
  
  return parseTranslationResponse(response.content[0].text, clause);
}
```

### 6.5 Risk Analyzer (`src/agents/risk-analyzer/`)

```typescript
interface RiskFlag {
  clause_id: number;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW' | 'BENEFICIAL';
  risk_category: RiskCategory;
  
  // Is this clause illegal under Vietnamese law?
  is_potentially_illegal: boolean;
  law_reference?: string;  // "Điều 17 BLLĐ 2019"
  
  // Plain language specific risk
  specific_harm: string;    // "Nếu ký điều này, bạn có thể bị..."
  example_scenario: string; // Real-world scenario of this clause triggering
  
  // Actionable guidance
  negotiation_tip?: string; // "Bạn có thể đề nghị sửa thành..."
  comparison_to_law: string; // "Luật quy định..." vs "Hợp đồng này nói..."
}

// Risk category enumeration
type RiskCategory =
  | 'FINANCIAL_PENALTY'          // Phạt tiền
  | 'TERMINATION_RISK'           // Bị chấm dứt đột ngột
  | 'DEPOSIT_RISK'               // Mất tiền cọc
  | 'RESTRICTIVE_COVENANT'       // Hạn chế quyền tự do
  | 'AUTO_RENEWAL_TRAP'          // Tự động gia hạn bất lợi
  | 'ONE_SIDED_RIGHTS'           // Quyền không đối xứng
  | 'HIDDEN_COSTS'               // Chi phí ẩn
  | 'VAGUE_OBLIGATIONS'          // Nghĩa vụ mơ hồ
  | 'DISPUTE_LIMITATION'         // Hạn chế quyền khiếu nại
  | 'DATA_PRIVACY'               // Quyền riêng tư
  | 'INTELLECTUAL_PROPERTY'      // Quyền sở hữu trí tuệ
  | 'ILLEGAL_CLAUSE';            // Vi phạm pháp luật
```

**Risk Pattern Matching:**
```typescript
// Fast pre-filter before LLM analysis
function detectRiskPatternsQuick(
  clauseText: string,
  riskPatterns: RiskPattern[]
): QuickRiskResult[] {
  
  const results: QuickRiskResult[] = [];
  
  for (const pattern of riskPatterns) {
    // Regex matching on Vietnamese text (normalized)
    const normalizedClause = normalizeVietnamese(clauseText);
    const normalizedPattern = normalizeVietnamese(pattern.trigger_phrase);
    
    if (normalizedClause.includes(normalizedPattern)) {
      results.push({
        pattern_id: pattern.id,
        risk_level: pattern.default_risk,
        quick_explanation: pattern.quick_explanation,
        requires_deep_analysis: pattern.context_dependent,
      });
    }
  }
  
  return results;
}
```

### 6.6 Report Generator (`src/agents/report-generator/`)

```typescript
interface ContractReport {
  // Section 1: Quick Summary
  summary: {
    contract_type: string;
    parties: string;
    key_numbers: string[];     // Duration, amount, etc.
    overall_risk: 'HIGH' | 'MEDIUM' | 'LOW' | 'FAIR';
    headline: string;          // "Hợp đồng này có 3 điều khoản nguy hiểm"
  };
  
  // Section 2: Clause-by-Clause
  clauses: {
    id: number;
    original_text: string;     // The actual clause (collapsible)
    plain_explanation: string; // Plain Vietnamese translation
    means_for_you: string;     // Personal implication
    risk_level: RiskLevel;
    risk_explanation?: string; // Only for HIGH/MEDIUM
  }[];
  
  // Section 3: Risk Summary
  risks: {
    count_high: number;
    count_medium: number;
    risk_list: {
      severity: 'HIGH' | 'MEDIUM';
      title: string;           // Short risk name
      description: string;     // "Nếu ký điều này..."
      clause_reference: string;
      is_illegal: boolean;
      law_reference?: string;
      negotiation_tip?: string;
    }[];
  };
  
  // Section 4: Before-You-Sign Checklist
  checklist: {
    questions_to_ask: string[];   // "Hỏi bên kia về..."
    items_to_negotiate: string[]; // "Yêu cầu sửa..."
    items_to_verify: string[];    // "Kiểm tra lại..."
  };
  
  // Section 5: Legal Disclaimer (ALWAYS PRESENT)
  disclaimer: string;  // Non-negotiable legal disclaimer
}
```

---

## 7. Contract Type Coverage

### 7.1 Phase 1 Supported Types

| Contract Type | Vietnamese Name | Coverage |
|--------------|----------------|----------|
| Employment | Hợp đồng lao động | ✅ Full |
| Rental (residential) | Hợp đồng thuê nhà ở | ✅ Full |
| Consumer loan | Hợp đồng vay tiêu dùng | ✅ Full |
| Freelance service | Hợp đồng dịch vụ | ✅ Partial |

### 7.2 Phase 2 Additions
- Franchise/agency agreements (hợp đồng đại lý, nhượng quyền)
- Land use rights transfer (hợp đồng chuyển nhượng QSDĐ)
- Insurance contracts (hợp đồng bảo hiểm)
- Commercial leases (hợp đồng thuê mặt bằng kinh doanh)

### 7.3 Out of Scope
- Complex corporate M&A contracts → recommend specialized legal counsel
- International/cross-border contracts with foreign law
- Financial derivatives, securities contracts
- Government procurement contracts

---

## 8. Report Format Specification

### 8.1 The "Màn hình đầu tiên" Principle

The report is designed so that the FIRST SCREEN the user sees answers:
1. "Đây là hợp đồng gì?"
2. "Tôi có nên lo lắng không?" (color-coded risk indicator)
3. "Điều quan trọng nhất tôi cần biết là gì?" (top 2 risks)

The user should never have to scroll to understand if this contract is dangerous.

### 8.2 Mobile-First Report Layout

```
┌──────────────────────────────────────────────────┐
│  📄 HỢP ĐỒNG LAO ĐỘNG                            │
│  Công ty ABC ↔ Nguyễn Văn A                       │
│  Thời hạn: 1 năm | Lương: 10.000.000đ/tháng     │
│                                                    │
│  ⚠️ ĐÁNH GIÁ TỔNG QUAN: NGUY HIỂM VỪA           │
│  Có 2 điều khoản cần chú ý đặc biệt              │
│                                                    │
│  🔴 ĐIỀU CẦN BIẾT NGAY:                          │
│  • Điều 8: Bị phạt 2 tháng lương nếu nghỉ sớm  │
│    (→ Điều này CÓ THỂ trái pháp luật)           │
│  • Điều 12: Tự động gia hạn 1 năm nếu không    │
│    thông báo trước 30 ngày                        │
│                                                    │
│  [📋 Xem chi tiết từng điều khoản]               │
│  [✅ Danh sách việc cần làm trước khi ký]        │
└──────────────────────────────────────────────────┘
```

### 8.3 Clause Detail Format

```
┌──────────────────────────────────────────────────┐
│  ĐIỀU 8: TRÁCH NHIỆM KHI CHẤM DỨT HỢP ĐỒNG     │
│                                                    │
│  📌 Điều khoản này nói gì:                       │
│  Nếu bạn tự nghỉ việc trước khi hết 1 năm hợp  │
│  đồng, bạn phải nộp cho công ty số tiền bằng    │
│  2 tháng lương.                                   │
│                                                    │
│  💼 Điều này có nghĩa là với BẠN:                │
│  Ví dụ lương 10 triệu/tháng → nếu nghỉ sớm,   │
│  bạn mất ngay 20 triệu.                           │
│                                                    │
│  🔴 Nguy hiểm cao                                 │
│  ⚖️ Điều 17 BLLĐ 2019 cấm dùng tiền phạt để   │
│  giữ người lao động ở lại. Điều này CÓ THỂ      │
│  không có hiệu lực pháp luật.                     │
│                                                    │
│  💡 Bạn có thể đề nghị:                          │
│  "Xóa khoản phạt này — đây là điều không hợp   │
│  lệ theo Bộ luật Lao động 2019."                 │
│                                                    │
│  [Xem nguyên văn điều khoản ▼]                   │
└──────────────────────────────────────────────────┘
```

---

## 9. Data Flow (E2E)

### 9.1 Happy Path — Photo of Labor Contract

```
User uploads photo of 3-page labor contract
  ↓ (Image pre-processing)
Deskew → Denoise → Contrast enhance → Resize
  ↓ (Vision API: 3 calls, one per page, parallel)
Page 1 text: "HỢP ĐỒNG LAO ĐỘNG... Điều 1..."
Page 2 text: "Điều 8... Điều 9..."
Page 3 text: "Điều 12... Chữ ký..."
  ↓ (Contract Classifier)
Type: LABOR | Parties: "Công ty ABC" + "Nguyễn Văn A"
Key numbers: Salary=10.000.000đ/month, Duration=12 months
Jurisdiction: VIETNAM
Load: labor-contract-vn.yaml + unfair-labor-clauses.yaml
  ↓ (Clause Extractor)
12 clauses identified (Điều 1 → Điều 12)
  ↓ (Parallel analysis: 12 clauses × 2 pipelines)
Pipeline A (Translator): 12 LLM calls → plain language explanations
Pipeline B (Risk): pattern matching + 3 LLM deep-analysis calls (flagged clauses)
  ↓ (Report Generator)
Summary: "Hợp đồng lao động 1 năm, lương 10 triệu/tháng. Có 2 vấn đề cần chú ý."
Clauses: 12 explained
Risks: 2 flagged (Điều 8: phạt tiền — possibly illegal; Điều 12: auto-renewal)
Checklist: 4 items
Disclaimer: appended
  ↓
User sees formatted report in 25-35 seconds
```

### 9.2 Incomplete Document Path

```
User uploads only page 1 of 5-page contract
  ↓
Classifier detects: "1 of likely 5+ pages"
  ↓
Analysis runs on available clauses
  ↓
Report includes: yellow banner "Đây chỉ là trang 1 của hợp đồng. 
  Cần xem thêm {N} trang còn lại để phân tích đầy đủ."
  ↓
Partial analysis clearly marked as incomplete
```

---

## 10. Self-Learning Knowledge System

### 10.1 Knowledge Sources

| Source | Content | Frequency | Domain |
|--------|---------|-----------|--------|
| Bộ Lao động (MOLISA) website | New labor circulars, wage updates | Monthly | Labor |
| Bộ Tư pháp (MOJ) | New legal regulations | Monthly | All |
| Bộ Xây dựng (MOC) | Rental/housing regulation changes | Quarterly | Rental |
| Thuvienphapluat.vn | Full legal text database | On update | All |
| NHNN (State Bank) | Consumer lending rate caps | Quarterly | Loan |
| Court decisions (tòa án) | Precedents on contract disputes | Monthly | All |
| Legal news (Pháp luật TP.HCM, Tuổi Trẻ luật) | Plain-language legal updates | Weekly | All |

### 10.2 KB Entry Format

```markdown
## [2025-06-01] [KB-2025-06-01-LAB-001] Lương tối thiểu vùng 2025

**Nguồn**: Nghị định 74/2024/NĐ-CP ngày 30/6/2024
**Hiệu lực**: 01/07/2024
**Domain**: [domain:labor]

### Mức lương tối thiểu vùng 2025 (áp dụng từ 01/07/2024)
- Vùng I (HCM, Hà Nội, trung tâm): 4.960.000 đ/tháng
- Vùng II (tỉnh lân cận): 4.410.000 đ/tháng  
- Vùng III (tỉnh khác): 3.860.000 đ/tháng
- Vùng IV (vùng xa): 3.450.000 đ/tháng

### Tác động đến phân tích hợp đồng
- Bất kỳ hợp đồng lao động nào ghi lương dưới mức này = VI PHẠM PHÁP LUẬT
- Lương thử việc tối thiểu = 85% × mức vùng tương ứng

### Cập nhật Legal Baseline
- Cập nhật `labor-contract-vn.yaml` → `minimum_standards.wages`
```

---

## 11. Privacy & Legal Ethics

### 11.1 Data Privacy

- **No storage**: contracts processed in memory only; never persisted
- **PII in contracts**: names, ID numbers, addresses seen by Vision API but not logged or stored
- **PDPA compliance**: complies with Vietnam's Nghị định 13/2023/NĐ-CP on personal data protection
- **Aggregated learning only**: anonymized risk pattern statistics may be collected for model improvement

### 11.2 Legal Ethics

The mandatory disclaimer (never removable):
```
⚖️ LƯU Ý QUAN TRỌNG: Đây là giải thích tự động bằng AI, không phải tư vấn pháp lý.
AI có thể mắc lỗi. Trước khi ký bất kỳ hợp đồng quan trọng nào, vui lòng tham 
khảo ý kiến của luật sư hoặc chuyên gia pháp lý. Bạn có thể tìm tư vấn pháp lý 
miễn phí tại: Trung tâm tư vấn pháp luật miễn phí (0982.xxxx.xx) hoặc Hội Luật gia
tỉnh/thành phố nơi bạn sinh sống.
```

### 11.3 Accuracy Limitations

The agent clearly communicates:
- "CÓ THỂ trái pháp luật" (not "CHẮC CHẮN trái pháp luật") for flagged illegal clauses
- Confidence levels where uncertainty exists
- Recommendation to verify with a lawyer for high-stakes contracts

---

## 12. Performance Targets

| Metric | Target |
|--------|--------|
| Photo OCR accuracy (clear photo) | > 98% text accuracy |
| Photo OCR accuracy (blurry/angled photo) | > 90% |
| Contract type classification accuracy | > 95% |
| End-to-end analysis (3-page contract) | < 45 seconds |
| Illegal clause detection rate (from test set) | > 90% |
| False positive rate (flagging fair clauses as risky) | < 10% |
| Plain language comprehension score (user test) | ≥ 4/5 by non-lawyers |

---

## 13. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|-----------|
| LLM hallucinates legal interpretation | Medium | High | Always cite specific law article when claiming something is illegal; require legal reference in risk flag |
| Photo quality too poor for OCR | High | Medium | Pre-processing pipeline; quality check with user prompt to retake; partial analysis with caveat |
| Law changes after knowledge update | Medium | High | Weekly KB crawl; date-stamp all legal baselines; "last verified" date in report |
| User treats output as legal advice | Medium | High | Prominent, non-dismissible disclaimer; "consult a lawyer" CTA; especially for HIGH risk findings |
| Contract in unusual format/language | Medium | Medium | Fallback to pure LLM analysis without baseline context; flag as "low confidence analysis" |
| Non-Vietnamese contract submitted | Low | Low | Detect language; note jurisdiction; analyze what's written with appropriate caveats |

---

## 14. Success Metrics

### Technical KPIs
- [ ] Illegal labor clause detection ≥ 90% on 20 test contracts with known violations
- [ ] Plain language comprehension: 8/10 non-lawyer users correctly state what a clause means after reading the explanation
- [ ] False positive rate < 10% on 20 "fair" contracts

### User Impact KPIs
- [ ] User can identify top risk before scrolling (first screen test)
- [ ] User satisfaction: "Tôi hiểu hợp đồng này hơn sau khi dùng" ≥ 4.5/5
- [ ] User action rate: ≥ 40% of HIGH risk users report asking for clause change

### Knowledge System KPIs
- [ ] New minimum wage update reflected in analysis within 48 hours of official announcement
- [ ] KB grows 5-15 entries per month automatically

---

*End of PROJECT-detail.md*
