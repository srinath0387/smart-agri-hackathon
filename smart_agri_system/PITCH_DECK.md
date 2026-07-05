# Pitch Deck Outline & Script
**Smart Water, Crop & Advisory System**

## Slide 1: Title & Problem (1 Minute)
**Visual**: Large title, logos (GDG, Google Cloud, Flutter), and a split image showing a struggling farm vs. a thriving farm.
**Script**: 
> "Good afternoon judges. We are team [Your Team Name]. Today, small and marginal farmers in India face a critical information gap. They rely on outdated knowledge and guesswork for irrigation, fertilization, and disease management, which leads to crop failure and water wastage. They need expert agronomist advice, but it's inaccessible and not in their local language. Our solution bridges this gap."

## Slide 2: The Solution (30 Seconds)
**Visual**: Bullet points of key features: AI Crop Recommendation, Real-time Advisory, Disease Detection. Mobile app mockup on screen.
**Script**: 
> "Introducing the Smart Water, Crop & Advisory System. A Flutter-based mobile platform powered by Firebase and Gemini AI. We provide farmers with hyper-local, context-aware advice via Voice, SMS, and an intuitive app interface. It's like having a senior agronomist right in their pocket."

## Slide 3: High-Level Architecture (30 Seconds)
**Visual**: The Mermaid architecture diagram from `ARCHITECTURE.md`.
**Script**: 
> "Our architecture is built for scale and simplicity. The frontend is built in Flutter for cross-platform reach. We use Firebase for Auth and Firestore to store farm profiles. The magic happens in our Firebase Cloud Functions, which securely orchestrate data from OpenWeather and the Gemini API to generate personalized agronomy advice and detect crop diseases from images."

## Slide 4: Live Demo (1.5 Minutes)
**Visual**: Mirror the phone to the screen showing the Flutter app.
**Script**: 
> *(Have one teammate drive the app while you speak)*
> "Let's see it in action. A farmer logs in via OTP. They set up their farm profile.
> **Demo 1 (Crop Rec)**: Based on their loamy soil and the 30-day weather forecast, Gemini recommends planting Wheat or Mustard.
> **Demo 2 (Disease Check)**: The farmer notices yellowing leaves. They snap a photo. Gemini Vision analyzes it instantly, diagnosing Leaf Blight and recommending Mancozeb treatment.
> **Demo 3 (Advisory)**: Finally, the farmer can use voice to ask, 'Should I water today?' Gemini contextually responds based on local rainfall data."

## Slide 5: The AI Advantage & Future Scope (30 Seconds)
**Visual**: Gemini logo, IoT sensors icons.
**Script**:
> "Why Gemini? It allows us to process complex agronomic context—soil type, weather, and crop history—and output simple, conversational advice in local Indian languages.
> In the future, we plan to integrate cheap IoT soil moisture sensors, satellite drone imagery, and a micro-lending module. Thank you."
