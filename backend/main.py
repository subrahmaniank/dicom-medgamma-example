from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services.dicom_service import parse_dicom
from services.llm_service import analyze_image
import io
import base64
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="MedGamma DICOM Analyzer")

import os

# Configure CORS
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "MedGamma DICOM Analyzer API is running"}

@app.post("/analyze")
async def analyze_dicom(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(('.dcm', '.dicom')):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload a DICOM file.")
    
    try:
        content = await file.read()
        metadata, image = parse_dicom(content)
        
        # Convert image to base64 for frontend display
        img_byte_arr = io.BytesIO()
        image.save(img_byte_arr, format='PNG')
        img_base64 = base64.b64encode(img_byte_arr.getvalue()).decode('utf-8')
        
        # Analyze with LLM
        analysis_result = analyze_image(image, metadata)
        
        return {
            "metadata": metadata,
            "image_base64": f"data:image/png;base64,{img_base64}",
            "analysis": analysis_result
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
