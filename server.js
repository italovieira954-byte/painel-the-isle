require("dotenv").config();

const express = require("express");
const session = require("express-session");
const passport = require("passport");
const SteamStrategy = require("passport-steam").Strategy;
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET || !process.env.STEAM_API_KEY || !process.env.STEAM_RETURN_URL) {
  console.error("Configure SESSION_SECRET, STEAM_API_KEY e STEAM_RETURN_URL no arquivo .env");
  process.exit(1);
}

app.set("trust proxy", 1);
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

passport.use(new SteamStrategy({
  returnURL: process.env.STEAM_RETURN_URL,
  realm: new URL(process.env.STEAM_RETURN_URL).origin + "/",
  apiKey: process.env.STEAM_API_KEY
}, (identifier, profile, done) => {
  // SteamID64 vem do perfil autenticado pela Steam.
  const steamId = profile.id;
  const player = {
    steamId,
    displayName: profile.displayName || "Jogador Steam",
    avatar: profile.photos && profile.photos[2] ? profile.photos[2].value :
            (profile.photos && profile.photos[0] ? profile.photos[0].value : ""),
    profileUrl: profile._json && profile._json.profileurl ? profile._json.profileurl : ""
  };

  // TODO: persistir/atualizar player em banco de dados usando steamId como chave.
  // Nunca confie em um SteamID enviado pelo navegador sem validar a sessão.
  return done(null, player);
}));

app.use(express.static(path.join(__dirname, "public")));

app.get("/auth/steam", passport.authenticate("steam"));

app.get("/auth/steam/return",
  passport.authenticate("steam", { failureRedirect: "/?login=failed" }),
  (req, res) => res.redirect("/"));

app.get("/api/me", (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ authenticated: false });
  }
  res.json({ authenticated: true, player: req.user });
});

app.post("/auth/logout", (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    req.session.destroy(() => res.json({ ok: true }));
  });
});

// Exemplo de endpoint para um sistema confiável do servidor consultar.
// Proteja com autenticação própria antes de publicar; não deixe aberto.
app.get("/api/player/:steamId", (req, res) => {
  res.status(501).json({
    error: "Integração com banco/API do servidor ainda não configurada",
    steamId: req.params.steamId
  });
});

app.listen(PORT, () => console.log(`Painel disponível em http://localhost:${PORT}`));
