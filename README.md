# 🔐 AuthNav Login System 🚀

A sleek **React**-based authentication demo app built with **Vite**, showcasing modern web development techniques. Experience seamless login/logout functionality using the **DummyJSON API** for testing purposes. Perfect for learning **Context API**, **hooks**, and **localStorage** integration! ⚛️💾

## 🌟 Project Overview

This project demonstrates a complete user authentication flow in a React application. It features:
- **Responsive navbar** with login form and user panel 📱
- **Session persistence** via localStorage 🔄
- **Real-time status display** on the demo page 📊
- **Error handling** and loading states ⚠️⏳
- **Retro tech aesthetic** with custom fonts and animations 🎨

### 🇬🇧 English Description
This is a React application built with Vite that demonstrates user authentication using the DummyJSON API. It includes a login form in the navbar, session management with localStorage, and a demo page showing authentication status.

### 🇵🇱 Polish Description
To jest aplikacja React zbudowana z Vite, która demonstruje uwierzytelnianie użytkownika przy użyciu API DummyJSON. Zawiera formularz logowania w pasku nawigacyjnym, zarządzanie sesją z localStorage oraz stronę demonstracyjną pokazującą status uwierzytelniania.

## 🛠️ Tech Stack

- **React 19** ⚛️ - UI library
- **Vite** ⚡ - Build tool
- **DummyJSON API** 🌐 - Mock authentication service
- **Context API** 🔄 - State management
- **localStorage** 💾 - Client-side storage
- **CSS** 🎨 - Styling with animations

## 🚀 Installation & Setup

1. **Clone the repo** 📥
   ```bash
   git clone <repo-url>
   cd login3
   ```

2. **Install dependencies** 📦
   ```bash
   npm install
   ```

3. **Run the dev server** ▶️
   ```bash
   npm run dev
   ```

4. **Open in browser** 🌐
   - Visit `http://localhost:5173`
   - Use test credentials: `emilys` / `emilyspass` 🔑

## 📖 Usage

- **Login**: Enter credentials in the navbar form and click "ZALOGUJ" (Login)
- **Logout**: Click "WYLOGUJ" (Logout) in the user panel
- **Status**: Check the demo page for session status and token preview
- **Mobile**: Use the hamburger menu for mobile navigation 📱

## 🔧 Key Functions Explained

### 1. **AuthProvider** 🔑
```javascript
const AuthProvider = ({ children }) => {
  // Manages global auth state with Context API
}
```
**Why used?** Centralizes authentication state to avoid prop drilling. Shares token/user data across components seamlessly.

### 2. **handleLogin** 🔐
```javascript
const handleLogin = async () => {
  // Validates input, calls API, handles response
}
```
**Why used?** Performs secure authentication via external API, manages UI feedback (loading/errors), and integrates with global state.

### 3. **useAuth** 🎣
```javascript
const useAuth = () => useContext(AuthContext);
```
**Why used?** Provides a clean hook for accessing auth context, following React best practices for reusability.

### 4. **logout** 🚪
```javascript
const logout = () => {
  // Clears token and user data
}
```
**Why used?** Securely ends user sessions by removing data from memory and storage, ensuring immediate UI updates.

## 🎯 Features

- ✅ **Form validation** with shake animation
- ✅ **Password visibility toggle** 👁️🙈
- ✅ **Loading spinners** and success states
- ✅ **Responsive design** for desktop/mobile
- ✅ **Session restoration** on page refresh
- ✅ **Error messages** in Polish/English
- ✅ **Animated ticker** with tech keywords

## 📝 API Details

- **Endpoint**: `https://dummyjson.com/auth/login`
- **Method**: POST
- **Payload**: `{ username, password, expiresInMins: 60 }`
- **Response**: JWT token + user data

## 🤝 Contributing

Feel free to fork and enhance! Suggestions welcome. 🌟

---

**Built with ❤️ using React & Vite** | **© 2026 AuthNav System**