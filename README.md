# MedGamma DICOM Analyzer

This project is a DICOM image analyzer that uses a backend API to parse and analyze DICOM files and a frontend to display the results. It leverages Ollama for LLM-based analysis of the medical images.

sample images are taken from https://www.rubomedical.com/dicom_files/


## Prerequisites

- **Python 3.12+**
- **Node.js 18+**
- **Ollama** (for local LLM inference)

## Backend Setup

The backend is built with FastAPI and uses `uv` for dependency management.

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Install dependencies:**
    If you have `uv` installed:
    ```bash
    uv sync
    ```
    Alternatively, you can use pip:
    ```bash
    pip install -r requirements.txt
    ```
    *(Note: If `requirements.txt` is not present, use `pyproject.toml` with a compatible tool or install dependencies manually listed in `pyproject.toml`)*

3.  **Configure Environment Variables:**
    Copy the sample environment file to `.env`:
    ```bash
    cp sample.env .env
    ```
    Edit `.env` if necessary (e.g., to change the Ollama model or host).

4.  **Run the Server:**
    ```bash
    python main.py
    ```
    Or using uvicorn directly:
    ```bash
    uvicorn main:app --reload
    ```
    The backend API will be available at `http://localhost:8000`.

## Frontend Setup

The frontend is a Next.js application.

1.  **Navigate to the frontend directory:**
    ```bash
    cd frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Run the Development Server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The frontend application will be available at `http://localhost:3000`.

## Running the Full Application

1.  Ensure **Ollama** is running and the configured model (default: `llava`) is pulled:
    ```bash
    ollama pull llava
    ollama serve
    ```
2.  Start the **Backend** server in one terminal.
3.  Start the **Frontend** server in another terminal.
4.  Open your browser and navigate to `http://localhost:3000`.
