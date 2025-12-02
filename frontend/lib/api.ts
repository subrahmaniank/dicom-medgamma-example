export interface AnalysisResult {
    metadata: Record<string, string>;
    image_base64: string;
    analysis: string;
}

const API_URL = "http://localhost:8000";

export async function analyzeDicom(file: File): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to analyze DICOM file");
    }

    return response.json();
}
