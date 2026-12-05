const form = document.getElementById("application");
const button = document.getElementById("submit");
const message = document.getElementById("message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  button.disabled = true;
  button.textContent = "ОТПРАВКА...";
  message.textContent = "";
  message.className = "";

  const payload = Object.fromEntries(new FormData(form).entries());

  try {
    const response = await fetch("/api/application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Ошибка отправки");

    message.textContent = "Заявка успешно отправлена руководству семьи в Discord!";
    message.className = "success";
    form.reset();
  } catch (error) {
    message.textContent = error.message || "Не удалось отправить заявку.";
    message.className = "error";
  } finally {
    button.disabled = false;
    button.innerHTML = 'ОТПРАВИТЬ ЗАЯВКУ <span>→</span>';
  }
});
