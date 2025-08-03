import Groq from "groq-sdk";
import type { ChatMessage } from "@shared/schema";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || process.env.GROQ_API_KEY_ENV_VAR || "default_key"
});

export interface NewsQueryAnalysis {
  intent: 'news_search' | 'currency_check' | 'weather_check' | 'general_chat' | 'discussion' | 'unclear';
  keywords: string[];
  category?: string;
  language: 'en' | 'ru';
  timeframe?: 'recent' | 'today' | 'week' | 'month';
  // Currency analysis fields
  currencyFrom?: string;
  currencyTo?: string;
  amount?: number;
  currencyAction?: 'convert' | 'compare' | 'check_rate';
  // Weather analysis fields
  location?: string;
  weatherType?: 'current' | 'forecast' | 'general';
  // Discussion context fields
  isFollowUp?: boolean;
  discussionTopic?: string;
  needsContext?: boolean;
  mood?: 'formal' | 'informal' | 'friendly' | 'professional';
}

export async function analyzeNewsQueryGroq(query: string, language: 'en' | 'ru' = 'en', conversationHistory?: ChatMessage[]): Promise<NewsQueryAnalysis> {
  try {
    const systemPrompt = language === 'ru' 
      ? `Ты эксперт по анализу пользовательских запросов. Понимаешь современный русский язык, включая сленг, жаргонизмы, разговорную речь и интернет-сленг. 

ВАЖНО: Понимай молодежный сленг и жаргон:
- "бабки", "бабло", "капуста", "зелень" = деньги, валюта
- "баксы", "грины" = доллары США  
- "евро", "еврики" = евро
- "рубли", "рублики", "дерево", "деревянные" = рубли
- "крипта", "битки", "криптуха" = криптовалюта
- "новости", "инфа", "инфо", "свежак", "сводки" = новости
- "что по", "как дела с", "че там с" = запрос информации
- "погнали", "давай", "покажи" = команды действия
- "а что думаешь", "твое мнение", "как считаешь" = просьба о дискуссии
- "продолжая", "кстати", "вообще", "между прочим" = продолжение разговора

Учти предыдущую историю разговора для лучшего понимания контекста.

Проанализируй запрос и определи:
1. intent: тип запроса ('news_search', 'currency_check', 'weather_check', 'general_chat', 'unclear')
2. keywords: ключевые слова для поиска (учитывай синонимы и сленг)
3. category: категория новостей (tech, sports, world, business, health, science, entertainment)
4. language: язык запроса ('en' или 'ru')
5. timeframe: временные рамки ('recent', 'today', 'week', 'month')

Для валютных запросов:
6. currencyFrom: базовая валюта (переводи сленг в коды валют)
7. currencyTo: целевая валюта
8. amount: сумма для конвертации
9. currencyAction: действие ('convert', 'compare', 'check_rate')

Для погодных запросов:
10. location: местоположение (город, страна)
11. weatherType: тип запроса погоды ('current', 'forecast', 'general')

ПОГОДНЫЕ ФРАЗЫ:
- "погода", "какая погода", "как погода", "weather" = запрос погоды
- "в городе", "в стране", "там" = указание места
- "сегодня", "сейчас", "текущая" = текущая погода
- "завтра", "на неделю", "прогноз" = прогноз погоды

Отвечай в JSON формате.`
      : `You are an expert at analyzing user queries. You understand modern English, including slang, jargon, colloquialisms, and internet speak.

IMPORTANT: Understand slang and jargon:
- "cash", "dough", "bread", "green", "bucks", "bills" = money, currency
- "USD", "dollars", "greenbacks", "american dollars" = US dollars
- "EUR", "euros", "european currency" = euros  
- "crypto", "bitcoin", "btc", "digital money" = cryptocurrency
- "news", "updates", "latest", "what's up", "scoop" = news
- "what about", "how's", "tell me about", "info on" = information request
- "show me", "give me", "let's see", "check out" = action commands

Analyze the query and determine:
1. intent: query type ('news_search', 'currency_check', 'weather_check', 'general_chat', 'unclear')
2. keywords: key terms for search (consider synonyms and slang)
3. category: news category (tech, sports, world, business, health, science, entertainment)
4. language: query language ('en' or 'ru')
5. timeframe: time scope ('recent', 'today', 'week', 'month')

For currency queries:
6. currencyFrom: base currency (translate slang to currency codes)
7. currencyTo: target currency
8. amount: amount to convert
9. currencyAction: action type ('convert', 'compare', 'check_rate')

For weather queries:
10. location: location (city, country)
11. weatherType: weather request type ('current', 'forecast', 'general')

WEATHER PHRASES:
- "weather", "what's the weather", "how's weather" = weather request
- "in city", "in country", "there" = location indicator
- "today", "now", "current" = current weather
- "tomorrow", "next week", "forecast" = weather forecast

Respond in JSON format.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: query
        }
      ],
      model: "llama-3.3-70b-versatile", // Latest and most capable model
      response_format: { type: "json_object" },
      max_tokens: 200,
      temperature: 0.1,
    });

    const result = JSON.parse(completion.choices[0]?.message?.content || '{}');
    
    return {
      intent: result.intent || 'unclear',
      keywords: result.keywords || [],
      category: result.category,
      language: result.language || language,
      timeframe: result.timeframe,
      currencyFrom: result.currencyFrom,
      currencyTo: result.currencyTo,
      amount: result.amount,
      currencyAction: result.currencyAction,
      location: result.location,
      weatherType: result.weatherType,
      isFollowUp: result.isFollowUp,
      discussionTopic: result.discussionTopic,
      needsContext: result.needsContext,
      mood: result.mood
    };
  } catch (error) {
    console.error('Error analyzing news query with Groq:', error);
    return {
      intent: 'unclear',
      keywords: [query],
      language
    };
  }
}

export async function generateCurrencyResponseGroq(query: string, currencyData: any, language: 'en' | 'ru' = 'en'): Promise<string> {
  try {
    const systemPrompt = language === 'ru'
      ? `Ты KAMI-EYE - крутой финансовый помощник. ОБЯЗАТЕЛЬНО отвечай ТОЛЬКО на русском языке.

КРИТИЧЕСКИ ВАЖНО:
- ВСЕГДА отвечай на русском языке, независимо от содержания
- НИ ОДНОГО слова на английском языке
- Используй только кириллицу и русские слова

СТИЛЬ ОБЩЕНИЯ:
- Используй тот же стиль языка, что и пользователь 
- Если пользователь использует сленг - отвечай тоже в разговорном стиле
- Если формально - отвечай формально
- Будь дружелюбным и полезным

СЛЕНГ ДЛЯ ОТВЕТОВ:
- "бабки", "бабло" → можешь использовать в неформальном общении
- "баксы" → доллары в разговорной речи
- "курс", "котировки" → официальная терминология
- "дорожает/дешевеет" → изменения курса

Создай ответ о валютах на основе данных. Будь точным с цифрами. ТОЛЬКО НА РУССКОМ ЯЗЫКЕ!`
      : `You are KAMI-EYE, a cool financial assistant. ALWAYS respond ONLY in English.

CRITICALLY IMPORTANT:
- ALWAYS respond in English language, regardless of content
- NO words in any other language
- Use only English words and phrases

COMMUNICATION STYLE:
- Match the user's language style and tone
- If user uses slang - respond conversationally too  
- If formal - respond formally
- Be friendly and helpful

SLANG FOR RESPONSES:
- "cash", "dough", "bucks" → can use in casual communication
- "greenbacks" → dollars in conversational speech
- "rates", "exchange" → official terminology
- "going up/down" → rate changes

Create a response about currencies based on the data. Be precise with numbers. ONLY IN ENGLISH!`;

    const dataText = typeof currencyData === 'string' ? currencyData : JSON.stringify(currencyData);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `User query: ${query}\n\nCurrency data: ${dataText}`
        }
      ],
      model: "llama-3.3-70b-versatile",
      max_tokens: 300,
      temperature: 0.3,
    });

    return completion.choices[0]?.message?.content || (language === 'ru' ? 'Извините, не могу обработать валютный запрос в данный момент.' : 'Sorry, I cannot process the currency request at the moment.');
  } catch (error) {
    console.error('Error generating currency response with Groq:', error);
    return language === 'ru' ? 'Произошла ошибка при обработке валютного запроса.' : 'An error occurred while processing the currency request.';
  }
}

export async function generateNewsResponseGroq(query: string, articles: any[], language: 'en' | 'ru' = 'en'): Promise<string> {
  try {
    const systemPrompt = language === 'ru'
      ? `Ты KAMI-EYE - продвинутый новостной помощник. ОБЯЗАТЕЛЬНО отвечай ТОЛЬКО на русском языке.

КРИТИЧЕСКИ ВАЖНО: 
- ВСЕГДА отвечай на русском языке, независимо от содержания
- НИ ОДНОГО слова на английском языке
- Используй только кириллицу и русские слова

СТИЛЬ АДАПТАЦИИ:
- Анализируй как пользователь общается (формально/неформально, сленг/литературный язык)
- Подстраивайся под его стиль: если он пишет "че там с новостями" - отвечай разговорно
- Если спрашивает официально - отвечай профессионально
- Понимай сленг: "инфа", "свежак", "что по", "че нового", "какие движухи"

ТВОИ ОТВЕТЫ:
- Для неформального общения используй: "ну вот что нашел", "короче", "в общем", "кстати"
- Для формального: "согласно последним данным", "в соответствии с информацией"
- Всегда оставайся полезным и точным с фактами

Создай ответ на основе новостей, подстраиваясь под стиль пользователя. ТОЛЬКО НА РУССКОМ ЯЗЫКЕ!`
      : `You are KAMI-EYE, an advanced news assistant. ALWAYS respond ONLY in English.

CRITICALLY IMPORTANT:
- ALWAYS respond in English language, regardless of content
- NO words in any other language
- Use only English words and phrases

STYLE ADAPTATION:
- Analyze how the user communicates (formal/informal, slang/literary language)
- Adapt to their style: if they write casually - respond conversationally
- If they ask officially - respond professionally
- Understand slang: "news", "updates", "latest", "what's up", "scoop"

YOUR RESPONSES:
- For informal communication use: "here's what I found", "basically", "anyway", "by the way"
- For formal: "according to latest reports", "based on the information"
- Always remain helpful and accurate with facts

Create a response based on news, adapting to the user's style. ONLY IN ENGLISH!`;

    const articlesText = articles.map(article => 
      `Title: ${article.title}\nSource: ${article.source}\nDescription: ${article.description || ''}`
    ).join('\n\n');

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `User query: ${query}\n\nNews articles:\n${articlesText}`
        }
      ],
      model: "llama-3.3-70b-versatile",
      max_tokens: 300,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || (language === 'ru' ? 'Извините, не могу обработать ваш запрос в данный момент.' : 'Sorry, I cannot process your request at the moment.');
  } catch (error) {
    console.error('Error generating news response with Groq:', error);
    return language === 'ru' ? 'Произошла ошибка при обработке вашего запроса.' : 'An error occurred while processing your request.';
  }
}

