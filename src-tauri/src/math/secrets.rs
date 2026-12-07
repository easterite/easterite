use regex::Regex;
use serde::Serialize;
use std::fs;
use std::path::Path;
use std::sync::OnceLock;

const MIN_LEN: usize = 16;
const ENTROPY_THRESHOLD: f64 = 4.2;

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct SecretFinding {
    pub file: String,
    pub line: usize,
    pub entropy: f64,
    pub masked_preview: String,
}

fn literal_regex() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| {
        Regex::new(r#""([^"\\\r\n]{16,})"|'([^'\\\r\n]{16,})'|`([^`\\\r\n]{16,})`"#)
            .expect("valid secret literal regex")
    })
}

pub fn shannon_entropy(s: &str) -> f64 {
    if s.is_empty() {
        return 0.0;
    }
    let mut counts = [0usize; 256];
    for &b in s.as_bytes() {
        counts[b as usize] += 1;
    }
    let len = s.len() as f64;
    counts.iter().filter(|&&c| c > 0).fold(0.0, |acc, &c| {
        let p = (c as f64) / len;
        acc - p * p.log2()
    })
}

pub fn mask_secret(s: &str) -> String {
    let chars: Vec<char> = s.chars().collect();
    if chars.len() <= 8 {
        return "****".to_string();
    }
    let prefix: String = chars[..4].iter().collect();
    let suffix: String = chars[chars.len() - 4..].iter().collect();
    format!("{prefix}****{suffix}")
}

fn is_likely_benign(s: &str) -> bool {
    let lower = s.to_ascii_lowercase();
    lower.starts_with("http://")
        || lower.starts_with("https://")
        || lower.starts_with("data:")
        || lower.starts_with("./")
        || lower.starts_with("../")
        || s.contains("${")
        || (s.contains(' ') && !s.contains("PRIVATE KEY"))
        || (s.contains('/') && !s.contains('=') && s.split('/').count() >= 3)
        || (s.contains('\\') && s.split('\\').count() >= 3)
}

pub fn scan_text(rel_path: &str, content: &str) -> Vec<SecretFinding> {
    let re = literal_regex();
    let mut findings = Vec::new();

    for (idx, line) in content.lines().enumerate() {
        for caps in re.captures_iter(line) {
            let Some(m) = caps.get(1).or_else(|| caps.get(2)).or_else(|| caps.get(3)) else {
                continue;
            };
            let val = m.as_str();
            if val.len() < MIN_LEN || is_likely_benign(val) {
                continue;
            }
            let h = shannon_entropy(val);
            if h >= ENTROPY_THRESHOLD {
                findings.push(SecretFinding {
                    file: rel_path.to_string(),
                    line: idx + 1,
                    entropy: (h * 100.0).round() / 100.0,
                    masked_preview: mask_secret(val),
                });
            }
        }
    }

    findings
}

pub fn scan_files(
    repo_path: &Path,
    cached: &[(String, String)],
    rel_files: &[String],
) -> Vec<SecretFinding> {
    let mut all = Vec::new();
    for rel in rel_files {
        if let Some((_, content)) = cached.iter().find(|(p, _)| p == rel) {
            all.extend(scan_text(rel, content));
        } else if let Ok(content) = fs::read_to_string(repo_path.join(rel)) {
            all.extend(scan_text(rel, &content));
        }
    }
    all
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn flags_and_masks_high_entropy_secret() {
        let raw = ["sk_live_", "9f8a7b6c", "5d4e3f2a", "1b0c9d8e"].concat();
        let src = format!(r#"const apiKey = "{raw}";"#);
        let findings = scan_text("src/config.ts", &src);

        assert_eq!(findings.len(), 1);
        assert_eq!(findings[0].file, "src/config.ts");
        assert_eq!(findings[0].line, 1);
        assert_eq!(findings[0].masked_preview, "sk_l****9d8e");

        let json = serde_json::to_string(&findings).unwrap();
        assert!(!json.contains(&raw));
    }

    #[test]
    fn ignores_urls_data_uris_sql_and_template_literals() {
        let src = r#"
            const msg = "this is just a normal message";
            const url = "https://api.example.com/v1/users/profile/settings";
            const img = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA";
            const sql = "SELECT id, name FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC";
            const tpl = `pk_live_${randomHex}`;
        "#;
        let findings = scan_text("src/app.ts", src);
        assert!(findings.is_empty());
    }
}
