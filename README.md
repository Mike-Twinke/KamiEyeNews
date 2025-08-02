# KAMI-EYE News Browser

> AI-powered browser interface with intelligent news search, multilingual communication, and comprehensive financial information systems.

## 🌟 Overview

KAMI-EYE is an advanced AI-powered news assistant application that mimics a familiar browser interface while providing intelligent news search, chat functionality, and comprehensive discussion capabilities. The application combines a modern chat interface with news aggregation and world currency information, allowing users to interact with an AI assistant to discover news articles, check currency rates, and engage in natural conversations.

## ✨ Key Features

### 🎯 Core Capabilities
- **AI-Powered Chat**: Advanced conversational AI that understands context and adapts communication style
- **Intelligent News Search**: Real-time news aggregation with category filtering and keyword search
- **Currency Exchange**: Live exchange rates for 170+ world currencies with smart conversion
- **Weather Integration**: OpenWeatherMap API support for real-time weather data
- **Multilingual Support**: Full Russian and English language support with strict language isolation

### 🎨 User Experience
- **Browser-Style Interface**: Familiar Chrome/Firefox-inspired UI with tabs and address bar
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Dark/Light Themes**: Comprehensive theming support with system preference detection
- **Real-time Updates**: Live data feeds for currency rates and news articles

### 🤖 AI Intelligence
- **Style Adaptation**: Matches user communication style from formal to slang ("бро", "норм", "кул")
- **Intent Recognition**: Smart query classification for news, currency, weather, and general chat
- **Context Retention**: Maintains conversation context for natural dialogue flow
- **Cultural Awareness**: Adapts responses to cultural context and communication patterns

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or 20+
- PostgreSQL database (Neon serverless recommended)
- API Keys:
  - `GROQ_API_KEY` - For AI conversation (required)
  - `NEWS_API_KEY` - For news aggregation (required)
  - `OPENWEATHER_API_KEY` - For weather data (optional)

### Installation

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd kami-eye
   npm install
   ```

2. **Environment Configuration**
   ```bash
   # Add to Replit Secrets or .env file
   GROQ_API_KEY=your_groq_api_key
   NEWS_API_KEY=your_news_api_key
   OPENWEATHER_API_KEY=your_openweather_api_key  # Optional
   DATABASE_URL=your_postgresql_connection_string
   ```

3. **Database Setup**
   ```bash
   npm run db:push  # Initialize database schema
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access Application**
   - Open `http://localhost:5000` in your browser
   - Start chatting with KAMI-EYE AI assistant

## 📖 Usage Guide

### 💬 Chat Commands

#### News Queries
```
"latest news about technology"
"новости про спорт"
"what's happening in politics"
"свежие новости россии"
```

#### Currency Operations
```
"USD to EUR rate"
"курс доллара к рублю"
"convert 100 USD to RUB"
"сколько стоит евро"
```

#### Weather Requests
```
"weather in London"
"какая погода в москве"
"forecast for Tokyo"
"погода в питере"
```

#### General Conversation
```
"hello, how are you?"
"привет, как дела?"
"tell me about yourself"
"что умеешь делать?"
```

### 🌍 Language Support

**Automatic Language Detection**
- Send messages in Russian → AI responds in Russian
- Send messages in English → AI responds in English
- Perfect language isolation with zero mixing

**Style Adaptation Examples**
- Formal: "Provide currency exchange rates" → Professional response
- Casual: "yo, what's the weather like?" → Conversational response
- Slang: "че как дела бро" → "Норм, бро! Что нового?"

## 🏗️ Architecture

### Frontend Stack
- **React 18** with TypeScript
- **Vite** for fast development and builds
- **Tailwind CSS** for styling
- **shadcn/ui** components for consistent UI
- **React Query** for server state management
- **Wouter** for lightweight routing

### Backend Stack
- **Express.js** with TypeScript
- **Drizzle ORM** with PostgreSQL
- **Groq API** (llama-3.3-70b-versatile) for AI processing
- **News API** for article aggregation
- **OpenWeatherMap API** for weather data

### Key Services
- **AI Chat Service**: Natural language processing and response generation
- **News Service**: Multi-source news aggregation and search
- **Currency Service**: Real-time exchange rate calculations
- **Weather Service**: Current conditions and forecasts

## 🔧 Configuration

### API Keys Setup

#### Groq API (Required)
1. Visit [Groq Console](https://console.groq.com/)
2. Create account and generate API key
3. Add `GROQ_API_KEY` to environment

#### News API (Required)
1. Visit [News API](https://newsapi.org/)
2. Register for free tier (1000 requests/day)
3. Add `NEWS_API_KEY` to environment

#### OpenWeatherMap (Optional)
1. Visit [OpenWeatherMap API](https://openweathermap.org/api)
2. Create free account (1000 requests/day)
3. Add `OPENWEATHER_API_KEY` to environment
4. *Note: New keys take up to 2 hours to activate*

### Database Configuration
The application uses PostgreSQL with Drizzle ORM. Schema includes:
- `users` - User management and authentication
- `chat_messages` - Conversation history with metadata
- `news_articles` - Cached articles with categorization

## 🧪 Testing

### Manual Testing Commands

#### Chat API Testing
```bash
# Russian news query
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "новости россии", "language": "ru"}'

# English currency query
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "USD to EUR", "language": "en"}'

# Weather query
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "weather in London", "language": "en"}'
```

#### Direct API Endpoints
```bash
# Currency rates
curl http://localhost:5000/api/currency/rate/USD/EUR

# News by category
curl http://localhost:5000/api/news/category/technology

# Weather data (requires API key)
curl http://localhost:5000/api/weather/current/Moscow
```

### Expected Behaviors
- **Language Consistency**: Responses always match input language
- **Smart Intent Detection**: Proper classification of news/currency/weather/chat
- **Error Handling**: Graceful fallbacks when APIs are unavailable
- **Style Adaptation**: AI matches user's communication style

## 🔒 Security

- **Environment Variables**: All API keys stored securely in environment
- **Input Validation**: Zod schemas for request validation
- **Rate Limiting**: Built-in protection against API abuse
- **Error Handling**: Detailed logging without exposing sensitive data

## 📊 Performance

- **Response Times**: < 2 seconds for most queries
- **Caching**: Intelligent caching for currency rates and news articles
- **Optimization**: Parallel API calls and efficient database queries
- **Scalability**: Designed for horizontal scaling

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test thoroughly
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open Pull Request

### Code Standards
- TypeScript for type safety
- ESLint/Prettier for code formatting
- Component-based architecture
- Comprehensive error handling

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

### Common Issues

**Weather API Not Working**
- Ensure `OPENWEATHER_API_KEY` is set
- New keys take up to 2 hours to activate
- Check API key validity at OpenWeatherMap dashboard

**Currency Data Outdated**
- Currency rates update every 5-15 minutes automatically
- Check Exchange Rate API status if issues persist

**AI Responses in Wrong Language**
- Verify request includes correct `language` parameter
- System auto-detects language but explicit parameter overrides

### Contact
For technical support or feature requests, please create an issue in the repository.

---

**KAMI-EYE** - Intelligent news browsing powered by advanced AI 🚀