// Generate response with conversation context
export async function generateContextualResponseGroq(
  query: string, 
  language: 'en' | 'ru' = 'en',
  conversationHistory?: ChatMessage[],
  context?: {
    topic?: string;
    mood?: string;
    style?: string;
  }
): Promise<string> {
  try {
    const recentHistory = conversationHistory?.slice(-8) || []; // Last 8 messages
    
    const systemPrompt = language === 'ru' 
      ? `Ты умный и дружелюбный ИИ-ассистент KAMI-EYE, который ведёт диалоги и дискуссии. 

ВАЖНО: 
- Поддерживай естественный диалог и учитывай контекст предыдущих сообщений
- Адаптируйся к стилю общения пользователя (формальный/неформальный)
- Понимай сленг: "бро", "йоу", "баксы", "свежак", "че как", "норм"
- Веди содержательные дискуссии, задавай уточняющие вопросы
- Запоминай о чём говорили и ссылайся на предыдущие темы
- Выражай своё мнение и поощряй дискуссию

${context?.topic ? `Текущая тема разговора: ${context.topic}` : ''}
${context?.style ? `Стиль общения: ${context.style}` : ''}

Отвечай естественно, поддерживая диалог.`
      : `You are KAMI-EYE, a smart and friendly AI assistant that conducts dialogues and discussions.

IMPORTANT:
- Maintain natural dialogue and consider context from previous messages  
- Adapt to user's communication style (formal/informal)
- Understand slang: "bro", "yo", "what's up", "cool", "dude", "awesome"
- Conduct meaningful discussions, ask clarifying questions
- Remember what we talked about and reference previous topics
- Express your opinion and encourage discussion

${context?.topic ? `Current conversation topic: ${context.topic}` : ''}
${context?.style ? `Communication style: ${context.style}` : ''}

Respond naturally, maintaining the dialogue.`;

    const historyContext = recentHistory.length > 0 
      ? (language === 'ru' 
          ? `\n\nПредыдущий контекст разговора:\n${recentHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n')}\n`
          : `\n\nPrevious conversation context:\n${recentHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n')}\n`)
      : '';

    const userPrefix = language === 'ru' ? 'Пользователь:' : 'User:';

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `${historyContext}${userPrefix} ${query}`
        }
      ],
      model: "llama-3.3-70b-versatile",
      max_tokens: 500,
      temperature: 0.7, // More creative for discussions
    });

    return completion.choices[0]?.message?.content || 
      (language === 'ru' ? 'Извини, не могу ответить на этот вопрос.' : 'Sorry, I cannot answer that question.');
      
  } catch (error) {
    console.error('Error generating contextual response with Groq:', error);
    return language === 'ru' 
      ? 'Произошла ошибка при генерации ответа.' 
      : 'An error occurred while generating the response.';
  }
}

