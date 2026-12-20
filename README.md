# TutorHub – Peer Tutoring Mobile Application

TutorHub is a mobile application designed to make peer tutoring easier and more accessible for students. It allows students to explore available tutoring sessions, find help in different subjects, and manage their bookings in one place.

The project was developed using React Native and Expo, with Supabase handling authentication and database services. It also includes features such as GPS-based attendance verification, profile photo management, and local session reminders.

Our goal is to create a simple and useful platform where students can connect with peer tutors and make learning more convenient.

## Features

### 1. User Authentication
- Student registration and login.
- Supabase authentication.
- Session-based navigation.
- Protected access to authenticated application features.

### 2. Tutoring Sessions
- Browse available tutoring sessions.
- Search sessions by subject or tutor.
- Filter sessions by category.
- View session details, schedules, and tutor information.

### 3. Booking Management
- Book available tutoring sessions.
- View personal bookings.
- Cancel existing bookings.
- Detect overlapping schedules.
- Display conflict warnings when schedule conflicts are detected.

### 4. Student Profile
- Manage profile information.
- Upload or take a profile picture.
- Store the selected profile photo locally on the device.

### 5. GPS-Based Attendance
- Request location permission.
- Verify the student's location during attendance check-in.
- Calculate the distance between the student and the tutoring session location.
- Allow check-in when the student is within the configured 200-meter range.

### 6. Local Notifications
- Schedule local reminders for upcoming tutoring sessions.
- Send reminders 30 minutes before the scheduled session.

### 7. Performance and Error Handling
- React.memo for selected reusable components.
- useCallback and useMemo for optimized rendering and calculations.
- ErrorBoundary for handling unexpected component rendering errors.

### 8. Automated Testing and CI
- Jest unit tests.
- React Native component tests.
- Screen-level tests.
- GitHub Actions workflow for automatically running TypeScript checks and Jest tests.

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo SDK 58 | Development and build environment |
| TypeScript | Type-safe application development |
| Supabase | Authentication and database services |
| React Navigation | Application navigation |
| TanStack Query | Server-state management |
| Zustand | Application filter state management |
| AsyncStorage | Local device storage |
| Expo Location | GPS-based attendance |
| Expo Notifications | Local reminders |
| Expo Image Picker | Profile photo selection |
| Jest | Application testing |
| React Native Testing Library | Component and screen testing |
| GitHub Actions | Automated testing and CI |
| EAS Build | Android application builds |

## Project Structure

```text
TutorHub/
├── assets/
│   ├── icon.png
│   ├── splash-icon.png
│   ├── android-icon-foreground.png
│   ├── android-icon-background.png
│   └── android-icon-monochrome.png
│
├── src/
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── store/
│   ├── types/
│   └── utils/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

Before running the project, make sure you have:

- Node.js and npm installed.
- Visual Studio Code or another code editor.
- Expo Go for testing on a mobile device.
- A Supabase project with the required database configuration.

### 1. Clone the repository

```bash
git clone https://github.com/gsdmtanez/IT313_Montanez_Gabriela_TutorHub..git
```

### 2. Open the project folder

```bash
cd IT313_Montanez_Gabriela_TutorHub..
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory.

Add your own Supabase project credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Use your own Supabase credentials. Never commit private service-role keys or other secrets to the repository.

### 5. Start the application

```bash
npx expo start
```

Scan the QR code using Expo Go to open the application on your mobile device.

## Running Tests

Run the complete Jest test suite:

```bash
npm test -- --runInBand
```

Run the TypeScript check:

```bash
npx tsc --noEmit
```

The project also uses GitHub Actions to automatically run TypeScript checks and Jest tests when changes are pushed to the master branch or when a pull request targets master.

## Android Build

TutorHub uses Expo Application Services (EAS) to generate Android builds.

Install the EAS CLI:

```bash
npm install --global eas-cli
```

Log in to your Expo account:

```bash
eas login
```

Build the Android preview APK:

```bash
eas build --platform android --profile preview
```

The generated APK can be downloaded from the EAS build page and installed on a compatible Android device.

## Security and Privacy

TutorHub uses Supabase authentication and database access policies to help protect user data.

Other security and application safeguards include:

- Authenticated access to application features.
- User-specific booking access through database policies.
- Protected Supabase credentials through environment variables.
- GPS permission handling for attendance verification.
- Error handling for unexpected application rendering errors.

Never upload your `.env` file, Supabase service-role key, or other private credentials to GitHub.

## Project Information

**Project Name:** TutorHub  
**Project Type:** Mobile Application  
**Platform:** Android  
**Framework:** React Native with Expo  
**Language:** TypeScript  
**Backend:** Supabase  
**Build Service:** Expo Application Services (EAS)



---

