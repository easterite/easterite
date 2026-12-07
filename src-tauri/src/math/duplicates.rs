use serde::Serialize;
use std::collections::{HashMap, HashSet};
use std::hash::{Hash, Hasher};

const MIN_NON_EMPTY_LINES: usize = 12;
const WINDOW_K: usize = 8;
const JACCARD_THRESHOLD: f64 = 0.80;
const MAX_FILE_BYTES: usize = 256 * 1024;

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct DuplicateFinding {
    pub file_a: String,
    pub start_a: usize,
    pub end_a: usize,
    pub file_b: String,
    pub start_b: usize,
    pub end_b: usize,
    pub similarity: f64,
}

struct Block {
    file: String,
    start_line: usize,
    end_line: usize,
    shingles: HashSet<u64>,
}

fn hash_token(tok: &str) -> u64 {
    let mut h = std::collections::hash_map::DefaultHasher::new();
    tok.hash(&mut h);
    h.finish()
}

fn is_keyword(s: &str) -> bool {
    matches!(
        s,
        "fn" | "let"
            | "const"
            | "var"
            | "function"
            | "return"
            | "if"
            | "else"
            | "for"
            | "while"
            | "match"
            | "def"
            | "class"
            | "import"
            | "from"
            | "export"
            | "async"
            | "await"
            | "pub"
            | "struct"
            | "enum"
            | "impl"
            | "try"
            | "catch"
            | "throw"
    )
}

fn tokenize_normalized(src: &str) -> Vec<u64> {
    let bytes = src.as_bytes();
    let mut tokens = Vec::new();
    let mut i = 0;

    while i < bytes.len() {
        let b = bytes[i];
        if b.is_ascii_whitespace() {
            i += 1;
            continue;
        }
        if (b == b'/' && i + 1 < bytes.len() && bytes[i + 1] == b'/') || b == b'#' {
            while i < bytes.len() && bytes[i] != b'\n' {
                i += 1;
            }
            continue;
        }
        if b == b'/' && i + 1 < bytes.len() && bytes[i + 1] == b'*' {
            i += 2;
            while i + 1 < bytes.len() && !(bytes[i] == b'*' && bytes[i + 1] == b'/') {
                i += 1;
            }
            i = (i + 2).min(bytes.len());
            continue;
        }
        if b == b'"' || b == b'\'' || b == b'`' {
            let quote = b;
            let start = i;
            i += 1;
            while i < bytes.len() && bytes[i] != quote && (quote == b'`' || bytes[i] != b'\n') {
                if bytes[i] == b'\\' {
                    i += 1;
                }
                i += 1;
            }
            if i < bytes.len() && bytes[i] == quote {
                i += 1;
            }
            tokens.push(hash_token(&src[start..i]));
            continue;
        }
        if b.is_ascii_digit() {
            while i < bytes.len()
                && (bytes[i].is_ascii_alphanumeric() || bytes[i] == b'.' || bytes[i] == b'_')
            {
                i += 1;
            }
            tokens.push(hash_token("NUM"));
            continue;
        }
        if b.is_ascii_alphabetic() || b == b'_' {
            let start = i;
            while i < bytes.len() && (bytes[i].is_ascii_alphanumeric() || bytes[i] == b'_') {
                i += 1;
            }
            let word = &src[start..i];
            tokens.push(hash_token(if is_keyword(word) { word } else { "ID" }));
            continue;
        }
        let ch_len = src[i..].chars().next().map_or(1, |c| c.len_utf8());
        tokens.push(hash_token(&src[i..i + ch_len]));
        i += ch_len;
    }

    tokens
}

fn shingles_for_block(src: &str) -> HashSet<u64> {
    let tokens = tokenize_normalized(src);
    if tokens.len() < WINDOW_K {
        return HashSet::new();
    }
    let mut out = HashSet::new();
    for win in tokens.windows(WINDOW_K) {
        let mut h = std::collections::hash_map::DefaultHasher::new();
        win.hash(&mut h);
        out.insert(h.finish());
    }
    out
}

fn extract_blocks(file: &str, content: &str) -> Vec<Block> {
    let mut blocks = Vec::new();
    let mut start_line = 0usize;
    let mut end_line = 0usize;
    let mut non_empty = 0usize;
    let mut buf = String::new();
    let mut brace_depth = 0i32;

    let flush = |blocks: &mut Vec<Block>, start: usize, end: usize, count: usize, text: &str| {
        if count >= MIN_NON_EMPTY_LINES {
            let shingles = shingles_for_block(text);
            if !shingles.is_empty() {
                blocks.push(Block {
                    file: file.to_string(),
                    start_line: start,
                    end_line: end,
                    shingles,
                });
            }
        }
    };

    for (idx, line) in content.lines().enumerate() {
        let line_no = idx + 1;
        let trimmed = line.trim();
        if trimmed.is_empty() {
            if brace_depth <= 0 && non_empty > 0 {
                flush(&mut blocks, start_line, end_line, non_empty, &buf);
                buf.clear();
                non_empty = 0;
                start_line = 0;
            }
            continue;
        }

        if start_line == 0 {
            start_line = line_no;
        }
        end_line = line_no;
        non_empty += 1;
        buf.push_str(line);
        buf.push('\n');

        for ch in trimmed.chars() {
            match ch {
                '{' => brace_depth += 1,
                '}' => brace_depth = (brace_depth - 1).max(0),
                _ => {}
            }
        }
    }

    if non_empty > 0 {
        flush(&mut blocks, start_line, end_line, non_empty, &buf);
    }

    blocks
}

