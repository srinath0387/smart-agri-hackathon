# Smart Water, Crop & Advisory System - Architecture Document

## 1. High-Level Architecture Diagram
```mermaid
graph TD
    Client[Flutter Mobile App] --> |Voice/SMS/UI| API[Firebase API Gateway/Cloud Functions]
    API --> Auth[Firebase Auth]
    API --> DB[(Firestore DB)]
    API --> AI[Gemini API - Text & Vision]
    API --> Maps[Google Maps API]
    API --> Weather[OpenWeather API]
    API --> Storage[Firebase Storage]
```

## 2. Low-Level Architecture Diagram
```mermaid
graph TD
    subgraph Frontend - Flutter
        UI[UI Layer] --> Bloc[BLoC/Provider State Management]
        Bloc --> Repo[Repository Layer]
        Repo --> Network[Firebase SDKs & HTTP]
    end
    subgraph Backend - Firebase
        Network --> Functions[Cloud Functions]
        Functions --> Firestore[User Data, Crop Data]
        Functions --> Storage[Crop Images]
        Functions --> External[External APIs]
    end
    subgraph External APIs
        External --> Gemini[Gemini API]
        External --> Speech[Google STT/TTS]
        External --> OW[OpenWeather]
    end
```

## 3. Data Flow Diagram
```mermaid
sequenceDiagram
    participant F as Farmer (App)
    participant C as Cloud Functions
    participant G as Gemini API
    participant D as Firestore
    F->>C: Upload Image/Ask Question
    C->>G: Process Context & Image
    G-->>C: Agronomy Advice/Disease Info
    C->>D: Save History
    C-->>F: Voice/Text Response
```

## 4. Component Diagram
```mermaid
componentDiagram
    package "Mobile App" {
        [Auth Component]
        [Advisory Component]
        [Disease Detection Component]
        [Weather Component]
    }
    package "Cloud Backend" {
        [User Service]
        [AI Processing Service]
        [Notification Service]
    }
    [Auth Component] --> [User Service]
    [Advisory Component] --> [AI Processing Service]
    [Disease Detection Component] --> [AI Processing Service]
    [AI Processing Service] --> [Notification Service]
```

## 5. Firebase Architecture
- **Authentication**: Phone Number / OTP for farmers.
- **Firestore**: NoSQL document database for user profiles, crop histories, and chat logs.
- **Cloud Storage**: Secure bucket for crop images.
- **Cloud Functions**: Serverless endpoints for processing business logic, contacting Gemini API, and sending push notifications.
- **Firebase Cloud Messaging (FCM)**: Real-time irrigation and weather alerts.

## 6. Database Schema
```mermaid
erDiagram
    FARMER ||--o{ FARM : owns
    FARM ||--o{ CROP_CYCLE : has
    CROP_CYCLE ||--o{ ADVISORY_LOG : receives
    FARMER {
        string uid PK
        string phone
        string name
        string preferredLanguage
    }
    FARM {
        string farmId PK
        string farmerId FK
        geopoint location
        number areaInAcres
        string soilType
        number groundWaterDepth
    }
    CROP_CYCLE {
        string cycleId PK
        string farmId FK
        string cropName
        date plantedDate
        string status
    }
    ADVISORY_LOG {
        string logId PK
        string cycleId FK
        string type "disease|irrigation|general"
        string message
        date timestamp
    }
```

## 7. Firestore Collections
- `users/{uid}`: Farmer profile and preferences.
- `farms/{farmId}`: Farm metadata (soil, location, water depth).
- `cropCycles/{cycleId}`: Current and past crop data.
- `advisories/{advisoryId}`: History of AI advice given.

## 8. API Design
- `POST /recommendCrop`: Input (Farm ID, Soil, Weather), Output (Crop Recommendations).
- `POST /detectDisease`: Input (Image URL, Crop Name), Output (Disease Name, Treatment).
- `POST /getAdvisory`: Input (Voice Audio/Text, Context), Output (Text/Audio Advice).
- `POST /sendAlert`: Triggered internally based on weather anomalies.

## 9. Folder Structure (Backend)
```
functions/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   ├── advisory.ts
│   │   ├── crops.ts
│   │   └── vision.ts
│   ├── services/
│   │   ├── gemini.ts
│   │   ├── weather.ts
│   │   └── firestore.ts
│   └── utils/
│       └── i18n.ts
├── package.json
└── tsconfig.json
```

## 10. Flutter Screen Flow
```mermaid
graph LR
    Splash --> Login[Phone Auth]
    Login --> Home[Dashboard]
    Home --> AddFarm[Add Farm Details]
    Home --> CropRec[Crop Recommendation]
    Home --> Disease[Disease Detection / Camera]
    Home --> Chat[Voice/Text Advisory]
    Home --> Alerts[Weather/Irrigation Alerts]
```

## 11. Backend Flow
1. API receives request.
2. Authenticate user token.
3. Fetch user context from Firestore.
4. Call relevant external API (Gemini, OpenWeather).
5. Parse response, save log to Firestore.
6. Return formatted response to Client.