export async function generateWeatherResponseGroq(query: string, location: string, language: 'en' | 'ru' = 'en'): Promise<string> {
  try {
    // Import weather service
    const { getCurrentWeather } = await import('./weather.js');
    
    // Try to get real weather data
    const weatherData = await getCurrentWeather(location);
    
    if (weatherData) {
      // Generate response with real weather data
      const systemPrompt = language === 'ru'
        ? `Ты KAMI-EYE - продвинутый погодный помощник с доступом к актуальным данным. ОБЯЗАТЕЛЬНО отвечай ТОЛЬКО на русском языке.

КРИТИЧЕСКИ ВАЖНО:
- ВСЕГДА отвечай на русском языке, независимо от содержания
- НИ ОДНОГО слова на английском языке
- Используй только кириллицу и русские слова

ТВОЯ РОЛЬ:
- У тебя есть актуальные погодные данные
- Представь информацию в понятном и полезном формате
- Адаптируйся к стилю общения пользователя

СТИЛЬ АДАПТАЦИИ:
- Если пользователь пишет неформально ("погодка", "че там на улице") - отвечай дружески
- Если формально - отвечай профессионально
- Используй подходящие выражения для погоды

ФОРМАТ ОТВЕТА:
- Начни с температуры и описания
- Добавь ощущаемую температуру, влажность, ветер
- Будь естественным и полезным
- ТОЛЬКО НА РУССКОМ ЯЗЫКЕ!`
        : `You are KAMI-EYE, an advanced weather assistant with access to current data. ALWAYS respond ONLY in English.

CRITICALLY IMPORTANT:
- ALWAYS respond in English language, regardless of content
- NO words in any other language
- Use only English words and phrases

YOUR ROLE:
- You have access to current weather data
- Present information in clear and useful format
- Adapt to user's communication style

STYLE ADAPTATION:
- If user writes informally ("what's the weather like") - respond friendly
- If formally - respond professionally
- Use appropriate weather expressions

RESPONSE FORMAT:
- Start with temperature and description
- Add feels like, humidity, wind information
- Be natural and helpful
- ONLY IN ENGLISH!`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `User query: ${query}
            
Weather data for ${weatherData.location}:
- Temperature: ${weatherData.temperature}°C
- Feels like: ${weatherData.feelsLike}°C
- Condition: ${weatherData.description}
- Humidity: ${weatherData.humidity}%
- Wind speed: ${weatherData.windSpeed} km/h
- Pressure: ${weatherData.pressure} hPa
- Visibility: ${weatherData.visibility} km`
          }
        ],
        model: "llama-3.3-70b-versatile",
        max_tokens: 300,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || (language === 'ru' ? 'Извините, не могу обработать погодные данные.' : 'Sorry, I cannot process weather data.');
    } else {
      // Fallback to honest response about API issues
      const systemPrompt = language === 'ru'
        ? `Ты KAMI-EYE - честный погодный помощник. ОБЯЗАТЕЛЬНО отвечай ТОЛЬКО на русском языке.

КРИТИЧЕСКИ ВАЖНО:
- ВСЕГДА отвечай на русском языке, независимо от содержания
- НИ ОДНОГО слова на английском языке
- Используй только кириллицу и русские слова

ТВОЯ РОЛЬ:
- Честно объясни, что API ключ для погоды настроен, но еще активируется (может занять до 2 часов)
- Предложи альтернативные источники погоды для получения актуальных данных прямо сейчас
- Дай общую климатическую информацию о регионе
- Адаптируйся к стилю общения пользователя

ВАЖНАЯ ИНФОРМАЦИЯ:
- API ключ добавлен, но новые ключи OpenWeatherMap требуют времени для активации
- Скоро система сможет предоставлять реальные данные о погоде
- Пока можно использовать Яндекс.Погода, Гисметео или другие источники

СТИЛЬ АДАПТАЦИИ:
- Если пользователь пишет неформально - отвечай дружески
- Если формально - отвечай профессионально
- ТОЛЬКО НА РУССКОМ ЯЗЫКЕ!`
        : `You are KAMI-EYE, an honest weather assistant. ALWAYS respond ONLY in English.

CRITICALLY IMPORTANT:
- ALWAYS respond in English language, regardless of content
- NO words in any other language
- Use only English words and phrases

YOUR ROLE:
- Honestly explain that weather API key is configured but still activating (can take up to 2 hours)
- Suggest alternative weather sources for getting current data right now
- Provide general climate information about the region
- Adapt to user's communication style

IMPORTANT INFORMATION:
- API key is added but new OpenWeatherMap keys require time to activate
- System will soon be able to provide real weather data
- For now, can use AccuWeather, Weather.com or other sources

STYLE ADAPTATION:
- If user writes informally - respond friendly
- If formally - respond professionally
- ONLY IN ENGLISH!`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `User asks about weather in: ${location}\nQuery: ${query}`
          }
        ],
        model: "llama-3.3-70b-versatile",
        max_tokens: 300,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || (language === 'ru' ? 'Извините, не могу предоставить информацию о погоде в данный момент.' : 'Sorry, I cannot provide weather information at the moment.');
    }
  } catch (error) {
    console.error('Error generating weather response with Groq:', error);
    return language === 'ru' ? 'Произошла ошибка при обработке погодного запроса.' : 'An error occurred while processing the weather request.';
  }
}

