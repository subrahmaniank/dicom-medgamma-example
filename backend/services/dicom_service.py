import pydicom
from PIL import Image
import numpy as np
import io
from typing import Dict, Any, Tuple

def parse_dicom(file_content: bytes) -> Tuple[Dict[str, Any], Image.Image]:
    """
    Parses a DICOM file content, extracts metadata, and converts the image.
    
    Args:
        file_content: The bytes of the DICOM file.
        
    Returns:
        A tuple containing a dictionary of metadata and a PIL Image object.
    """
    ds = pydicom.dcmread(io.BytesIO(file_content))
    
    # Extract relevant metadata
    metadata = {
        "PatientID": str(ds.get("PatientID", "Unknown")),
        "PatientName": str(ds.get("PatientName", "Unknown")),
        "Modality": str(ds.get("Modality", "Unknown")),
        "StudyDate": str(ds.get("StudyDate", "Unknown")),
        "BodyPartExamined": str(ds.get("BodyPartExamined", "Unknown")),
        "SeriesDescription": str(ds.get("SeriesDescription", "Unknown")),
    }
    
    # Convert pixel data to image
    if hasattr(ds, "pixel_array"):
        pixel_array = ds.pixel_array
        
        # Normalize to 0-255
        if pixel_array.max() > 0:
            pixel_array = pixel_array.astype(float)
            pixel_array = (pixel_array / pixel_array.max()) * 255.0
            
        pixel_array = np.uint8(pixel_array)
        
        # Handle multi-frame or 3D images (take middle slice for simplicity if 3D)
        if len(pixel_array.shape) > 2:
             # If it's a 3D volume, take the middle slice
            if len(pixel_array.shape) == 3:
                 mid_slice = pixel_array.shape[0] // 2
                 pixel_array = pixel_array[mid_slice]
            # If it's RGB, keep it as is, otherwise handle other dimensions
            elif len(pixel_array.shape) == 3 and pixel_array.shape[2] == 3:
                pass # RGB
            else:
                 # Fallback for other dimensions, just take first 2 dims
                 pixel_array = pixel_array[:, :, 0]

        image = Image.fromarray(pixel_array)
    else:
        # Create a blank image if no pixel data found
        image = Image.new('RGB', (256, 256), color='black')
        metadata["Warning"] = "No pixel data found in DICOM file."

    return metadata, image
