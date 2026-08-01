const express = require("express");
const axios = require("axios");
const mongoose = require("mongoose");
const session = require("express-session");
const app = express();

app.use(express.json());
app.use(session({ secret: "tickord", resave: false, saveUninitialized: true }));

// MONGODB
mongoose.connect("mongodb+srv://uehehticink_db_user:f1YsBbUqmiKJ5vQi@ciroword3.8d9p7aq.mongodb.net/?appName=ciroword3");

// MODELLI
const Server = mongoose.model("Server", {
    guildId: String,
    panelChannel: String,
    ticketCategory: String,
    staffRole: String
});

// LOGIN DISCORD
app.get("/auth", async (req, res) => {
    const code = req.query.code;

    const token = await axios.post(
        "https://discord.com/api/oauth2/token",
        new URLSearchParams({
            client_id: "1533153442212872273",
            client_secret: "yJ_yJm2T_rP8HADTWAng69RacxSNOoee",
            grant_type: "authorization_code",
            code,
            redirect_uri: "https://verifica-discord.onrender.com/auth"
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const user = await axios.get("https://discord.com/api/users/@me", {
        headers: { Authorization: `Bearer ${token.data.access_token}` }
    });

    req.session.user = user.data;
    res.redirect("/dashboard");
});

// DASHBOARD
app.get("/dashboard", async (req, res) => {
    if (!req.session.user) return res.send("Non sei loggato.");

    const guilds = await axios.get("https://discord.com/api/users/@me/guilds", {
        headers: { Authorization: `Bot MTUzMzE1MzQ0MjIxMjg3MjI3Mw.GJna-Q.A4Otca0THNxbgODM2TQuHOeDIL4dO-MnOAC2hwMTUzMzE1MzQ0MjIxMjg3MjI3Mw.GJna-Q.A4Otca0THNxbgODM2TQuHOeDIL4dO-MnOAC2hw` }
    });

    let html = `<h1 style="color:white;font-family:sans-serif;">Dashboard Tickord</h1>`;

    guilds.data.forEach(g => {
        html += `
            <div style="color:white;font-family:sans-serif;margin:20px;">
                <h2>${g.name}</h2>
                <button onclick="window.location.href='/config?guild=${g.id}'">Configura</button>
            </div>
        `;
    });

    res.send(html);
});

// CONFIGURAZIONE SERVER
app.get("/config", async (req, res) => {
    const guildId = req.query.guild;

    let server = await Server.findOne({ guildId });
    if (!server) {
        server = await Server.create({
            guildId,
            panelChannel: null,
            ticketCategory: null,
            staffRole: null
        });
    }

    res.send(`
        <h1 style="color:white;font-family:sans-serif;">Configura ${guildId}</h1>

        <form method="POST" action="/save-config">
            <input type="hidden" name="guildId" value="${guildId}">

            <label style="color:white;">ID Canale Pannello</label><br>
            <input name="panelChannel" value="${server.panelChannel || ""}"><br><br>

            <label style="color:white;">ID Categoria Ticket</label><br>
            <input name="ticketCategory" value="${server.ticketCategory || ""}"><br><br>

            <label style="color:white;">ID Ruolo Staff</label><br>
            <input name="staffRole" value="${server.staffRole || ""}"><br><br>

            <button type="submit">Salva</button>
        </form>
    `);
});

// SALVA CONFIG
app.post("/save-config", express.urlencoded({ extended: true }), async (req, res) => {
    const { guildId, panelChannel, ticketCategory, staffRole } = req.body;

    await Server.updateOne({ guildId }, {
        panelChannel,
        ticketCategory,
        staffRole
    });

    res.send("✔ Config salvata!");
});

// CREA PANNELLO
app.post("/create-panel", async (req, res) => {
    await axios.post("http://localhost:3001/create-panel", {
        guildId: req.body.guildId
    });
    res.send("✔ Pannello creato!");
});

// APRI TICKET
app.post("/open-ticket", async (req, res) => {
    await axios.post("http://localhost:3001/open-ticket", {
        guildId: req.body.guildId
    });
    res.send("✔ Ticket aperto!");
});

app.listen(3000, () => console.log("Backend Tickord attivo"));
