# InterviewReps - Free Voice Interview Practice

Train for interviews like an athlete trains for a marathon. **100% Free • No Login Required • Voice-Powered**

## 🚀 Features

- **Voice Interview Mode**: Practice speaking with an AI interviewer using your browser's built-in speech recognition
- **Multiple Interview Types**: Behavioral, Technical, Sales, System Design, Leadership, Group Discussion
- **Text Interview Mode**: Chat-based practice if you prefer typing
- **Completely Free**: No API costs, no login, no credit card required
- **Works Offline**: After initial load, works without internet (for voice mode)

## 🛠️ Technology Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: shadcn/ui + Tailwind CSS
- **Voice**: Web Speech API (Browser Native)
- **Routing**: React Router
- **Deployment**: Netlify (Free Tier)

## 📋 Prerequisites

- Node.js 18+ and npm
- Modern browser (Chrome, Edge, or Safari for voice features)

## 🏃‍♂️ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:8080`

### 3. Build for Production

```bash
npm run build
```

## 🌐 Free Deployment Options

### Option 1: Netlify (Recommended)

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Build the project**:
   ```bash
   npm run build
   ```

3. **Deploy**:
   ```bash
   netlify deploy --prod --dir=dist
   ```

   Or use Netlify's web interface:
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop your `dist` folder
   - Your site is live!

### Option 2: Vercel

```bash
npm install -g vercel
vercel --prod
```

### Option 3: GitHub Pages

1. Update `vite.config.ts`:
   ```typescript
   export default defineConfig({
     base: '/your-repo-name/',
     // ... rest of config
   })
   ```

2. Build and deploy:
   ```bash
   npm run build
   gh-pages -d dist
   ```

### Option 4: Render

1. Connect your GitHub repo to Render
2. Set build command: `npm run build`
3. Set publish directory: `dist`

## 🎤 Browser Compatibility

### Voice Features Work On:
- ✅ Chrome (Desktop & Android)
- ✅ Edge (Desktop)
- ✅ Safari (Desktop & iOS)

### Voice Features Don't Work On:
- ❌ Firefox (use text mode instead)

## 📁 Project Structure

```
interviewreps/
├── src/
│   ├── components/
│   │   ├── interview/
│   │   │   ├── VoiceInterview.tsx  # Free voice interview
│   │   │   └── TextInterview.tsx   # Text chat interview
│   │   └── ui/                      # shadcn components
│   ├── pages/
│   │   ├── Index.tsx               # Landing page
│   │   ├── Dashboard.tsx           # Interview type selection
│   │   └── InterviewPractice.tsx   # Interview interface
│   └── App.tsx                     # Main app component
├── public/
└── package.json
```

## 🎯 How Voice Interviews Work

This app uses the **Web Speech API**, which is:
- ✅ **100% Free** - Built into your browser
- ✅ **No API Keys** - No external services needed
- ✅ **Works Offline** - After initial load
- ✅ **Privacy-First** - All processing happens in your browser

### Voice Flow:

1. **Speech Recognition**: Browser converts your speech to text
2. **Question Logic**: App selects next appropriate question
3. **Speech Synthesis**: Browser speaks the question out loud
4. **Transcript**: Full conversation is saved and displayed

## 🔧 Customization

### Add New Interview Questions

Edit `src/components/interview/VoiceInterview.tsx`:

```typescript
const interviewQuestions: Record<string, string[]> = {
  'your-type': [
    "Question 1",
    "Question 2",
    "Question 3",
  ],
  // ... other types
};
```

### Change Voice Settings

Edit speech synthesis parameters:

```typescript
utterance.rate = 0.9;  // Speed (0.1 - 10)
utterance.pitch = 1;   // Pitch (0 - 2)
utterance.volume = 1;  // Volume (0 - 1)
```

## 🐛 Troubleshooting

### Voice not working?

1. Check your browser (Chrome/Edge/Safari only)
2. Allow microphone permissions
3. Check if microphone is working in other apps
4. Try refreshing the page

### No sound?

1. Check system volume
2. Try clicking "unmuted" button
3. Make sure browser has permission to play audio

### Speech recognition stops?

This is normal - the app automatically restarts it. If it keeps stopping:
1. Speak clearly and loudly
2. Reduce background noise
3. Check microphone quality

## 📊 Performance

- **Initial Load**: ~300KB (gzipped)
- **Voice Mode**: No additional network requests
- **Works Offline**: Yes (after first load with service worker)

## 🔒 Privacy

- **No data collection**: Everything happens in your browser
- **No analytics**: We don't track you
- **No server**: Voice processing is 100% client-side
- **No login**: Start practicing immediately

## 🎓 Educational Use

Perfect for:
- Job seekers preparing for interviews
- Students practicing communication skills
- Career coaches demonstrating techniques
- HR professionals training interviewers

## 📝 License

MIT License - Feel free to use, modify, and distribute

## 🤝 Contributing

This is a simple project - feel free to fork and modify for your needs!

## 🌟 Credits

Built with:
- React + Vite
- shadcn/ui components
- Web Speech API
- Tailwind CSS

---

**Made with ❤️ for job seekers everywhere**

No credit card. No signup. No BS. Just practice.
