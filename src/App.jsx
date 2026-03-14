import { useState, useEffect, createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────
// KONTEKST AUTORYZACJI
// createContext tworzy "globalny pojemnik" na dane użytkownika
// dzięki temu każdy komponent w aplikacji ma dostęp do tokena
// bez przekazywania go przez props w dół drzewa komponentów
// ─────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  // Stan globalny: token JWT i dane zalogowanego użytkownika
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  // useEffect odpala się RAZ po załadowaniu strony
  // Sprawdza czy użytkownik był już zalogowany (odczyt z localStorage)
  // Dzięki temu po odświeżeniu strony sesja jest zachowana
  useEffect(() => {
    try {
      const t = localStorage.getItem("auth_token");
      const u = localStorage.getItem("auth_user");
      if (t) setToken(t);
      if (u) setUser(JSON.parse(u));
    } catch {}
  }, []);

  // Funkcja logowania – zapisuje token i dane użytkownika
  // w dwóch miejscach: w stanie Reacta (działa od razu w UI)
  // i w localStorage (przeżywa odświeżenie strony)
  const login = (tok, userData) => {
    setToken(tok); setUser(userData);
    localStorage.setItem("auth_token", tok);
    localStorage.setItem("auth_user", JSON.stringify(userData));
  };

  // Funkcja wylogowania – czyści oba miejsca przechowywania danych
  // Po wywołaniu UI automatycznie wraca do formularza logowania
  const logout = () => {
    setToken(null); setUser(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  };

  // Provider "opakowuje" całą aplikację i udostępnia funkcje/dane
  // każdemu komponentowi który ich potrzebuje przez hook useAuth
  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}

// Własny hook – skrót do pobierania danych z kontekstu
// zamiast pisać useContext(AuthContext) używamy po prostu useAuth()
const useAuth = () => useContext(AuthContext);

// ─────────────────────────────────────────────────────────────
// KOMPONENT NAVBAR
// Zarządza stanem formularza i wywołuje logowanie przez API
// ─────────────────────────────────────────────────────────────
function Navbar() {
  const { token, user, login, logout } = useAuth();

  // Stany lokalne formularza logowania
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);   // czy trwa zapytanie do API
  const [error, setError] = useState("");           // treść błędu do wyświetlenia
  const [shake, setShake] = useState(false);        // animacja trzęsienia przy błędzie
  const [showPass, setShowPass] = useState(false);  // pokazuj/ukryj hasło
  const [success, setSuccess] = useState(false);    // czy logowanie się udało
  const [menuOpen, setMenuOpen] = useState(false);  // czy menu mobilne jest otwarte

  // Włącza animację shake na chwilę, potem wyłącza
  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 600); };

  // ─────────────────────────────────────────────────────────
  // GŁÓWNA FUNKCJA LOGOWANIA
  // Wysyła dane do DummyJSON API i obsługuje odpowiedź
  // ─────────────────────────────────────────────────────────
  const handleLogin = async () => {
    // Walidacja – sprawdź czy pola nie są puste
    if (!username.trim() || !password.trim()) { setError("WYPEŁNIJ OBA POLA"); triggerShake(); return; }

    setLoading(true); setError("");

    try {
      // Zapytanie POST do zewnętrznego API DummyJSON
      // Wysyłamy login i hasło, dostajemy z powrotem token JWT
      const res = await fetch("https://dummyjson.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, expiresInMins: 60 }),
      });

      const data = await res.json();

      // Jeśli serwer zwrócił błąd (np. złe hasło) rzucamy wyjątek
      if (!res.ok) throw new Error(data.message || "BŁĄD LOGOWANIA");

      // Logowanie się udało – pokaż animację sukcesu przez 900ms
      // potem zapisz dane i wyczyść formularz
      setSuccess(true);
      setTimeout(() => {
        login(data.accessToken, {
          firstName: data.firstName,
          lastName: data.lastName,
          username: data.username,
          image: data.image   // zdjęcie profilowe z API
        });
        setSuccess(false); setUsername(""); setPassword("");
      }, 900);

    } catch (e) {
      // Coś poszło nie tak – pokaż błąd i potrząśnij formularzem
      setError(e.message.toUpperCase());
      triggerShake();
    } finally {
      // Zawsze wyłącz spinner ładowania na końcu
      setLoading(false);
    }
  };

  // Obsługa klawisza Enter w polach formularza
  const handleKey = e => { if (e.key === "Enter") handleLogin(); };

  return (
    <>
      <nav className="nav-root">
        <div className="ticker">
          <div className="ticker-tag">LIVE</div>
          <div style={{ overflow: "hidden", flex: 1 }}>
            <div className="ticker-track">
              {[...Array(2)].map((_, i) => (
                <span key={i} style={{ display: "flex" }}>
                  {["DUMMYJSON AUTH API", "//", "emilys / emilyspass", "//", "TOKEN W LOCALSTORAGE", "//", "CONTEXT API", "//", "REACT HOOKS", "//", "BUNGEE FONT", "//"].map((t, j) => (
                    <span key={j} className="ticker-item">{t}</span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="nav-bar">
          <div className="logo">
            <div className="logo-main">AUTHNAV</div>
            <div className="logo-sub">Authorization System</div>
          </div>

          <div className="nav-links">
            {["O NAS", "DOCS", "STATUS", "KONTAKT"].map(l => (
              <div key={l} className="nav-link"><span>{l}</span></div>
            ))}
          </div>

          <div className="vdiv" />

          {/* Warunkowe renderowanie: jeśli NIE ma tokena → pokaż formularz
              jeśli token ISTNIEJE → pokaż panel użytkownika */}
          {!token ? (
            <LoginForm cls="auth-form desktop"
              {...{ username, setUsername, password, setPassword, loading, error, success, shake, showPass, setShowPass, handleLogin, handleKey }} />
          ) : (
            <UserPanel cls="user-panel desktop" user={user} logout={logout} />
          )}

          <button className="hamburger" onClick={() => setMenuOpen(o => !o)}>
            <span style={menuOpen ? { transform: "rotate(45deg) translateY(7px)" } : {}} />
            <span style={menuOpen ? { opacity: 0 } : {}} />
            <span style={menuOpen ? { transform: "rotate(-45deg) translateY(-7px)" } : {}} />
          </button>
        </div>

        <div className="mobile-drawer" style={menuOpen ? { display: "block" } : {}}>
          {!token ? (
            <LoginForm cls="auth-form"
              {...{ username, setUsername, password, setPassword, loading, error, success, shake, showPass, setShowPass, handleLogin, handleKey }} />
          ) : (
            <UserPanel cls="user-panel" user={user} logout={logout} />
          )}
        </div>
      </nav>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// KOMPONENT FORMULARZA LOGOWANIA
// Czysty komponent prezentacyjny – tylko wyświetla UI
// Całą logikę (handleLogin) dostaje z Navbar przez props
// ─────────────────────────────────────────────────────────────
function LoginForm({ cls, username, setUsername, password, setPassword, loading, error, success, shake, showPass, setShowPass, handleLogin, handleKey }) {
  return (
    <div className={`${cls} ${shake ? "shake" : ""}`}>
      {/* Pole loginu */}
      <div className="field-wrap">
        <input className="auth-input" type="text" placeholder="LOGIN"
          value={username} onChange={e => setUsername(e.target.value)}
          onKeyDown={handleKey} autoComplete="username" />
      </div>

      {/* Pole hasła z przyciskiem pokazywania/ukrywania */}
      <div className="field-wrap pass-wrap">
        <input className="auth-input" type={showPass ? "text" : "password"} placeholder="HASŁO"
          value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={handleKey} autoComplete="current-password"
          style={{ paddingRight: 46 }} />
        <button className="toggle-pass" onClick={() => setShowPass(s => !s)} type="button">
          {showPass ? "🙈" : "👁"}
        </button>
        {/* Komunikat błędu – pojawia się tylko gdy error nie jest pusty */}
        {error && <div className="error-tip">{error}</div>}
      </div>

      {/* Przycisk zmienia wygląd w zależności od stanu: ładowanie / sukces / normalny */}
      <button className={`btn-login ${success ? "success" : ""}`}
        onClick={handleLogin} disabled={loading || success} type="button">
        <span className="btn-label">
          {loading ? <span className="spinner" /> : success ? "OK ✓" : "ZALOGUJ"}
        </span>
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// KOMPONENT PANELU UŻYTKOWNIKA
// Wyświetlany zamiast formularza gdy użytkownik jest zalogowany
// Pokazuje avatar, imię i przycisk wylogowania
// ─────────────────────────────────────────────────────────────
function UserPanel({ cls, user, logout }) {
  return (
    <div className={cls}>
      {/* Avatar – wyświetlany tylko jeśli API zwróciło zdjęcie */}
      {user?.image && <img className="user-avatar" src={user.image} alt={user.username} />}
      <div className="user-info">
        <div className="user-name">{user?.firstName?.toUpperCase()} {user?.lastName?.toUpperCase()}</div>
        <div className="user-handle">@{user?.username}</div>
      </div>
      {/* Kliknięcie wywołuje logout z kontekstu – czyści token i localStorage */}
      <button className="btn-logout" onClick={logout} type="button">
        <span>WYLOGUJ</span>
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// STRONA DEMO
// Pokazuje aktualny status sesji i dane zalogowanego użytkownika
// ─────────────────────────────────────────────────────────────
function DemoPage() {
  // Pobiera token i dane użytkownika z globalnego kontekstu
  const { token, user } = useAuth();

  // Licznik animowany – czysto dekoracyjny element UI
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount(c => (c + 1) % 1000), 80);
    return () => clearInterval(id); // czyszczenie interwału przy odmontowaniu
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "'Bungee', sans-serif", color: "#fff", overflowX: "hidden" }}>
      <Navbar />
      <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto", padding: "60px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 52 }}>
          <div style={{ background: "#fff", color: "#000", padding: "4px 14px", fontSize: 9, letterSpacing: 3 }}>SYS</div>
          <div style={{ background: "#1a1a1a", color: "#555", padding: "4px 14px", fontSize: 9, letterSpacing: 3, borderLeft: "2px solid #000" }}>AUTH</div>
          <div style={{ background: "#0d0d0d", color: "#333", padding: "4px 14px", fontSize: 9, letterSpacing: 3, borderLeft: "2px solid #000" }}>V1.0</div>
          <div style={{ flex: 1, height: 2, background: "#111", marginLeft: 16 }} />
          <div style={{ fontFamily: "'Bungee', sans-serif", fontSize: 9, color: "#333", letterSpacing: 2 }}>
            {String(count).padStart(4, "0")}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: "'Bungee Shade', sans-serif", fontSize: "clamp(52px, 9vw, 110px)", color: "#fff", lineHeight: 0.9, letterSpacing: -2 }}>
            ZALOGUJ
          </div>
          <div style={{ fontFamily: "'Bungee Outline', sans-serif", fontSize: "clamp(52px, 9vw, 110px)", color: "#fff", lineHeight: 0.9, letterSpacing: -2, marginTop: 4 }}>
            SIĘ TERAZ
          </div>
        </div>

        <div style={{ display: "flex", gap: 0, marginBottom: 60, alignItems: "flex-start", marginTop: 32 }}>
          <div style={{ width: 4, background: "#fff", alignSelf: "stretch", flexShrink: 0 }} />
          <div style={{ padding: "2px 20px", fontFamily: "'Bungee', sans-serif", fontSize: 11, color: "#555", letterSpacing: 2, lineHeight: 2.2, maxWidth: 540 }}>
            UŻYJ FORMULARZA W NAVBARZE POWYŻEJ.<br />
            DANE TESTOWE:{" "}
            <span style={{ color: "#fff", background: "#1a1a1a", padding: "2px 8px" }}>emilys</span>
            {" "}/{" "}
            <span style={{ color: "#fff", background: "#1a1a1a", padding: "2px 8px" }}>emilyspass</span>
          </div>
        </div>

        {/* Blok statusu – reaguje na zmianę tokena w kontekście */}
        <div style={{ border: "2px solid #fff", display: "grid", gridTemplateColumns: "auto 1fr" }}>
          <div style={{ background: "#fff", color: "#000", padding: "20px 16px", writingMode: "vertical-rl", textOrientation: "mixed", transform: "rotate(180deg)", fontFamily: "'Bungee', sans-serif", fontSize: 10, letterSpacing: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
            STATUS
          </div>
          <div style={{ padding: "28px 32px", borderLeft: "2px solid #fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              {/* Kwadracik zmienia kolor zależnie od stanu sesji */}
              <div style={{ width: 10, height: 10, background: token ? "#fff" : "#1a1a1a", border: "2px solid #fff", transition: "background 0.3s", flexShrink: 0 }} />
              <div style={{ fontFamily: "'Bungee', sans-serif", fontSize: 10, color: "#555", letterSpacing: 3 }}>
                {token ? "SESJA AKTYWNA" : "BRAK SESJI — ZALOGUJ SIĘ"}
              </div>
            </div>

            {/* Warunkowe renderowanie danych użytkownika lub komunikatu */}
            {token ? (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                  {user?.image && (
                    <img src={user.image} alt="" style={{ width: 52, height: 52, border: "2px solid #fff", filter: "grayscale(100%) contrast(120%)", objectFit: "cover" }} />
                  )}
                  <div>
                    <div style={{ fontFamily: "'Bungee Shade', sans-serif", fontSize: 24, color: "#fff", lineHeight: 1 }}>
                      {user?.firstName?.toUpperCase()} {user?.lastName?.toUpperCase()}
                    </div>
                    <div style={{ fontFamily: "'Bungee', sans-serif", fontSize: 9, color: "#555", letterSpacing: 3, marginTop: 4 }}>
                      @{user?.username}
                    </div>
                  </div>
                </div>
                {/* Wyświetla pierwsze 72 znaki tokena JWT – token jest długi, pokazujemy fragment */}
                <div style={{ background: "#0a0a0a", border: "1px solid #1a1a1a", padding: "12px 16px", fontFamily: "'Bungee', sans-serif", fontSize: 8, color: "#333", letterSpacing: 1, lineHeight: 1.8, wordBreak: "break-all" }}>
                  TOKEN // {token.slice(0, 72)}…
                </div>
              </div>
            ) : (
              <div style={{ fontFamily: "'Bungee', sans-serif", fontSize: 11, color: "#222", letterSpacing: 2 }}>
                — — — — — — — — — — — — — — — — — — — — —
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0, marginTop: 32, border: "2px solid #111" }}>
          {[
            { label: "TECHNOLOGIA", val: "REACT" },
            { label: "STATE", val: "CONTEXT" },
            { label: "STORAGE", val: "LOCAL" },
          ].map((item, i) => (
            <div key={i} style={{ padding: "20px 24px", borderLeft: i > 0 ? "2px solid #111" : "none" }}>
              <div style={{ fontFamily: "'Bungee', sans-serif", fontSize: 8, color: "#333", letterSpacing: 3, marginBottom: 8 }}>{item.label}</div>
              <div style={{ fontFamily: "'Bungee Shade', sans-serif", fontSize: 22, color: "#fff" }}>{item.val}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 60, display: "flex", alignItems: "center", gap: 16, borderTop: "2px solid #111", paddingTop: 24 }}>
          <span style={{ fontFamily: "'Bungee', sans-serif", fontSize: 9, color: "#222", letterSpacing: 4 }}>AUTHNAV SYSTEM</span>
          <div style={{ flex: 1, height: 1, background: "#111" }} />
          <span style={{ fontFamily: "'Bungee', sans-serif", fontSize: 9, color: "#222", letterSpacing: 3 }}>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </div>
  );
}

// Główny komponent – opakowuje całą aplikację w AuthProvider
// dzięki temu każdy komponent wewnątrz ma dostęp do kontekstu autoryzacji
export default function App() {
  return <AuthProvider><DemoPage /></AuthProvider>;
}