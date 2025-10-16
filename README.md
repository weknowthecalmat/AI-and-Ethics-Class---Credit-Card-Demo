# Prompt Engineering Game

A Next.js application that helps students learn prompt engineering through practical exercises. Progress through 7 levels of increasing difficulty, from basic queries to complex data transformations using real-world credit card customer data.

## Features

- 7 progressive levels with increasing complexity
- Real-time validation against expected JSON outputs
- Support for multiple LLM models via OpenRouter
- Model comparison lab for side-by-side testing
- Progress tracking with localStorage persistence
- Sample data visualization

## Prerequisites

- Node.js 18+ and npm
- OpenRouter API key

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and add your OpenRouter API key:
   ```bash
   OPENROUTER_API_KEY=your_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Game Structure

- **Level 1**: Basic data querying
- **Level 2**: One-shot prompting with examples
- **Level 3**: Multi-condition filtering and sorting
- **Level 4**: Aggregation and statistics
- **Level 5**: Complex data ranking
- **Level 6**: Custom metric computation
- **Level 7**: Multi-constraint optimization

## Project Structure

```
├── app/
│   ├── api/
│   │   └── llm/        # OpenRouter API integration
│   ├── game/          # Main game interface
│   └── lab/           # Model comparison lab
├── components/        # Reusable UI components
├── lib/              # Utilities and helpers
└── public/
    └── data/         # JSON data files
```

## Available Models

- OpenRouter Auto (Recommended)
- GPT-4 Turbo
- Claude 3 Sonnet
- Gemini Pro

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## License

MIT
