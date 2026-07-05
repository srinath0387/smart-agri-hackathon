# Smart Water, Crop & Advisory System

Welcome to the hackathon prototype for the **Smart Water, Crop & Advisory System**, designed specifically for small and marginal farmers.

## Overview
This project provides an AI-powered advisory system using Google's Gemini API and Firebase, offering features like crop recommendations, disease detection, and smart irrigation alerts via Voice and SMS in local languages.

## Key Features
- 🌱 **Smart Crop Recommendation**: Uses soil, weather, and groundwater data to suggest optimal crops.
- 💧 **Smart Advisory**: Real-time irrigation and fertilizer alerts.
- 🔍 **Crop Disease Detection**: Image-based disease identification with treatment suggestions.
- 🗣️ **Voice & SMS Support**: Accessible for farmers without smartphones or those who prefer local voice interactions.

## 28. GitHub Folder Structure

```text
smart_agri_system/
├── android/                 # Android-specific build files
├── ios/                     # iOS-specific build files
├── web/                     # Web-specific build files
├── functions/               # Firebase Cloud Functions (Backend API)
│   ├── src/
│   │   ├── index.ts         # Main Cloud Functions entry point
│   │   ├── routes/          # API route handlers
│   │   └── services/        # External API wrappers (Gemini, Weather)
│   ├── package.json
│   └── tsconfig.json
├── lib/                     # Flutter App Source Code
│   ├── main.dart            # App entry point
│   ├── core/                # Core configurations, themes, constants
│   ├── features/            # Feature-based folder structure
│   │   ├── auth/            # Phone authentication feature
│   │   ├── advisory/        # Chat & Voice advisory feature
│   │   ├── crop_rec/        # Crop recommendation feature
│   │   └── disease_det/     # Camera & Vision AI feature
│   ├── services/            # Firebase and API clients
│   └── widgets/             # Reusable UI components
├── assets/                  # Images, icons, and localized audio files
├── pubspec.yaml             # Flutter dependencies
├── README.md                # Project documentation (This file)
└── ARCHITECTURE.md          # Comprehensive Architecture Diagrams and Flow
```

## Getting Started

### Prerequisites
- [Flutter SDK](https://flutter.dev/docs/get-started/install)
- [Node.js](https://nodejs.org/) (for Firebase Functions)
- A Firebase Project (with Blaze Plan for Cloud Functions)
- Gemini API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/smart_agri_system.git
   cd smart_agri_system
   ```

2. **Install Flutter Dependencies:**
   ```bash
   flutter pub get
   ```

3. **Setup Firebase:**
   - Run `flutterfire configure` to connect your Firebase project.
   - Enable Authentication, Firestore, and Storage in your Firebase console.

4. **Install Backend Dependencies:**
   ```bash
   cd functions
   npm install
   ```

5. **Set Environment Variables:**
   Add your API keys to Firebase Functions config:
   ```bash
   firebase functions:config:set gemini.key="YOUR_API_KEY" openweather.key="YOUR_API_KEY"
   ```

6. **Run the App:**
   ```bash
   cd ..
   flutter run
   ```

## Documentation
Please refer to [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture diagrams, data flows, Gemini prompts, and the complete 6-hour hackathon execution plan.
