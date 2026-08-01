const express = require("express");
const axios = require("axios");
const app = express();

const CLIENT_ID = "1533153442212872273";
const CLIENT_SECRET = "yJ_yJm2T_rP8HADTWAng69RacxSNOoee";
const REDIRECT_URI = "https://verifica-discord.onrender.com";

app.get("/login", (req, res) => {
    const url =
        `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}` +
        `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
        `&response_type=code&scope=identify`;
    res.redirect(url);
});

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
                ✔ Verifica completata!<br>
                Utente: ${user.data.username}
            </h1>
        `);

    } catch (err) {
        res.send("❌ Errore nella verifica Discord.");
    }
});

app.listen(3000, () => console.log("Tickord backend attivo"));
