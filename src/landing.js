// src/landing.js

const DEMO_PET_PUBLIC_ID = "d8a874b5";

export function renderLanding(container) {
  const hasDemoPet =
    Boolean(DEMO_PET_PUBLIC_ID) &&
    DEMO_PET_PUBLIC_ID !== "TU_PUBLIC_ID_DE_EJEMPLO";

  const demoCardUrl = hasDemoPet
    ? `/?p=${encodeURIComponent(DEMO_PET_PUBLIC_ID)}`
    : "/?view=login";

  container.innerHTML = `
    <div class="min-h-screen bg-[#F2F5F7] text-slate-900 flex flex-col">
      <!-- Navbar -->
      <header class="max-w-6xl w-full mx-auto px-6 py-5 flex items-center justify-between">
        <a href="/" class="flex items-center gap-2.5">
          <span class="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-xs shadow-sm">
            QR
          </span>
          <span class="font-extrabold text-slate-900 text-base tracking-tight">
            Carnet Salud Digital
          </span>
        </a>

        <div class="flex items-center gap-3">
          <a href="${demoCardUrl}" class="hidden sm:inline-block text-xs font-bold text-slate-600 hover:text-teal-700 px-3 py-2 transition-colors">
            Ver Ejemplo
          </a>
          <a href="/?view=login" class="bg-slate-900 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-full transition-colors shadow-sm">
            Acceso Clínicas
          </a>
        </div>
      </header>

      <!-- Contenido Principal -->
      <main class="flex-1 max-w-6xl w-full mx-auto px-6 space-y-16 pb-20">
        <!-- Hero dentro de Gran Card -->
        <section class="bg-white rounded-[2.5rem] p-8 sm:p-12 lg:p-14 shadow-sm border border-slate-200/80 grid lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-7 space-y-6">
            <span class="inline-block px-3.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-extrabold">
              Software Veterinario · Carnet QR
            </span>

            <h1 class="text-4xl sm:text-5xl font-black text-slate-950 tracking-tight leading-[1.08]">
              Moderniza cada consulta con carnets digitales escaneables.
            </h1>

            <p class="text-base text-slate-600 leading-relaxed max-w-xl">
              Olvídate de las fichas en papel deterioradas. Registra vacunas y controles en la nube y entrega a cada tutor acceso inmediato desde su teléfono.
            </p>

            <div class="flex flex-col sm:flex-row gap-3.5 pt-2">
              <a href="${demoCardUrl}" class="inline-flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm px-7 py-4 rounded-full shadow-md shadow-teal-600/20 transition-colors">
                Ver Carnet en Vivo →
              </a>
              <a href="/?view=login&demo=1" class="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm px-7 py-4 rounded-full transition-colors">
                Probar Panel Demo
              </a>
            </div>
          </div>

          <div class="lg:col-span-5">
            <div class="rounded-[2rem] overflow-hidden aspect-[4/4] bg-slate-100 shadow-lg border border-slate-100">
              <img
                src="https://images.unsplash.com/photo-1596272875729-ed2ff7d6d9c5?auto=format&fit=crop&w=900&q=80"
                alt="Atención veterinaria"
                class="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        <!-- Cards con Imágenes -->
        <section class="space-y-8">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 class="text-2xl sm:text-3xl font-black text-slate-950">
              Un flujo pensado para clínicas reales
            </h2>
            <a href="${demoCardUrl}" class="text-xs font-extrabold text-teal-700 hover:underline">
              Explorar ficha pública →
            </a>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            <article class="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4 shadow-sm hover:shadow-md transition-shadow">
              <img
                src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80"
                alt="Perro golden"
                class="w-full h-44 object-cover rounded-2xl"
              />
              <div>
                <h3 class="font-extrabold text-base text-slate-900">1. Registro de pacientes</h3>
                <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Crea el perfil con foto, microchip y controles sanitarios en un panel intuitivo.
                </p>
              </div>
            </article>

            <article class="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4 shadow-sm hover:shadow-md transition-shadow">
              <img
                src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80"
                alt="Gato"
                class="w-full h-44 object-cover rounded-2xl"
              />
              <div>
                <h3 class="font-extrabold text-base text-slate-900">2. Generación de QR</h3>
                <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Cada mascota obtiene su código QR único listo para imprimir o compartir.
                </p>
              </div>
            </article>

            <article class="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4 shadow-sm hover:shadow-md transition-shadow">
              <img
                src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80"
                alt="Perros paseando"
                class="w-full h-44 object-cover rounded-2xl"
              />
              <div>
                <h3 class="font-extrabold text-base text-slate-900">3. Consulta instantánea</h3>
                <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  El tutor accede al historial actualizado desde cualquier navegador móvil.
                </p>
              </div>
            </article>
          </div>
        </section>

        <!-- CTA Final -->
        <section class="bg-teal-700 text-white rounded-[2.5rem] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg shadow-teal-900/15">
          <div class="space-y-2 max-w-xl">
            <h2 class="text-2xl sm:text-3xl font-black">Comienza hoy en tu veterinaria</h2>
            <p class="text-teal-100 text-sm">
              Prueba la plataforma con nuestra cuenta demo o solicita una cuenta piloto gratuita.
            </p>
          </div>
          <div class="flex flex-wrap gap-3 shrink-0">
            <a href="/?view=login&demo=1" class="bg-white text-teal-900 font-extrabold text-xs px-6 py-4 rounded-full hover:bg-teal-50 transition-colors">
              Probar Panel Demo
            </a>
            <a href="mailto:renato.lopez.espinoza@gmail.com?subject=Piloto%20Carnet%20Salud%20Digital" class="border border-white/30 text-white font-bold text-xs px-6 py-4 rounded-full hover:bg-white/10 transition-colors">
              Solicitar Acceso
            </a>
          </div>
        </section>
      </main>

      <!-- Footer -->
      <footer class="border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
        Carnet Salud Digital · <a href="https://renlespinoza.github.io/Portafolio/" target="_blank" rel="noopener noreferrer" class="underline font-semibold text-slate-800 hover:text-teal-700">Renato López Espinoza</a>
      </footer>
    </div>
  `;
}
