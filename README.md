# Chatbot Widget

A fully embeddable chatbot widget that can be integrated into any website with a simple script tag.

## Features

- 🔐 User authentication (signup/login)
- 💬 Real-time messaging with Socket.IO
- 📷 Image sharing support
- 📱 Responsive design (mobile-friendly)
- 🎨 Customizable styling
- 🚀 Easy integration

## Quick Start

### 1. Deploy to GitHub Pages

1. Fork this repository
2. Go to repository Settings → Pages
3. Set source to "Deploy from a branch" and select `main` branch
4. Your widget will be available at: `https://your-username.github.io/chatbot-widget/widget.js`

### 2. Embed on Your Website

Add this code to any website where you want the chatbot:

\`\`\`html

<script>
  window.ChatbotConfig = {
    apiUrl: 'https://your-api-domain.com/api',
    socketUrl: 'https://your-api-domain.com',
    adminId: 'your-admin-id-here'
  };
</script>
<script src="https://your-username.github.io/chatbot-widget/widget.js"></script>

\`\`\`

## Configuration Options

\`\`\`javascript
window.ChatbotConfig = {
apiUrl: 'http://localhost:5000/api', // Your backend API URL
socketUrl: 'http://localhost:5000', // Your Socket.IO server URL
adminId: '68a064dc4596961fb3fdf461' // Admin ID for the chatbot
};
\`\`\`

## API Requirements

Your backend should provide these endpoints:

- `POST /api/users/create` - User registration
- `POST /api/users/login` - User authentication
- `GET /api/users/singleUser/:userId` - Get user data
- `GET /api/conversation/singleConversation/:sessionId` - Get conversation history
- `POST /api/conversation/message` - Send text message
- `POST /api/conversation/image` - Send image message

## Socket.IO Events

The widget listens for these Socket.IO events:

- `admin-reply` - Receive messages from admin
- `admin-status` - Admin online/offline status

## Development

1. Clone the repository
2. Install dependencies: `npm install`
3. Start local server: `npm run serve`
4. Open `http://localhost:8000` to test

## Build for Production

\`\`\`bash
npm run build
\`\`\`

This creates a minified `widget.min.js` file for production use.

## Customization

The widget uses scoped CSS to avoid conflicts with your website. You can customize the appearance by modifying the CSS in the `getWidgetCSS()` method.

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## License

MIT License - see LICENSE file for details.
