ollama --version
ollama pull qwen2.5:3b
ollama run qwen2.5:3b


// Agar Ollama server already running nahi hai:
ollama serve


Default local API:
http://127.0.0.1:11434

Model list test:
Invoke-RestMethod -Uri "http://127.0.0.1:11434/api/tags"