import os
from ollama import Client
from PIL import Image
import io
from typing import Dict, Any

def analyze_image(image: Image.Image, metadata: Dict[str, Any], model_name: str = None) -> str:
    """
    Sends the image and metadata to the Ollama model for analysis.
    
    Args:
        image: The PIL Image object.
        metadata: The extracted DICOM metadata.
        model_name: The name of the Ollama model to use. If None, uses env var or default.
        
    Returns:
        The analysis string from the LLM.
    """
    
    # Get Ollama host from environment variable or default to localhost
    ollama_host = os.getenv("OLLAMA_HOST", "http://localhost:11434")
    
    # Get Model Name from environment variable or default to medgamma
    if model_name is None:
        model_name = os.getenv("MODEL_NAME", "medgamma")
        
    client = Client(host=ollama_host)
    
    # Convert image to bytes
    img_byte_arr = io.BytesIO()
    image.save(img_byte_arr, format='PNG')
    img_bytes = img_byte_arr.getvalue()
    
    # Construct prompt
    prompt = f"""
    Analyze the attached medical image.
    
    Patient Metadata:
    - Modality: {metadata.get('Modality')}
    - Body Part: {metadata.get('BodyPartExamined')}
    - Series Description: {metadata.get('SeriesDescription')}
    
    Task:
    1. Identify the body region shown in the image.
    2. Describe any visible abnormalities or findings.
    3. Provide a potential diagnosis or differential diagnosis based on the visual evidence.
    
    Format your response as a structured report.
    """
    
    try:
        response = client.generate(
            model=model_name,
            prompt=prompt,
            images=[img_bytes]
        )
        return response['response']
    except Exception as e:
        return f"Error communicating with Ollama at {ollama_host}: {str(e)}"
