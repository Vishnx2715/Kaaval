FROM python:3.12-slim

WORKDIR /app

# Install system deps for Pillow + pillow-heif
RUN apt-get update && apt-get install -y --no-install-recommends \
    libheif-dev libde265-dev libx265-dev libjpeg-dev libwebp-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/      ./app/
COPY web/      ./web/
COPY fixtures/ ./fixtures/

# Data directory (notices DB, uploaded images, TTS audio) lives in a volume
RUN mkdir -p /app/data/audio /app/data/uploads

ENV PYTHONUNBUFFERED=1

EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