pub fn find_duplicates(
    all_contents: &[(String, String)],
    changed_files: &[String],
) -> Vec<DuplicateFinding> {
    let changed_set: HashSet<&str> = changed_files.iter().map(|s| s.as_str()).collect();
    if changed_set.is_empty() {
        return Vec::new();
    }

    let mut blocks = Vec::new();
    for (file, content) in all_contents {
        if content.len() <= MAX_FILE_BYTES {
            blocks.extend(extract_blocks(file, content));
        }
    }

    let mut index: HashMap<u64, Vec<usize>> = HashMap::new();
    for (idx, b) in blocks.iter().enumerate() {
        for &h in &b.shingles {
            index.entry(h).or_default().push(idx);
        }
    }

    let mut findings = Vec::new();
    let mut seen_pairs: HashSet<(usize, usize)> = HashSet::new();

    for (i, ba) in blocks.iter().enumerate() {
        if !changed_set.contains(ba.file.as_str()) {
            continue;
        }
        let mut overlap: HashMap<usize, usize> = HashMap::new();
        for h in &ba.shingles {
            if let Some(list) = index.get(h) {
                for &j in list {
                    if j != i {
                        *overlap.entry(j).or_insert(0) += 1;
                    }
                }
            }
        }
        let mut candidates: Vec<(usize, usize)> = overlap.into_iter().collect();
        candidates.sort_unstable_by_key(|&(j, _)| j);
        for (j, inter) in candidates {
            let key = if i < j { (i, j) } else { (j, i) };
            if !seen_pairs.insert(key) {
                continue;
            }
            let bb = &blocks[j];
            let union = ba.shingles.len() + bb.shingles.len() - inter;
            let sim = if union == 0 { 0.0 } else { inter as f64 / union as f64 };
            if sim >= JACCARD_THRESHOLD {
                findings.push(DuplicateFinding {
                    file_a: ba.file.clone(),
                    start_a: ba.start_line,
                    end_a: ba.end_line,
                    file_b: bb.file.clone(),
                    start_b: bb.start_line,
                    end_b: bb.end_line,
                    similarity: (sim * 100.0).round() / 100.0,
                });
            }
        }
    }

    findings
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn handles_multibyte_utf8_without_panicking() {
        let tokens = tokenize_normalized("const icon = ✕; const dash = —; const x = 1;");
        assert!(!tokens.is_empty());
    }

    #[test]
    fn flags_renamed_12_line_duplicate_and_ignores_tiny_helpers() {
        let fn_a = r#"function processOrder(orderId, items, taxRate) {
  let subtotal = 0;
  for (const item of items) {
    if (item.active) {
      subtotal = subtotal + item.price * item.qty;
    }
  }
  const tax = subtotal * taxRate;
  const total = subtotal + tax;
  console.log("order", orderId, total);
  return { orderId, subtotal, tax, total };
}"#;

        let fn_b = r#"function computeInvoice(invoiceId, lines, vatRate) {
  let sum = 0;
  for (const row of lines) {
    if (row.active) {
      sum = sum + row.price * row.qty;
    }
  }
  const vat = sum * vatRate;
  const grand = sum + vat;
  console.log("invoice", invoiceId, grand);
  return { invoiceId, sum, vat, grand };
}"#;

        let tiny = "function add(a, b) {\n  return a + b;\n}\n";

        let contents = vec![
            ("src/a.ts".to_string(), format!("{tiny}\n{fn_a}\n")),
            ("src/b.ts".to_string(), format!("{tiny}\n{fn_b}\n")),
        ];
        let dups = find_duplicates(&contents, &["src/a.ts".to_string()]);

        assert_eq!(dups.len(), 1);
        assert!(dups[0].similarity >= 0.80);
        assert_eq!(dups[0].start_a, 5);
        assert_eq!(dups[0].end_a, 16);
    }

    #[test]
    fn ignores_distinct_string_literal_tables() {
        let exts = "fn is_ext(s: &str) -> bool {\n    matches!(\n        s,\n        \"js\" | \"jsx\"\n            | \"ts\"\n            | \"tsx\"\n            | \"py\"\n            | \"rs\"\n            | \"go\"\n            | \"c\"\n            | \"cpp\"\n            | \"rb\"\n            | \"lua\"\n    )\n}\n";
        let keys = "fn is_kw(s: &str) -> bool {\n    matches!(\n        s,\n        \"fn\" | \"let\"\n            | \"const\"\n            | \"var\"\n            | \"if\"\n            | \"else\"\n            | \"for\"\n            | \"while\"\n            | \"match\"\n            | \"impl\"\n            | \"pub\"\n    )\n}\n";
        let contents = vec![
            ("src/a.rs".to_string(), exts.to_string()),
            ("src/b.rs".to_string(), keys.to_string()),
        ];
        assert!(find_duplicates(&contents, &["src/a.rs".to_string()]).is_empty());
    }
}
