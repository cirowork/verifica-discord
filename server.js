const express = require("express");
const axios = require("axios");
const app = express();

const CLIENT_ID = "INSERISCI_CLIENT_ID";
const CLIENT_SECRET = "INSERISCI_CLIENT_SECRET";
const REDIRECT_URI = "https://TUO-DOMINIO/callback";

// LOGIN DISCORD
app.get("/login", (req, res) => {
    const url =
        `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}` +
        `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
        `&response_type=code&scope=identify`;
    res.redirect(url);
});

// CALLBACK DISCORD
app.get("/callback", async (req, res) => {
    const code = req.query.code;

    try {
        const token = await axios.post(
            "https://discord.com/api/oauth2/token",
            new URLSearchParams({
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET,
                grant_type: "authorization_code",
                code,
                redirect_uri: REDIRECT_URI
            }),
            { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );

        const user = await axios.get("https://discord.com/api/users/@me", {
            headers: { Authorization: `Bearer ${token.data.access_token}` }
        });

        res.send(`
            <h1 style="font-family:sans-serif;">
                Verifica completata!<br>
                Utente verificato: ${user.data.username}
            </h1>
        `);

    } catch (err) {
        res.send("Errore nella verifica Discord.");
    }
});

// ENDPOINT VERIFICA (Linked Roles / Bot)
app.get("/api/verify", (req, res) => {
    const userId = req.query.user_id;

    // LOGICA DI VERIFICA
    const verified = true;

    if (!verified) {
        return res.json({
            verified: false,
            reason: "Non hai i requisiti."
        });
    }

    return res.json({ verified: true });
});

app.listen(3000, () => console.log("Tickord backend attivo"));
