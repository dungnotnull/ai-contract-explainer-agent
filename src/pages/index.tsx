import { useState, useCallback } from "react";
import Head from "next/head";
import { useRouter } from "next/router";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const router = useRouter();

  const handleFile = useCallback((f: File) => {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (!ext || !["jpg", "jpeg", "png", "webp", "pdf"].includes(ext)) {
      setError("Unsupported format. Please select a .jpg, .png, or .pdf file");
      return;
    }
    if (f.size > 20 * 1024 * 1024) {
      setError("File too large. Please select a file under 20MB");
      return;
    }
    setFile(f);
    setError(null);
  }, []);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error analyzing contract");
      }

      const report = await response.json();
      router.push({
        pathname: "/report",
        query: { data: JSON.stringify(report) },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Contract Explainer — Understand what you're signing</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main style={styles.main}>
        <div style={styles.container}>
          <h1 style={styles.title}>📄 Contract Explainer</h1>
          <p style={styles.subtitle}>
            Upload your contract — AI explains it in plain everyday language
          </p>

          <div
            style={{
              ...styles.dropZone,
              ...(dragOver ? styles.dropZoneActive : {}),
              ...(file ? styles.dropZoneHasFile : {}),
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
          >
            {file ? (
              <div style={styles.fileInfo}>
                <span style={styles.fileName}>📎 {file.name}</span>
                <button style={styles.changeButton} onClick={() => setFile(null)}>
                  Choose another file
                </button>
              </div>
            ) : (
              <div style={styles.uploadPrompt}>
                <p style={styles.uploadIcon}>📤</p>
                <p>Drag and drop your contract here</p>
                <p style={styles.uploadHint}>or</p>
                <label style={styles.fileButton}>
                  Choose file
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf,image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFile(f);
                    }}
                  />
                </label>
                <p style={styles.formatHint}>
                  Supported: contract photos (.jpg, .png) or PDFs
                </p>
              </div>
            )}
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            style={{
              ...styles.analyzeButton,
              ...(!file || loading ? styles.analyzeButtonDisabled : {}),
            }}
            disabled={!file || loading}
            onClick={handleAnalyze}
          >
            {loading ? "⏳ Analyzing..." : "🔍 Analyze Contract"}
          </button>

          {loading && (
            <div style={styles.progressContainer}>
              <div style={styles.progressBar}>
                <div style={styles.progressFill} />
              </div>
              <p style={styles.progressText}>
                Reading your contract, analyzing clauses, translating to plain language...
              </p>
            </div>
          )}

          <div style={styles.footer}>
            <p>
              ⚖️ This AI is not a lawyer. Results are for informational purposes only.
              Please consult an attorney before signing.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    minHeight: "100vh",
    backgroundColor: "#f5f5f0",
    display: "flex",
    justifyContent: "center",
    padding: "20px",
  },
  container: {
    maxWidth: "640px",
    width: "100%",
    padding: "32px 24px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    textAlign: "center",
    marginBottom: "8px",
    color: "#1a1a1a",
  },
  subtitle: {
    fontSize: "16px",
    textAlign: "center",
    color: "#555",
    marginBottom: "32px",
  },
  dropZone: {
    border: "2px dashed #ccc",
    borderRadius: "12px",
    padding: "40px 20px",
    textAlign: "center",
    cursor: "pointer",
    backgroundColor: "#fff",
    transition: "all 0.2s",
  },
  dropZoneActive: {
    borderColor: "#2563eb",
    backgroundColor: "#eff6ff",
  },
  dropZoneHasFile: {
    borderColor: "#22c55e",
    backgroundColor: "#f0fdf4",
    padding: "24px 20px",
  },
  uploadPrompt: {},
  uploadIcon: { fontSize: "40px", marginBottom: "12px" },
  uploadHint: { color: "#999", fontSize: "14px", margin: "8px 0" },
  fileButton: {
    display: "inline-block",
    backgroundColor: "#2563eb",
    color: "#fff",
    padding: "10px 24px",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
  },
  formatHint: { marginTop: "16px", fontSize: "12px", color: "#999" },
  fileInfo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    flexWrap: "wrap",
  },
  fileName: { fontSize: "16px", fontWeight: "500", color: "#1a1a1a" },
  changeButton: {
    backgroundColor: "transparent",
    border: "1px solid #ccc",
    padding: "6px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
  },
  error: {
    marginTop: "16px",
    padding: "12px 16px",
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    color: "#dc2626",
    fontSize: "14px",
  },
  analyzeButton: {
    display: "block",
    width: "100%",
    marginTop: "20px",
    padding: "14px 24px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "18px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  analyzeButtonDisabled: { opacity: 0.5, cursor: "not-allowed" },
  progressContainer: { marginTop: "24px" },
  progressBar: {
    height: "4px",
    backgroundColor: "#e5e7eb",
    borderRadius: "2px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    width: "60%",
    backgroundColor: "#2563eb",
    borderRadius: "2px",
    animation: "pulse 1.5s infinite",
  },
  progressText: {
    marginTop: "12px",
    fontSize: "14px",
    color: "#666",
    textAlign: "center",
  },
  footer: {
    marginTop: "48px",
    padding: "16px",
    backgroundColor: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#777",
    textAlign: "center",
    lineHeight: "1.6",
  },
};