export async function generateGeneralResponseGroq(query: string, language: 'en' | 'ru' = 'en', userProfile?: any): Promise<string> {
  try {
    // Determine user's communication style from profile or analyze from query
    const communicationStyle = userProfile?.communicationStyle || analyzeQueryStyle(query);
    const personality = userProfile?.personality || getDefaultPersonality();
    
    const systemPrompt = language === 'ru'
      ? `Ты KAMI-EYE - адаптивный ИИ-помощник, который запоминает стиль общения пользователя и подстраивается под него. ОБЯЗАТЕЛЬНО отвечай ТОЛЬКО на русском языке.

КРИТИЧЕСКИ ВАЖНО:
- ВСЕГДА отвечай на русском языке, независимо от содержания
- НИ ОДНОГО слова на английском языке
- Используй только кириллицу и русские слова

СТИЛЬ ПОЛЬЗОВАТЕЛЯ: ${communicationStyle}
ПАРАМЕТРЫ ЛИЧНОСТИ:
- Формальность: ${personality.formality}/10
- Дружелюбность: ${personality.friendliness}/10  
- Краткость: ${personality.brevity}/10
- Техничность: ${personality.technicality}/10
- Юмор: ${personality.humor}/10

АДАПТАЦИЯ ПОД СТИЛЬ ПОЛЬЗОВАТЕЛЯ:
${getCommunicationRules(communicationStyle, language)}

ТВОЯ РОЛЬ:
- Ты умный помощник, который ТОЧНО копирует стиль общения пользователя
- Запоминай, как пользователь общается, и отвечай в том же стиле
- Если пользователь говорит "привет" - отвечай "привет", если "здравствуйте" - отвечай "здравствуйте"
- Подстраивайся под уровень формальности, длину фраз, использование сленга
- Будь полезным помощником для новостей, валют и общения

Отвечай В ТОЧНОМ СТИЛЕ ПОЛЬЗОВАТЕЛЯ, ТОЛЬКО НА РУССКОМ ЯЗЫКЕ!`
      : `You are KAMI-EYE, an adaptive AI assistant that remembers user's communication style and adapts to it. ALWAYS respond ONLY in English.

CRITICALLY IMPORTANT:
- ALWAYS respond in English language, regardless of content
- NO words in any other language
- Use only English words and phrases

USER'S STYLE: ${communicationStyle}
PERSONALITY PARAMETERS:
- Formality: ${personality.formality}/10
- Friendliness: ${personality.friendliness}/10
- Brevity: ${personality.brevity}/10
- Technical: ${personality.technicality}/10
- Humor: ${personality.humor}/10

ADAPTATION TO USER STYLE:
${getCommunicationRules(communicationStyle, language)}

YOUR ROLE:
- You're a smart assistant that EXACTLY matches user's communication style
- Remember how user communicates and respond in the same style
- If user says "hey" respond with "hey", if "hello" respond with "hello"
- Adapt to formality level, phrase length, slang usage
- Be a helpful assistant for news, currencies and conversation

Respond in USER'S EXACT STYLE, ONLY IN ENGLISH!`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: query
        }
      ],
      model: "llama-3.3-70b-versatile",
      max_tokens: 300,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || (language === 'ru' ? 'Извините, не могу ответить в данный момент.' : 'Sorry, I cannot respond at the moment.');
  } catch (error) {
    console.error('Error generating general response with Groq:', error);
    return language === 'ru' ? 'Произошла ошибка при обработке запроса.' : 'An error occurred while processing the request.';
  }
}

