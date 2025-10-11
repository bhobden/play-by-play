# NFL Play-by-Play Commentary System

This project fetches NFL play data, generates engaging broadcast-style commentary using a local or cloud LLM (OpenAI or Ollama), and serves the latest commentary via an API. It uses an in-memory cache for fast access and avoids duplicate processing.

## Features
- Fetches all play-by-play data for a given NFL game
- Generates concise, emotional commentary for each play using an LLM
- Stores commentary in memory and on disk, avoiding duplicates
- Serves the latest 100 commentaries via a simple API
- Supports both OpenAI and local Ollama models
- Optionally supports text-to-speech (TTS) for audio commentary

## How It Works
1. On startup, loads existing play memory from disk into a sorted in-memory cache.
2. In the background, fetches all play data for the configured game, generates commentary for each play (skipping those already in memory), and updates the cache and disk.
3. The `/latest` API endpoint returns the latest 100 broadcast-style commentaries, each prefixed with the play's period and clock.

## Setup & Usage

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd play-by-play
npm install
```

### 2. Configure
- Edit `config.js` or set environment variables for your OpenAI key, model, TTS provider, and feed URL.
- Choose your LLM provider: OpenAI or Ollama (local).

### 3. Run the App
```bash
node app.js
```
- The server will be available at [http://localhost:3000/latest](http://localhost:3000/latest)
- The first run may take a while as it generates commentary for all plays.

### 4. Using Ollama Locally
- [Ollama Download & Install Guide](https://ollama.com/download)
- Start Ollama: `ollama serve`
- Pull a model: `ollama pull llama3` (or your preferred model)

## Docker Usage

You can run this app in a Docker container:

### 1. Build the Docker image
```bash
docker build -t play-by-play .
```

### 2. Run the container
```bash
docker run -p 3000:3000 play-by-play
```

- The app will be available at [http://localhost:3000/latest](http://localhost:3000/latest)
- Make sure to configure your environment variables (see config.js or .env) as needed. You can use `-e` flags or a custom .env file with Docker if required.

## API
- `GET /latest` — Returns an array of the latest 100 broadcast-style commentaries, each prefixed with period and clock.

## Notes
- Commentary is generated in the background and cached for fast API responses.
- The system avoids duplicate processing using an in-memory Set.
- TTS is optional and can be enabled in config.

## License
MIT
