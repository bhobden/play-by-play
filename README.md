# Play-by-Play Commentary System

This project generates NFL play-by-play commentary using local or cloud LLMs (OpenAI or Ollama) and can optionally generate audio commentary.

## Features
- Fetches latest NFL play data
- Generates broadcast-style commentary using OpenAI or Ollama
- Text-to-speech (TTS) support

## Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd play-by-play
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file or edit `config.js` with your API keys and settings:
- `openaiKey` (if using OpenAI)
- `feedUrl` (NFL data feed)
- `ttsProvider` ("openai" or "voicerss")
- `llmProvider` ("ollama" or "openai")
- `memorySize` (context window size)

### 4. Run the app
```bash
node app.js
```
Visit [http://localhost:3000/latest](http://localhost:3000/latest) to get the latest commentary.

## Using Ollama Locally
Ollama lets you run open-source LLMs on your own machine.

### Install Ollama
- [Ollama Download & Install Guide](https://ollama.com/download)

### Start Ollama
```bash
ollama serve
```

### Add a Model
You can pull a model (e.g., Llama 3):
```bash
ollama pull llama3
```
Or use another model as configured in `commentary/ollama.js`.

### API Reference
- [Ollama API Docs](https://github.com/ollama/ollama/blob/main/docs/api.md)

## Notes
- If using Ollama with authentication, set your API key and update the code to send the `Authorization` header.
- Make sure the model name in `commentary/ollama.js` matches a model you have pulled locally.

## License
MIT
