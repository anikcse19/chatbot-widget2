(() => {
  // Prevent multiple widget instances
  if (window.ChatbotWidget) {
    return;
  }

  // Default configuration
  const defaultConfig = {
    apiUrl: "http://localhost:5000/api",
    socketUrl: "http://localhost:5000",
    adminId: "68a064dc4596961fb3fdf461",
  };

  // Merge user config with defaults
  const config = Object.assign({}, defaultConfig, window.ChatbotConfig || {});

  class ChatbotWidget {
    constructor() {
      this.isOpen = false;
      this.currentView = "auth"; // auth, welcome, messages, chat
      this.selectedImageFile = null;
      this.userId = null;
      this.sessionId = "";
      this.adminId = config.adminId;
      this.socket = null;

      this.init();
    }

    init() {
      this.loadExternalDependencies();
      this.createWidget();
      this.setupEventListeners();
      this.checkAuthStatus();
    }

    loadExternalDependencies() {
      // Load Socket.IO
      if (!window.io) {
        const socketScript = document.createElement("script");
        socketScript.src = "https://cdn.socket.io/4.7.5/socket.io.min.js";
        socketScript.onload = () => this.initializeSocket();
        document.head.appendChild(socketScript);
      } else {
        this.initializeSocket();
      }

      // Load Font Awesome
      if (!document.querySelector('link[href*="font-awesome"]')) {
        const fontAwesome = document.createElement("link");
        fontAwesome.rel = "stylesheet";
        fontAwesome.href =
          "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css";
        document.head.appendChild(fontAwesome);
      }
    }

    initializeSocket() {
      if (window.io && !this.socket) {
        this.socket = window.io(config.socketUrl);
        this.setupSocketListeners();
      }
    }

    createWidget() {
      // Create widget container
      this.container = document.createElement("div");
      this.container.id = "chatbot-widget-container";
      this.container.innerHTML = this.getWidgetHTML();

      // Add styles
      const style = document.createElement("style");
      style.textContent = this.getWidgetCSS();
      document.head.appendChild(style);

      // Append to body
      document.body.appendChild(this.container);

      // Get element references
      this.elements = this.getElementReferences();
    }

    getWidgetHTML() {
      return `
                <!-- Auth Forms -->
                <div id="chatbot-auth-overlay" class="chatbot-overlay" style="display: none;">
                    <div class="chatbot-auth-container">
                        <!-- Signup Form -->
                        <div id="chatbot-signup" class="chatbot-auth-form">
                            <h2>Sign Up</h2>
                            <input type="text" id="chatbot-signup-name" placeholder="Enter your name">
                            <input type="email" id="chatbot-signup-email" placeholder="Enter your email">
                            <input type="password" id="chatbot-signup-password" placeholder="Enter your password">
                            <button id="chatbot-signup-btn">Sign Up</button>
                            <div class="chatbot-auth-switch">
                                Already have an account? <a id="chatbot-switch-login">Login</a>
                            </div>
                            <p id="chatbot-signup-error" class="chatbot-error"></p>
                        </div>

                        <!-- Login Form -->
                        <div id="chatbot-login" class="chatbot-auth-form" style="display: none;">
                            <h2>Login</h2>
                            <input type="email" id="chatbot-login-email" placeholder="Enter your email">
                            <input type="password" id="chatbot-login-password" placeholder="Enter your password">
                            <button id="chatbot-login-btn">Login</button>
                            <div class="chatbot-auth-switch">
                                Don't have an account? <a id="chatbot-switch-signup">Sign Up</a>
                            </div>
                            <p id="chatbot-login-error" class="chatbot-error"></p>
                        </div>
                    </div>
                </div>

                <!-- Main Widget -->
                <div id="chatbot-main" style="display: none;">
                    <!-- Welcome View -->
                    <div id="chatbot-welcome" class="chatbot-view">
                        <div class="chatbot-header">
                            <svg width="32" height="32" fill="white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path d="M12 2C7 2 2 6 2 11c0 5.25 5.5 10 10 10s10-4.75 10-10c0-5-5-9-10-9zm1 14H11v-2h2v2zm0-4H11V7h2v5z" />
                            </svg>
                            <h2>Welcome to Support</h2>
                            <p>Search our KB or start a chat. We're here to help 24x7.</p>
                        </div>
                        
                        <div class="chatbot-content">
                            <div id="chatbot-new-chat" class="chatbot-option">
                                <div>
                                    <h3>New Conversation</h3>
                                    <p>We typically reply in a few minutes</p>
                                </div>
                                <svg width="24" height="24" fill="#16a34a" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path d="M3.4 20.4L20.9 12 3.4 3.6v5.7L14.4 12l-11 2.7v5.7z" />
                                </svg>
                            </div>
                            
                            <div class="chatbot-help-center">
                                <h3>Help Center</h3>
                                <div class="chatbot-search">
                                    <input type="text" placeholder="Search KB for answer">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        
                        <div class="chatbot-footer">
                            <button id="chatbot-home-btn" class="chatbot-nav-btn active">
                                <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 50 50">
                                    <path d="M 24.962891 1.0546875 A 1.0001 1.0001 0 0 0 24.384766 1.2636719 L 1.3847656 19.210938 A 1.0005659 1.0005659 0 0 0 2.6152344 20.789062 L 4 19.708984 L 4 46 A 1.0001 1.0001 0 0 0 5 47 L 18.832031 47 A 1.0001 1.0001 0 0 0 19.158203 47 L 30.832031 47 A 1.0001 1.0001 0 0 0 31.158203 47 L 45 47 A 1.0001 1.0001 0 0 0 46 46 L 46 19.708984 L 47.384766 20.789062 A 1.0005657 1.0005657 0 1 0 48.615234 19.210938 L 41 13.269531 L 41 6 L 35 6 L 35 8.5859375 L 25.615234 1.2636719 A 1.0001 1.0001 0 0 0 24.962891 1.0546875 z M 25 3.3222656 L 44 18.148438 L 44 45 L 32 45 L 32 26 L 18 26 L 18 45 L 6 45 L 6 18.148438 L 25 3.3222656 z M 37 8 L 39 8 L 39 11.708984 L 37 10.146484 L 37 8 z M 20 28 L 30 28 L 30 45 L 20 45 L 20 28 z"></path>
                                </svg>
                            </button>
                            <button id="chatbot-messages-btn" class="chatbot-nav-btn">
                                <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    <!-- Messages View -->
                    <div id="chatbot-messages" class="chatbot-view" style="display: none;">
                        <div class="chatbot-header">
                            <button id="chatbot-back-btn">
                                <svg width="24" height="24" fill="white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path d="M15.5 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <h2>Messages</h2>
                        </div>
                        
                        <div class="chatbot-content">
                            <h3>Start a new chat</h3>
                            <div id="chatbot-new-chat-2" class="chatbot-option">
                                <div>
                                    <h3>New Conversation</h3>
                                    <p>We typically reply in a few minutes</p>
                                </div>
                                <svg width="24" height="24" fill="#16a34a" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path d="M3.4 20.4L20.9 12 3.4 3.6v5.7L14.4 12l-11 2.7v5.7z" />
                                </svg>
                            </div>
                            
                            <h3>Recent</h3>
                            <p class="chatbot-empty">No recent conversations</p>
                        </div>
                        
                        <div class="chatbot-footer">
                            <button id="chatbot-home-btn-2" class="chatbot-nav-btn">
                                <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 50 50">
                                    <path d="M 24.962891 1.0546875 A 1.0001 1.0001 0 0 0 24.384766 1.2636719 L 1.3847656 19.210938 A 1.0005659 1.0005659 0 0 0 2.6152344 20.789062 L 4 19.708984 L 4 46 A 1.0001 1.0001 0 0 0 5 47 L 18.832031 47 A 1.0001 1.0001 0 0 0 19.158203 47 L 30.832031 47 A 1.0001 1.0001 0 0 0 31.158203 47 L 45 47 A 1.0001 1.0001 0 0 0 46 46 L 46 19.708984 L 47.384766 20.789062 A 1.0005657 1.0005657 0 1 0 48.615234 19.210938 L 41 13.269531 L 41 6 L 35 6 L 35 8.5859375 L 25.615234 1.2636719 A 1.0001 1.0001 0 0 0 24.962891 1.0546875 z M 25 3.3222656 L 44 18.148438 L 44 45 L 32 45 L 32 26 L 18 26 L 18 45 L 6 45 L 6 18.148438 L 25 3.3222656 z M 37 8 L 39 8 L 39 11.708984 L 37 10.146484 L 37 8 z M 20 28 L 30 28 L 30 45 L 20 45 L 20 28 z"></path>
                                </svg>
                            </button>
                            <button id="chatbot-messages-btn-2" class="chatbot-nav-btn active">
                                <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    <!-- Chat View -->
                    <div id="chatbot-chat" class="chatbot-view" style="display: none;">
                        <div class="chatbot-header">
                            <button id="chatbot-chat-back-btn">
                                <svg width="24" height="24" fill="white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path d="M15.5 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <h2>Chat</h2>
                            <button>&#9776;</button>
                        </div>
                        
                        <div id="chatbot-messages-container" class="chatbot-messages"></div>
                        
                        <div id="chatbot-image-preview" class="chatbot-image-preview" style="display: none;">
                            <img id="chatbot-preview-img" src="/placeholder.svg">
                            <button id="chatbot-remove-image">✕</button>
                        </div>
                        
                        <div class="chatbot-input-area">
                            <div class="chatbot-input-container">
                                <input id="chatbot-message-input" type="text" placeholder="Type a message...">
                                <label class="chatbot-image-btn">
                                    📷
                                    <input id="chatbot-image-input" type="file" accept="image/*" style="display: none;">
                                </label>
                                <button id="chatbot-send-btn">
                                    <svg width="24" height="24" fill="white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                        <path d="M3.4 20.4L20.9 12 3.4 3.6v5.7L14.4 12l-11 2.7v5.7z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Toggle Button -->
                <button id="chatbot-toggle" class="chatbot-toggle">
                    <div id="chatbot-open-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0,0,256,256">
                            <g fill="#f8f8f8" fill-rule="nonzero" stroke="none" stroke-width="1" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10" stroke-dasharray="" stroke-dashoffset="0" font-family="none" font-weight="none" font-size="none" text-anchor="none" style="mix-blend-mode: normal">
                                <g transform="scale(5.12,5.12)">
                                    <path d="M25,4c-12.68359,0 -23,8.97266 -23,20c0,6.1875 3.33594,12.06641 8.94922,15.83984c-0.13281,1.05078 -0.66406,3.60156 -2.76562,6.58594l-1.10547,1.56641l1.97656,0.00781c5.42969,0 9.10156,-3.32812 10.30859,-4.60547c1.83203,0.40234 3.72656,0.60547 5.63672,0.60547c12.68359,0 23,-8.97266 23,-20c0,-11.02734 -10.31641,-20 -23,-20z"></path>
                                </g>
                            </g>
                        </svg>
                    </div>
                    <div id="chatbot-close-icon" style="display: none;">
                        <svg width="30" height="30" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 26L32 38L44 26" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </div>
                </button>

                <!-- Logout Button -->
                <button id="chatbot-logout" class="chatbot-logout" style="display: none;">
                    Sign Out
                </button>
            `;
    }

    getWidgetCSS() {
      return `
                #chatbot-widget-container {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    z-index: 10000;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .chatbot-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 10001;
                }

                .chatbot-auth-container {
                    background: white;
                    padding: 30px;
                    border-radius: 16px;
                    box-shadow: 0 10px 15px rgba(0,0,0,0.3);
                    width: 400px;
                    max-width: 90vw;
                }

                .chatbot-auth-form h2 {
                    text-align: center;
                    margin-bottom: 20px;
                    color: #333;
                }

                .chatbot-auth-form input {
                    width: 100%;
                    padding: 10px;
                    margin: 8px 0;
                    border: 1px solid #ccc;
                    border-radius: 6px;
                    outline: none;
                    box-sizing: border-box;
                }

                .chatbot-auth-form button {
                    width: 100%;
                    padding: 10px;
                    background: #03a84e;
                    color: white;
                    font-weight: bold;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    margin-top: 10px;
                }

                .chatbot-auth-switch {
                    text-align: center;
                    margin-top: 10px;
                }

                .chatbot-auth-switch a {
                    color: #03a84e;
                    cursor: pointer;
                    text-decoration: underline;
                }

                .chatbot-error {
                    color: red;
                    font-size: 14px;
                    margin-top: 5px;
                }

                #chatbot-main {
                    width: 400px;
                    height: 600px;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 10px 15px rgba(0,0,0,0.3);
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                .chatbot-view {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                }

                .chatbot-header {
                    background: #16a34a;
                    color: white;
                    padding: 16px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .chatbot-header h2 {
                    margin: 0;
                    font-size: 20px;
                    font-weight: 600;
                }

                .chatbot-header p {
                    margin: 8px 0 0 0;
                    font-size: 14px;
                    opacity: 0.9;
                }

                .chatbot-header button {
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    padding: 4px;
                }

                .chatbot-content {
                    flex: 1;
                    padding: 16px;
                    overflow-y: auto;
                }

                .chatbot-option {
                    background: white;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                    padding: 16px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: pointer;
                    margin-bottom: 16px;
                }

                .chatbot-option:hover {
                    background: #f9fafb;
                }

                .chatbot-option h3 {
                    margin: 0 0 4px 0;
                    font-size: 16px;
                    font-weight: 600;
                }

                .chatbot-option p {
                    margin: 0;
                    font-size: 14px;
                    color: #6b7280;
                }

                .chatbot-help-center {
                    background: white;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                    padding: 16px;
                }

                .chatbot-help-center h3 {
                    margin: 0 0 12px 0;
                    font-size: 16px;
                    font-weight: 600;
                }

                .chatbot-search {
                    position: relative;
                }

                .chatbot-search input {
                    width: 100%;
                    padding: 12px 40px 12px 12px;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    outline: none;
                    box-sizing: border-box;
                }

                .chatbot-search svg {
                    position: absolute;
                    right: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #9ca3af;
                }

                .chatbot-footer {
                    background: white;
                    border-top: 1px solid #e5e7eb;
                    padding: 12px 40px;
                    display: flex;
                    justify-content: space-around;
                }

                .chatbot-nav-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 8px;
                    border-radius: 6px;
                    opacity: 0.6;
                }

                .chatbot-nav-btn.active {
                    opacity: 1;
                    background: #f3f4f6;
                }

                .chatbot-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .chatbot-message {
                    padding: 8px 12px;
                    border-radius: 8px;
                    max-width: 70%;
                    word-wrap: break-word;
                }

                .chatbot-message.user {
                    background: #cffafe;
                    margin-left: auto;
                    text-align: right;
                }

                .chatbot-message.admin,
                .chatbot-message.bot {
                    background: #ecfccb;
                    margin-right: auto;
                }

                .chatbot-message.status {
                    text-align: center;
                    font-weight: 500;
                    background: #f3f4f6;
                    margin: 0 auto;
                }

                .chatbot-message img {
                    max-width: 200px;
                    border-radius: 6px;
                    margin-top: 8px;
                }

                .chatbot-image-preview {
                    position: relative;
                    margin: 8px 16px;
                }

                .chatbot-image-preview img {
                    max-height: 80px;
                    border-radius: 6px;
                    border: 1px solid #ccc;
                }

                .chatbot-image-preview button {
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    background: red;
                    color: white;
                    border: none;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .chatbot-input-area {
                    border-top: 1px solid #e5e7eb;
                    padding: 16px;
                }

                .chatbot-input-container {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .chatbot-input-container input {
                    flex: 1;
                    padding: 8px 12px;
                    border: 1px solid #d1d5db;
                    border-radius: 8px;
                    outline: none;
                }

                .chatbot-image-btn {
                    cursor: pointer;
                    background: #f3f4f6;
                    padding: 8px;
                    border-radius: 6px;
                    border: none;
                }

                .chatbot-send-btn {
                    background: #16a34a;
                    border: none;
                    border-radius: 6px;
                    padding: 8px;
                    cursor: pointer;
                }

                .chatbot-toggle {
                    background: #16a34a;
                    border: none;
                    border-radius: 50%;
                    width: 60px;
                    height: 60px;
                    cursor: pointer;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .chatbot-toggle:hover {
                    transform: scale(1.05);
                }

                .chatbot-logout {
                    position: absolute;
                    bottom: 80px;
                    right: 0;
                    background: red;
                    color: white;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .chatbot-empty {
                    text-align: center;
                    color: #6b7280;
                    font-style: italic;
                }

                @media (max-width: 480px) {
                    #chatbot-main {
                        width: 100vw;
                        height: 100vh;
                        border-radius: 0;
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                    }
                    
                    .chatbot-auth-container {
                        width: 90vw;
                    }
                }
            `;
    }

    getElementReferences() {
      const $ = (id) => document.getElementById(id);

      return {
        // Auth elements
        authOverlay: $("chatbot-auth-overlay"),
        signupForm: $("chatbot-signup"),
        loginForm: $("chatbot-login"),
        signupBtn: $("chatbot-signup-btn"),
        loginBtn: $("chatbot-login-btn"),
        switchLogin: $("chatbot-switch-login"),
        switchSignup: $("chatbot-switch-signup"),
        signupError: $("chatbot-signup-error"),
        loginError: $("chatbot-login-error"),

        // Main widget
        main: $("chatbot-main"),
        welcomeView: $("chatbot-welcome"),
        messagesView: $("chatbot-messages"),
        chatView: $("chatbot-chat"),

        // Navigation
        toggle: $("chatbot-toggle"),
        openIcon: $("chatbot-open-icon"),
        closeIcon: $("chatbot-close-icon"),
        logout: $("chatbot-logout"),

        // Chat elements
        messagesContainer: $("chatbot-messages-container"),
        messageInput: $("chatbot-message-input"),
        sendBtn: $("chatbot-send-btn"),
        imageInput: $("chatbot-image-input"),
        imagePreview: $("chatbot-image-preview"),
        previewImg: $("chatbot-preview-img"),
        removeImageBtn: $("chatbot-remove-image"),
      };
    }

    setupEventListeners() {
      // Toggle widget
      this.elements.toggle.addEventListener("click", () => this.toggleWidget());

      // Auth form switches
      this.elements.switchLogin.addEventListener("click", () =>
        this.showLogin()
      );
      this.elements.switchSignup.addEventListener("click", () =>
        this.showSignup()
      );

      // Auth buttons
      this.elements.signupBtn.addEventListener("click", () =>
        this.handleSignup()
      );
      this.elements.loginBtn.addEventListener("click", () =>
        this.handleLogin()
      );
      this.elements.logout.addEventListener("click", () => this.handleLogout());

      // Navigation
      this.setupNavigationListeners();

      // Chat functionality
      this.setupChatListeners();
    }

    setupNavigationListeners() {
      const navButtons = [
        { btn: "chatbot-home-btn", view: "welcome" },
        { btn: "chatbot-home-btn-2", view: "welcome" },
        { btn: "chatbot-messages-btn", view: "messages" },
        { btn: "chatbot-messages-btn-2", view: "messages" },
        { btn: "chatbot-back-btn", view: "welcome" },
        { btn: "chatbot-chat-back-btn", view: "welcome" },
        { btn: "chatbot-new-chat", view: "chat" },
        { btn: "chatbot-new-chat-2", view: "chat" },
      ];

      navButtons.forEach(({ btn, view }) => {
        const element = document.getElementById(btn);
        if (element) {
          element.addEventListener("click", () => this.showView(view));
        }
      });
    }

    setupChatListeners() {
      // Send message
      this.elements.sendBtn.addEventListener("click", () => this.sendMessage());
      this.elements.messageInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.sendMessage();
      });

      // Image handling
      this.elements.imageInput.addEventListener("change", (e) => {
        if (e.target.files[0]) this.selectImage(e.target.files[0]);
      });

      this.elements.removeImageBtn.addEventListener("click", () => {
        this.selectedImageFile = null;
        this.elements.imagePreview.style.display = "none";
      });
    }

    setupSocketListeners() {
      if (!this.socket) return;

      this.socket.on("admin-reply", (data) => {
        if (data.sessionId === this.sessionId) {
          if (data.type === "image") {
            this.appendMessage({
              sender: "admin",
              type: "image",
              imageUrl: data.imageUrl,
            });
          } else {
            this.appendMessage({ sender: "admin", text: data.text });
          }
        }
      });

      this.socket.on("admin-status", (data) => {
        this.appendMessage({ sender: "status", text: data.message });
      });
    }

    async checkAuthStatus() {
      const token = localStorage.getItem("chatbot-token");
      if (token) {
        try {
          this.userId = await this.getCurrentUserId();
          if (this.userId) {
            await this.loadUserData();
            this.showView("welcome");
            this.elements.logout.style.display = "block";
            return;
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          localStorage.removeItem("chatbot-token");
        }
      }

      this.showAuth();
    }

    showAuth() {
      this.elements.authOverlay.style.display = "flex";
      this.elements.main.style.display = "none";
    }

    hideAuth() {
      this.elements.authOverlay.style.display = "none";
      this.elements.main.style.display = "block";
    }

    showLogin() {
      this.elements.signupForm.style.display = "none";
      this.elements.loginForm.style.display = "block";
    }

    showSignup() {
      this.elements.signupForm.style.display = "block";
      this.elements.loginForm.style.display = "none";
    }

    async handleSignup() {
      const name = document.getElementById("chatbot-signup-name").value.trim();
      const email = document
        .getElementById("chatbot-signup-email")
        .value.trim();
      const password = document
        .getElementById("chatbot-signup-password")
        .value.trim();

      if (!name || !email || !password) {
        this.elements.signupError.textContent = "All fields are required!";
        return;
      }

      try {
        const res = await fetch(`${config.apiUrl}/users/create`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            adminId: this.adminId,
            role: "user",
          }),
        });

        if (!res.ok) throw new Error("Signup failed");

        this.elements.signupError.textContent = "";
        alert("Signup successful! Please login.");
        this.showLogin();
      } catch (err) {
        this.elements.signupError.textContent = err.message;
      }
    }

    async handleLogin() {
      const email = document.getElementById("chatbot-login-email").value.trim();
      const password = document
        .getElementById("chatbot-login-password")
        .value.trim();

      if (!email || !password) {
        this.elements.loginError.textContent = "All fields are required!";
        return;
      }

      try {
        const res = await fetch(`${config.apiUrl}/users/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Login failed");

        localStorage.setItem("chatbot-token", data.token);
        this.userId = await this.getCurrentUserId();
        await this.loadUserData();

        this.elements.loginError.textContent = "";
        this.hideAuth();
        this.showView("welcome");
        this.elements.logout.style.display = "block";
      } catch (err) {
        this.elements.loginError.textContent = err.message;
      }
    }

    handleLogout() {
      localStorage.removeItem("chatbot-token");
      this.userId = null;
      this.sessionId = "";
      this.elements.logout.style.display = "none";
      this.closeWidget();
      this.showAuth();
    }

    async getCurrentUserId() {
      const token = localStorage.getItem("chatbot-token");
      if (!token) return null;

      try {
        const payload = token.split(".")[1];
        const decodedPayload = JSON.parse(atob(payload));
        return decodedPayload.id || null;
      } catch (error) {
        return null;
      }
    }

    async loadUserData() {
      if (!this.userId) return;

      try {
        const res = await fetch(
          `${config.apiUrl}/users/singleUser/${this.userId}`
        );
        const userData = await res.json();

        if (userData.user) {
          this.sessionId = userData.user.sessionId;
          this.adminId = userData.user.adminId;

          // Join socket room
          if (this.socket) {
            this.socket.emit("join", this.sessionId);
          }

          // Load conversation history
          await this.loadConversation();
        }
      } catch (error) {
        console.error("Failed to load user data:", error);
      }
    }

    async loadConversation() {
      if (!this.sessionId) return;

      try {
        const res = await fetch(
          `${config.apiUrl}/conversation/singleConversation/${this.sessionId}`
        );
        const convData = await res.json();

        if (convData.conversation && convData.conversation.messages) {
          // Clear existing messages
          this.elements.messagesContainer.innerHTML = "";

          // Add messages
          convData.conversation.messages.forEach((msg) =>
            this.appendMessage(msg)
          );
        }
      } catch (error) {
        console.error("Failed to load conversation:", error);
      }
    }

    toggleWidget() {
      if (this.isOpen) {
        this.closeWidget();
      } else {
        this.openWidget();
      }
    }

    openWidget() {
      this.isOpen = true;
      this.elements.main.style.display = "block";
      this.elements.openIcon.style.display = "none";
      this.elements.closeIcon.style.display = "block";
    }

    closeWidget() {
      this.isOpen = false;
      this.elements.main.style.display = "none";
      this.elements.openIcon.style.display = "block";
      this.elements.closeIcon.style.display = "none";
    }

    showView(viewName) {
      // Hide all views
      this.elements.welcomeView.style.display = "none";
      this.elements.messagesView.style.display = "none";
      this.elements.chatView.style.display = "none";

      // Show requested view
      switch (viewName) {
        case "welcome":
          this.elements.welcomeView.style.display = "block";
          break;
        case "messages":
          this.elements.messagesView.style.display = "block";
          break;
        case "chat":
          this.elements.chatView.style.display = "block";
          break;
      }

      this.currentView = viewName;
    }

    async sendMessage() {
      if (!this.elements.messageInput.value.trim() && !this.selectedImageFile)
        return;

      // Send text message
      if (this.elements.messageInput.value.trim()) {
        const messageText = this.elements.messageInput.value;
        this.appendMessage({ sender: "user", type: "text", text: messageText });

        try {
          const res = await fetch(`${config.apiUrl}/conversation/message`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: this.sessionId,
              userId: this.userId,
              adminId: this.adminId,
              message: messageText,
            }),
          });

          const data = await res.json();
          if (data.status === "bot_replied") {
            this.appendMessage({
              sender: "bot",
              type: "text",
              text: data.reply,
            });
          }
        } catch (error) {
          console.error("Failed to send message:", error);
        }
      }

      // Send image message
      if (this.selectedImageFile) {
        const fileToSend = this.selectedImageFile;
        const reader = new FileReader();

        reader.onloadend = async () => {
          try {
            const res = await fetch(`${config.apiUrl}/conversation/image`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessionId: this.sessionId,
                userId: this.userId,
                adminId: this.adminId,
                imageData: reader.result,
                fileName: fileToSend.name,
              }),
            });

            const data = await res.json();
            if (data && data.imageUrl) {
              this.appendMessage({
                sender: "user",
                type: "image",
                imageUrl: data.imageUrl,
              });
            }
          } catch (error) {
            console.error("Failed to send image:", error);
          }
        };

        reader.readAsDataURL(fileToSend);
      }

      // Clear input
      this.elements.messageInput.value = "";
      this.selectedImageFile = null;
      this.elements.imagePreview.style.display = "none";
    }

    appendMessage(msg) {
      const div = document.createElement("div");
      div.className = "chatbot-message";

      if (msg.sender === "status") {
        div.classList.add("status");
        div.style.color =
          msg.text && msg.text.includes("online") ? "green" : "red";
        div.textContent = msg.text || "";
      } else {
        div.classList.add(msg.sender);

        let content = `<strong>${msg.sender}:</strong>`;

        if (msg.text) {
          content += ` ${msg.text}`;
        }

        if (msg.imageUrl) {
          content += `<br><img src="${msg.imageUrl}" alt="Image">`;
        }

        div.innerHTML = content;
      }

      this.elements.messagesContainer.appendChild(div);
      this.elements.messagesContainer.scrollTop =
        this.elements.messagesContainer.scrollHeight;
    }

    selectImage(file) {
      this.selectedImageFile = file;
      this.elements.previewImg.src = URL.createObjectURL(file);
      this.elements.imagePreview.style.display = "block";
    }
  }

  // Initialize widget when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      window.ChatbotWidget = new ChatbotWidget();
    });
  } else {
    window.ChatbotWidget = new ChatbotWidget();
  }
})();
