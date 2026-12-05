require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const clean = (value, max = 1000) => String(value || "").trim().slice(0, max);

app.post("/api/application", async (req, res) => {
  const data = req.body || {};
  const application = {
    discord: clean(data.discord, 60),
    q2: clean(data.q2, 200),
    q3: clean(data.q3, 200),
    q4: clean(data.q4, 200)
  };

  if (Object.values(application).some(v => !v)) {
    return res.status(400).json({ error: "Заполните все обязательные поля." });
  }
  if (!process.env.DISCORD_WEBHOOK_URL) {
    return res.status(503).json({ error: "Discord пока не подключён. Администратор должен настроить webhook." });
  }

  const embed = {
    title: "Новая анкета на повышение",
    color: 5793266,
    fields: [
      { name: "Ник в Discord", value: application.discord },
      { name: "2. Реклама в канале семьи", value: application.q2 },
      { name: "3. Максимум выговоров", value: application.q3 },
      { name: "4. Оскорбления из-за возраста или страны", value: application.q4 }
    ],
    footer: { text: "Система заявок семьи • GTA 5 RP" },
    timestamp: new Date().toISOString()
  };

  try {
    const response = await fetch(process.env.DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] })
    });
    if (!response.ok) throw new Error(`Discord ответил: ${response.status}`);
    res.json({ ok: true });
  } catch (error) {
    console.error("Discord webhook error:", error.message);
    res.status(502).json({ error: "Не удалось отправить заявку в Discord. Попробуйте позже." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Сайт запущен: http://localhost:${port}`));