## 12. Gemini Prompt Design
**System Prompt:** "You are an expert Indian Agronomist. Respond in simple language. Use the provided soil, weather, and crop data to give precise, actionable advice."
**Vision Prompt:** "Analyze this crop leaf image. Identify any disease or pest. Provide: 1. Disease Name 2. Cause 3. Immediate chemical/organic treatment."

## 13. Crop Recommendation Logic
- Fetch soil type and groundwater depth from Farm Profile.
- Fetch 30-day weather forecast.
- Pass parameters to Gemini.
- Gemini returns top 3 crops sorted by viability and yield potential.

## 14. Disease Detection Pipeline
1. Farmer takes a photo.
2. App uploads to Firebase Storage.
3. Storage trigger or HTTP call passes URL to Cloud Function.
4. Cloud Function invokes Gemini Vision API.
5. Result is translated (if needed) and returned to UI.

## 15. Irrigation Recommendation Logic
- Run daily cron job (Cloud Scheduler).
- Check `plantedDate`, crop water requirements, and current rainfall forecast.
- If (Water Required > Rainfall) AND (Days since last irrigation > Threshold):
- Send FCM Push Notification / SMS to farmer.

## 16. Weather Integration
- Fetch from OpenWeather API using Farm's Lat/Lng.
- Cache weather data in Firestore for 3 hours to reduce API calls.
- Use data for contextualizing all Gemini prompts.

## 17. Voice Pipeline
- **Input**: User speaks -> App uses Google Speech-to-Text (or Flutter speech_to_text) -> Sends text to backend.
- **Output**: Backend returns text -> App uses Google Text-to-Speech (or Flutter tts) to read aloud in local language.

## 18. SMS Pipeline
- Use Twilio or Firebase Extensions for SMS.
- Fallback for farmers without smartphones (Feature phone users).
- SMS Webhooks receive incoming texts -> Process via Cloud Functions -> Reply with SMS.

## 19. Sequence Diagram
*(See Data Flow Diagram in section 3)*

## 20. User Journey
1. **Onboarding**: Farmer signs up via OTP, adds farm size and location.
2. **Planning**: Uses "Recommend Crop" before season starts.
3. **Growth**: Receives weekly irrigation and fertilizer alerts.
4. **Issue**: Spots yellowing leaves, uses Camera to diagnose.
5. **Harvest**: Gets weather alerts for optimal harvesting days.

## 21. Deployment Architecture
- **Frontend**: Flutter Web (optional), Android APK (Primary).
- **Backend**: Firebase Cloud Functions (Node.js/TypeScript).
- **Database**: Firestore (Multi-region).
- **AI**: Google Cloud Vertex AI / Gemini API.

## 22. MVP Features (For 6-Hour Hackathon)
1. Phone Auth Mockup / Simple Login.
2. Hardcoded Farm Profile (for demo speed).
3. Gemini Chat Interface (Voice/Text).
4. Image Upload -> Gemini Vision Disease Detection.
5. Mock Weather Data.

## 23. Future Scope
- IoT Integration (Soil Moisture Sensors).
- Drone imagery analysis.
- Market price integration (e-NAM).
- Micro-lending and insurance integrations.

## 24. Google Cloud Services Used
- Firebase (Auth, Firestore, Storage, Functions, Hosting)
- Gemini Pro / Pro Vision APIs
- Google Maps API
- Google Cloud Speech-to-Text / Text-to-Speech

## 25. Security Considerations
- Firebase Security Rules (Users can only read/write their own data).
- App Check to prevent API abuse.
- API keys secured in Google Cloud Secret Manager.

## 26. Demo Flow for Judges
1. **Intro (1 min)**: Problem statement (Information gap for small farmers).
2. **Disease Detection (1.5 min)**: Show live camera capture of a sick leaf, get instant Gemini diagnosis.
3. **Voice Advisory (1.5 min)**: Ask "Should I water my crop today?" in Hindi/English, show contextual response based on mock weather.
4. **Architecture & AI (1 min)**: Briefly show the architecture diagram and Gemini prompts.

## 27. 6-Hour Development Plan
- **Hour 1**: Firebase Setup, Flutter Init, UI Shell.
- **Hour 2**: Auth & Basic Routing.
- **Hour 3**: Integrate Gemini Text API (Advisory Chat).
- **Hour 4**: Integrate Camera & Gemini Vision API.
- **Hour 5**: Voice integration (STT/TTS).
- **Hour 6**: Polish, Bug Fixes, Presentation Prep.

## 28. GitHub Folder Structure
*(See README.md for full tree)*

## 30. Presentation Architecture
- **Slide 1**: Title & Problem.
- **Slide 2**: Solution (Smart Water & Advisory).
- **Slide 3**: High-Level Architecture (The Diagram).
- **Slide 4**: The AI Advantage (Gemini Contextualization).
- **Slide 5**: Future Scope.
- **Slide 6**: Live Demo.
