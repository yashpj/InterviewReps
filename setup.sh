#!/bin/bash

echo "🚀 InterviewReps Setup Script"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "Visit: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo "✅ npm found: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Install shadcn UI components
echo "🎨 Setting up UI components..."
npx shadcn@latest add button card tabs toast tooltip -y

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Run: npm run dev"
echo "2. Open: http://localhost:8080"
echo "3. Test voice interview mode"
echo ""
echo "📝 To deploy:"
echo "1. Run: npm run build"
echo "2. Run: netlify deploy --prod --dir=dist"
echo ""
