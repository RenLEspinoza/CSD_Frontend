import { API_URL } from "./config.js";

export function renderLogin(appContainer) {
  appContainer.innerHTML = `
    <div class="min-h-screen bg-[#F2F5F7] flex flex-col items-center justify-center p-4 text-slate-900">
      <div class="w-full max-w-md space-y-5">
        <!-- Marca superior -->
        <div class="flex items-center justify-center">
          <a href="/" class="inline-flex items-center gap-2.5 group">
            <span class="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-xs shadow-sm group-hover:bg-teal-700 transition-colors">
              QR
            </span>
            <span class="font-extrabold text-slate-900 text-base tracking-tight">
              Carnet Salud Digital
            </span>
          </a>
        </div>

        <!-- Tarjeta de Login -->
        <div class="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200/80">
          <div class="text-center mb-6">
            <div class="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 border border-teal-200/70 flex items-center justify-center mx-auto">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <h2 class="text-2xl font-black text-slate-950 tracking-tight mt-3">Acceso Veterinaria</h2>
            <p class="text-xs text-slate-500 mt-1">Ingresa tus credenciales para administrar pacientes y fichas.</p>
          </div>

          <form id="loginForm" class="space-y-4">
            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Correo Electrónico</label>
              <input 
                type="email" 
                id="email" 
                required 
                placeholder="clinica@carnetvet.cl"
                class="w-full px-4 py-3 rounded-2xl bg-[#F2F5F7]/70 border border-slate-200/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent text-sm transition-all"
              />
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Contraseña</label>
              <input 
                type="password" 
                id="password" 
                required 
                placeholder="••••••••"
                class="w-full px-4 py-3 rounded-2xl bg-[#F2F5F7]/70 border border-slate-200/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent text-sm transition-all"
              />
            </div>

            <div id="errorMessage" class="hidden p-3 bg-red-50 text-red-600 text-xs rounded-2xl border border-red-100 text-center font-medium"></div>

            <button 
              type="submit" 
              id="submitBtn"
              class="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-full shadow-md shadow-teal-600/20 transition-colors text-sm flex items-center justify-center gap-2"
            >
              <span>Iniciar Sesión</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>

            <button 
              type="button" 
              id="btn-fill-demo" 
              class="w-full mt-2 bg-[#F2F5F7] hover:bg-slate-200/80 text-slate-800 font-bold py-3 rounded-full text-xs transition-colors border border-slate-200/90 flex items-center justify-center gap-2"
            >
              <svg class="w-4 h-4 text-teal-700" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
              </svg>
              <span>Usar cuenta de demostración</span>
            </button>
          </form>

          <div class="mt-6 text-center border-t border-slate-100 pt-4">
            <a href="/" class="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-700 font-semibold transition-colors">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Volver al inicio</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  const loginForm = appContainer.querySelector("#loginForm");
  const emailInput = appContainer.querySelector("#email");
  const passwordInput = appContainer.querySelector("#password");
  const errorMessage = appContainer.querySelector("#errorMessage");
  const submitBtn = appContainer.querySelector("#submitBtn");

  const fillDemoCredentials = () => {
    const currentEmail = appContainer.querySelector("#email");
    const currentPassword = appContainer.querySelector("#password");
    const currentError = appContainer.querySelector("#errorMessage");
    if (!currentEmail || !currentPassword) return;

    currentEmail.value = "demo@carnetvet.cl";
    currentPassword.value = "DemoVet2026";
    currentError?.classList.add("hidden");
    currentEmail.dispatchEvent(new Event("input", { bubbles: true }));
    currentPassword.dispatchEvent(new Event("input", { bubbles: true }));
  };

  // Delegación de eventos sobre el contenedor para evitar listeners perdidos al re-renderizar
  appContainer.addEventListener("click", (e) => {
    const demoBtn = e.target.closest("#btn-fill-demo");
    if (!demoBtn) return;

    e.preventDefault();
    fillDemoCredentials();
  });

  // Si viene desde ?view=login&demo=1, rellena automáticamente al cargar
  if (new URLSearchParams(window.location.search).get("demo") === "1") {
    fillDemoCredentials();
  }

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMessage.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Ingresando...</span>`;

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error al iniciar sesión");
      }

      localStorage.setItem("vetToken", data.token);
      localStorage.setItem("vetUser", JSON.stringify(data.user));

      window.location.href = "/?view=dashboard";
    } catch (err) {
      errorMessage.textContent = err.message;
      errorMessage.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `
        <span>Iniciar Sesión</span>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
        </svg>
      `;
    }
  });
}