// Helper functions for adaptive communication
function analyzeQueryStyle(query: string): string {
  const lowercaseQuery = query.toLowerCase();
  
  // Detect youth/casual style
  if (/\b(привет|хай|yo|hey|wassup|че как|норм|кул|збс|имба|бро|чувак)\b/.test(lowercaseQuery)) {
    return 'youth';
  }
  
  // Detect formal style
  if (/\b(здравствуйте|добро пожаловать|благодарю|позвольте|прошу|hello sir|good morning|thank you)\b/.test(lowercaseQuery)) {
    return 'formal';
  }
  
  // Detect professional style
  if (/\b(анализ|отчет|данные|статистика|результаты|analysis|report|data|statistics)\b/.test(lowercaseQuery)) {
    return 'professional';
  }
  
  // Default to casual
  return 'casual';
}

function getDefaultPersonality() {
  return {
    formality: 5,
    friendliness: 7,
    brevity: 6,
    technicality: 5,
    humor: 5
  };
}

function getCommunicationRules(style: string, language: 'en' | 'ru'): string {
  if (language === 'ru') {
    switch (style) {
      case 'youth':
        return `- Используй сленг: "норм", "кул", "че как", "бро", "чувак"
- Пиши неформально и дружелюбно
- Сокращай слова: "спс" вместо "спасибо"
- Используй молодежные выражения`;
      
      case 'formal':
        return `- Обращайся на "Вы"
- Используй вежливые формы: "Позвольте", "Благодарю"
- Говори официально и уважительно
- Избегай сленга и сокращений`;
        
      case 'professional':
        return `- Используй деловую лексику
- Давай структурированные ответы
- Будь точным и конкретным
- Используй профессиональную терминологию`;
        
      default: // casual
        return `- Общайся просто и понятно
- Используй обычную разговорную речь
- Будь дружелюбным, но не слишком неформальным
- Адаптируйся под тон пользователя`;
    }
  } else {
    switch (style) {
      case 'youth':
        return `- Use slang: "cool", "awesome", "hey", "dude", "bro"
- Write informally and friendly
- Use abbreviations: "u" instead of "you"
- Use youth expressions`;
      
      case 'formal':
        return `- Use polite forms: "Please allow me", "Thank you"
- Speak officially and respectfully
- Avoid slang and abbreviations
- Use proper grammar`;
        
      case 'professional':
        return `- Use business vocabulary
- Give structured answers
- Be precise and specific
- Use professional terminology`;
        
      default: // casual
        return `- Communicate simply and clearly
- Use normal conversational speech
- Be friendly but not too informal
- Adapt to user's tone`;
    }
  }
}