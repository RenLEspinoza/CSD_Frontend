import { API_URL } from "./config.js";

export async function renderDashboard(appContainer) {
  const token = localStorage.getItem("vetToken");
  const user = JSON.parse(localStorage.getItem("vetUser") || "{}");

  let currentPetId = null;
  let editingPetId = null;
  let editingRecordId = null;
  let isSubmittingPet = false;
  let isSubmittingVaccine = false;
  let allPets = [];

  let currentPreviewObjectUrl = null;

  const revokePreviewUrl = () => {
    if (currentPreviewObjectUrl) {
      URL.revokeObjectURL(currentPreviewObjectUrl);
      currentPreviewObjectUrl = null;
    }
  };

  const speciesBackgrounds = {
    Perro:
      "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80",
    Gato: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80",
    Conejo:
      "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=600&q=80",
    Ave: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=600&q=80",
    Otro: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=600&q=80",
  };

  appContainer.innerHTML = `
    <div class="min-h-screen bg-[#F2F5F7] p-4 sm:p-6 text-slate-900">
      <div class="max-w-5xl mx-auto space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <span class="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </span>
            <div>
              <h1 class="text-2xl font-black text-slate-950 tracking-tight">Panel Veterinario</h1>
              <p class="text-xs text-slate-500 mt-0.5">
                Bienvenido/a, <span class="font-bold text-teal-700">${user.vetName || "Doctor/a"}</span>
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button id="openRegisterModal" class="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-3 px-5 rounded-full shadow-sm transition-colors flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>Nueva Mascota</span>
            </button>
            <button id="logoutBtn" type="button" aria-label="Cerrar sesión" class="bg-[#F2F5F7] hover:bg-slate-200 text-slate-700 text-xs font-bold py-3 px-4 rounded-full border border-slate-200/80 transition-colors inline-flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
              <span>Salir</span>
            </button>
          </div>
        </div>

        <!-- Listado + Buscador en tiempo real -->
        <div class="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200/80">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 class="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Pacientes Registrados</h2>
              <p id="petsCounter" class="text-[11px] text-slate-400 mt-0.5"></p>
            </div>
            <div class="relative w-full sm:w-72">
  <span class="absolute inset-y-0 left-3.5 flex items-center text-slate-400 pointer-events-none">
    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  </span>
  <input 
    type="text" 
    id="searchInput" 
    placeholder="Buscar mascota, tutor o microchip..." 
    aria-label="Buscar mascota, tutor o microchip"
    class="w-full pl-9 pr-8 py-2.5 rounded-full border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none bg-[#F2F5F7]/70 focus:bg-white transition-all"
  />
  <button 
    type="button" 
    id="clearSearchBtn" 
    aria-label="Limpiar búsqueda"
    title="Limpiar búsqueda"
    class="hidden absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors"
  >
    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  </button>
</div>
          </div>
          
          <div id="petsContainer" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <p class="text-xs text-slate-400 col-span-full text-center py-8">Cargando pacientes...</p>
          </div>
        </div>

      </div>
    </div>

    <!-- Modal 1: Crear / Editar Mascota -->
    <div id="petModal" class="fixed inset-0 bg-slate-900/50 hidden items-center justify-center p-4 z-40">
      <div class="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl border border-slate-200/80 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <h3 id="petModalTitle" class="text-lg font-black text-slate-900">Registrar Paciente</h3>
          <button id="closeModal" type="button" aria-label="Cerrar modal de registro de mascota" class="w-8 h-8 rounded-full bg-[#F2F5F7] hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors" aria-label="Cerrar">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form id="createPetForm" class="space-y-3">
          <div class="flex items-center gap-3 p-3 bg-[#F2F5F7] rounded-2xl border border-slate-200/70">
            <img id="photoPreview" src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=200&q=70" alt="Vista previa" class="w-16 h-16 rounded-2xl object-cover border border-white shadow-sm shrink-0" />
            <div class="flex-1 min-w-0">
              <label class="block text-[11px] font-bold uppercase text-slate-600 mb-1">Fotografía del Paciente</label>
              <input type="file" id="petPhoto" accept="image/jpeg,image/png,image/webp" class="block w-full text-[11px] text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-teal-100 file:text-teal-800 hover:file:bg-teal-200 cursor-pointer" />
              <p class="text-[10px] text-slate-400 mt-1">JPG, PNG o WEBP (máx. 5 MB)</p>
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Nombre de la Mascota *</label>
            <input type="text" id="petName" required placeholder="Ej: Paltita" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Especie *</label>
              <select id="petSpecies" required class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none bg-white">
                <option value="Perro">Perro</option>
                <option value="Gato">Gato</option>
                <option value="Conejo">Conejo</option>
                <option value="Ave">Ave</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Raza</label>
              <input type="text" id="petBreed" placeholder="Ej: Bombay" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">N° Microchip</label>
              <input type="text" id="petMicrochip" placeholder="988000000..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
            </div>
            <div>
              <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Fecha Nacimiento</label>
              <input type="date" id="petBirthDate" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
            </div>
          </div>

          <hr class="border-slate-100 my-2" />

          <div>
            <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Nombre Tutor *</label>
            <input type="text" id="ownerName" required placeholder="Ej: Renato López" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
          </div>

          <div>
  <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Teléfono Tutor</label>
  <input type="text" id="ownerPhone" placeholder="+56912345678" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
</div>

          <div id="formError" class="hidden p-2.5 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100 text-center"></div>

          <button type="submit" id="savePetBtn" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-full shadow-sm text-xs transition-colors mt-2">
            Guardar Paciente y Generar QR
          </button>
        </form>

        <div id="qrResult" class="hidden text-center space-y-3 pt-2">
          <div class="p-4 bg-teal-50/80 border border-teal-200/70 rounded-2xl flex flex-col items-center">
            <div class="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center mb-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <p class="text-xs font-extrabold text-teal-950 mb-2">¡Paciente Creado Exitosamente!</p>
            <img id="qrImage" src="" alt="Código QR Mascota" class="w-40 h-40 rounded-xl shadow border border-white" />
            <p class="text-[10px] text-slate-500 mt-2 font-mono" id="qrPublicId"></p>
          </div>
          <a id="downloadQrBtn" download="carnet-qr.png" href="" class="block w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-full shadow-sm transition-colors">
            Descargar Imagen QR
          </a>
          <button id="finishBtn" type="button" aria-label="Cerrar y volver al listado" class="w-full bg-[#F2F5F7] hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-full transition-colors">
            Cerrar y Volver al Listado
          </button>
        </div>

      </div>
    </div>

    <!-- Modal 2: Crear / Editar Registro Médico -->
    <div id="vaccineModal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm hidden items-center justify-center p-4 z-50">
      <div class="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl border border-slate-200/80">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
              </svg>
            </span>
            <h3 id="vaccineModalTitle" class="text-lg font-black text-slate-900">Agregar Registro Médico</h3>
          </div>
          <button id="closeVaccineModal" type="button" aria-label="Cerrar modal de registro médico" class="w-8 h-8 rounded-full bg-[#F2F5F7] hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form id="createVaccineForm" class="space-y-3">
          <div>
            <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Tipo de Registro *</label>
            <select id="vacType" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none bg-white">
              <option value="Vacuna">Vacuna</option>
              <option value="Desparasitación">Desparasitación</option>
              <option value="Consulta">Consulta</option>
              <option value="Examen">Examen</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Título *</label>
            <input type="text" id="vacTitle" required placeholder="Ej: Triple Felina, Antirrábica, Desparasitación" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Fecha Aplicación *</label>
              <input type="date" id="vacDateApplied" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
            </div>
            <div>
              <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Próxima Dosis</label>
              <input type="date" id="vacNextDueDate" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none" />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Observaciones / Notas</label>
            <textarea id="vacNotes" rows="2" placeholder="Lote, marca o comentarios adicionales..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-600 focus:border-transparent outline-none resize-none"></textarea>
          </div>

          <div id="vaccineError" class="hidden p-2.5 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100 text-center"></div>

          <button type="submit" id="saveVaccineBtn" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-full shadow-sm text-xs transition-colors mt-2">
            Guardar Registro Médico
          </button>
        </form>
      </div>
    </div>

    <!-- Modal 3: Ver, Editar o Eliminar Historial Médico de un Paciente -->
    <div id="historyModal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm hidden items-center justify-center p-4 z-50">
      <div class="bg-white rounded-[2rem] p-6 max-w-lg w-full shadow-2xl border border-slate-200/80 max-h-[88vh] flex flex-col">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div>
            <h3 id="historyModalTitle" class="text-lg font-black text-slate-900">Historial Clínico</h3>
            <p class="text-[11px] text-slate-400">Edita o elimina registros aplicados al paciente</p>
          </div>
          <button id="closeHistoryModal" type="button" aria-label="Cerrar modal de historial médico" class="w-8 h-8 rounded-full bg-[#F2F5F7] hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div id="historyListContainer" class="flex-1 overflow-y-auto space-y-2.5 pr-1"></div>

        <div class="pt-4 mt-4 border-t border-slate-100 flex justify-between gap-2.5">
          <button id="addFromHistoryBtn" type="button" aria-label="Agregar nuevo registro" class="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2.5 rounded-full shadow-sm transition-colors">
            + Nuevo Registro
          </button>
          <button id="doneHistoryBtn" type="button" aria-label="Cerrar modal de historial médico" class="bg-[#F2F5F7] hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 px-5 rounded-full transition-colors">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  `;

  // Referencias DOM
  const petsContainer = document.getElementById("petsContainer");
  const petsCounter = document.getElementById("petsCounter");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const petModal = document.getElementById("petModal");
  const petModalTitle = document.getElementById("petModalTitle");
  const savePetBtn = document.getElementById("savePetBtn");
  const petPhotoInput = document.getElementById("petPhoto");
  const photoPreview = document.getElementById("photoPreview");
  const petSpeciesSelect = document.getElementById("petSpecies");
  const vaccineModal = document.getElementById("vaccineModal");
  const vaccineModalTitle = document.getElementById("vaccineModalTitle");
  const saveVaccineBtn = document.getElementById("saveVaccineBtn");
  const historyModal = document.getElementById("historyModal");
  const historyModalTitle = document.getElementById("historyModalTitle");
  const historyListContainer = document.getElementById("historyListContainer");
  const closeHistoryModal = document.getElementById("closeHistoryModal");
  const doneHistoryBtn = document.getElementById("doneHistoryBtn");
  const addFromHistoryBtn = document.getElementById("addFromHistoryBtn");
  const openRegisterModal = document.getElementById("openRegisterModal");
  const closeModal = document.getElementById("closeModal");
  const closeVaccineModal = document.getElementById("closeVaccineModal");
  const createPetForm = document.getElementById("createPetForm");
  const createVaccineForm = document.getElementById("createVaccineForm");
  const formError = document.getElementById("formError");
  const vaccineError = document.getElementById("vaccineError");
  const qrResult = document.getElementById("qrResult");
  const qrImage = document.getElementById("qrImage");
  const qrPublicId = document.getElementById("qrPublicId");
  const downloadQrBtn = document.getElementById("downloadQrBtn");
  const finishBtn = document.getElementById("finishBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const todayStr = new Date().toISOString().split("T")[0];

  // Funcion auxiliar para obtener la URL de la foto del paciente, ya sea desde un enlace externo o desde el servidor
  const resolvePetPhoto = (pet) => {
    if (pet.photoUrl) {
      return pet.photoUrl.startsWith("http")
        ? pet.photoUrl
        : `${API_URL}${pet.photoUrl}`;
    }
    return speciesBackgrounds[pet.species] || speciesBackgrounds.Otro;
  };

  // Función auxiliar para formatear fechas en formato corto (dd/mmm/yyyy)
  const formatDateShort = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Función auxiliar para obtener el ícono SVG correspondiente a la especie de la mascota
  const getSpeciesIconSvg = (species) => {
    if (species === "Ave") {
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>`;
    }
    return `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>`;
  };

  petPhotoInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    revokePreviewUrl();
    currentPreviewObjectUrl = URL.createObjectURL(file);
    photoPreview.src = currentPreviewObjectUrl;
  };

  petSpeciesSelect.onchange = () => {
    if (!petPhotoInput.files.length && !editingPetId) {
      photoPreview.src =
        speciesBackgrounds[petSpeciesSelect.value] || speciesBackgrounds.Otro;
    }
  };

  // Abrir modal de registro de mascota
  openRegisterModal.onclick = () => {
    editingPetId = null;
    petModalTitle.textContent = "Registrar Paciente";
    savePetBtn.textContent = "Guardar Paciente y Generar QR";
    createPetForm.reset();
    revokePreviewUrl();
    photoPreview.src = speciesBackgrounds.Perro;
    createPetForm.classList.remove("hidden");
    qrResult.classList.add("hidden");
    formError.classList.add("hidden");
    petModal.classList.remove("hidden");
    petModal.classList.add("flex");
  };

  // Cerrar modal de registro de mascota
  const hideModal = () => {
    if (isSubmittingPet) return;
    editingPetId = null;
    revokePreviewUrl();
    petModal.classList.add("hidden");
    petModal.classList.remove("flex");
  };

  closeModal.onclick = hideModal;
  finishBtn.onclick = () => {
    hideModal();
    loadPets();
  };

  // Cerrar modal de registro médico
  const hideVaccineModal = (force = false) => {
    if (isSubmittingVaccine && !force) return;
    editingRecordId = null;
    vaccineModal.classList.add("hidden");
    vaccineModal.classList.remove("flex");
  };

  closeVaccineModal.onclick = hideVaccineModal;

  const hideHistoryModal = () => {
    hideVaccineModal(true);
    historyModal.classList.add("hidden");
    historyModal.classList.remove("flex");
  };

  closeHistoryModal.onclick = hideHistoryModal;
  doneHistoryBtn.onclick = hideHistoryModal;

  // Cerrar modales al hacer clic sobre el fondo oscuro (backdrop)
  petModal.addEventListener("click", (e) => {
    if (e.target === petModal) hideModal();
  });

  vaccineModal.addEventListener("click", (e) => {
    if (e.target === vaccineModal) hideVaccineModal();
  });

  historyModal.addEventListener("click", (e) => {
    if (e.target === historyModal) hideHistoryModal();
  });

  // Cerrar el modal visible al presionar Escape
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;

    if (!vaccineModal.classList.contains("hidden")) {
      hideVaccineModal();
    } else if (!historyModal.classList.contains("hidden")) {
      hideHistoryModal();
    } else if (!petModal.classList.contains("hidden")) {
      hideModal();
    }
  });

  addFromHistoryBtn.onclick = () => {
    hideHistoryModal();
    openCreateVaccineModal(currentPetId);
  };

  // Abrir modal de registro médico
  function openCreateVaccineModal(petId) {
    currentPetId = petId;
    editingRecordId = null;
    vaccineModalTitle.textContent = "Agregar Registro Médico";
    saveVaccineBtn.textContent = "Guardar Registro Médico";
    createVaccineForm.reset();
    document.getElementById("vacDateApplied").value = todayStr;
    vaccineError.classList.add("hidden");
    vaccineModal.classList.remove("hidden");
    vaccineModal.classList.add("flex");
  }

  const refreshPetsAndHistory = async (petId) => {
    try {
      await loadPets();
      if (petId) {
        openPetHistoryModal(petId);
      }
    } catch (refreshErr) {
      console.error("Error refrescando historial:", refreshErr);
      alert(
        "El cambio se guardó, pero no se pudo actualizar la vista automáticamente. Recarga la página para ver los datos al día.",
      );
    }
  };

  // Abrir modal de historial médico
  function openPetHistoryModal(petId) {
    currentPetId = petId;
    const pet = allPets.find((p) => String(p.id) === String(petId));
    if (!pet) return;

    const records = pet.MedicalRecords || [];
    historyModalTitle.textContent = `Historial de ${pet.name} (${records.length})`;

    if (records.length === 0) {
      historyListContainer.innerHTML = `
        <div class="text-center py-8 bg-[#F2F5F7] rounded-2xl border border-dashed border-slate-300">
          <p class="text-xs font-bold text-slate-600">Sin registros médicos todavía</p>
          <p class="text-[11px] text-slate-400 mt-1">Haz clic en "+ Nuevo Registro" para agregar el primero.</p>
        </div>
      `;
    } else {
      historyListContainer.innerHTML = records
        .map(
          (rec) => `
          <div class="p-3.5 bg-[#F2F5F7] rounded-2xl border border-slate-200/80 flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-teal-100 text-teal-800">${rec.type || "Vacuna"}</span>
                <span class="text-[10px] text-slate-500 font-medium">${formatDateShort(rec.dateApplied)}</span>
              </div>
              <p class="text-xs font-bold text-slate-800 mt-1 truncate">${rec.title}</p>
              ${rec.notes ? `<p class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">${rec.notes}</p>` : ""}
              ${rec.nextDueDate ? `<p class="text-[10px] font-semibold text-teal-700 mt-1">Próxima: ${formatDateShort(rec.nextDueDate)}</p>` : ""}
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button 
  type="button"
  data-record-id="${rec.id}"
  class="edit-record-btn bg-white hover:bg-amber-500 hover:text-white text-slate-700 p-2 rounded-lg border border-slate-200 shadow-sm transition-colors"
  title="Editar registro"
  aria-label="Editar registro ${rec.title}"
>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
             <button 
  type="button"
  data-record-id="${rec.id}"
  data-record-title="${rec.title}"
  class="delete-record-btn bg-white hover:bg-red-600 hover:text-white text-slate-700 p-2 rounded-lg border border-slate-200 shadow-sm transition-colors"
  title="Eliminar registro"
  aria-label="Eliminar registro ${rec.title}"
>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>
          </div>
        `,
        )
        .join("");

      // Eventos editar registro médico
      historyListContainer
        .querySelectorAll(".edit-record-btn")
        .forEach((btn) => {
          btn.onclick = (e) => {
            const recId = e.currentTarget.getAttribute("data-record-id");
            const rec = records.find((r) => String(r.id) === String(recId));
            if (!rec) return;

            hideHistoryModal();
            editingRecordId = rec.id;
            vaccineModalTitle.textContent = "Editar Registro Médico";
            saveVaccineBtn.textContent = "Actualizar Registro";

            document.getElementById("vacType").value = rec.type || "Vacuna";
            document.getElementById("vacTitle").value = rec.title || "";
            document.getElementById("vacDateApplied").value = rec.dateApplied
              ? rec.dateApplied.split("T")[0]
              : "";
            document.getElementById("vacNextDueDate").value = rec.nextDueDate
              ? rec.nextDueDate.split("T")[0]
              : "";
            document.getElementById("vacNotes").value = rec.notes || "";

            vaccineError.classList.add("hidden");
            vaccineModal.classList.remove("hidden");
            vaccineModal.classList.add("flex");
          };
        });

      // Eventos eliminar registro médico
      historyListContainer
        .querySelectorAll(".delete-record-btn")
        .forEach((btn) => {
          btn.onclick = async (e) => {
            const button = e.currentTarget;
            const recId = button.getAttribute("data-record-id");
            const recTitle = button.getAttribute("data-record-title");

            if (!confirm(`¿Eliminar el registro "${recTitle}"?`)) return;

            const rowContainer =
              button.closest(".p-3\\.5") || button.parentElement;
            const rowButtons = rowContainer
              ? rowContainer.querySelectorAll("button")
              : [button];

            rowButtons.forEach((b) => {
              b.disabled = true;
              b.classList.add("opacity-50", "cursor-not-allowed");
            });

            try {
              const res = await fetch(`${API_URL}/api/records/${recId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
              });
              const data = await res.json();
              if (!res.ok)
                throw new Error(data.message || "Error al eliminar registro");

              await refreshPetsAndHistory(currentPetId);
            } catch (err) {
              alert(err.message);
              rowButtons.forEach((b) => {
                b.disabled = false;
                b.classList.remove("opacity-50", "cursor-not-allowed");
              });
            }
          };
        });
    }

    historyModal.classList.remove("hidden");
    historyModal.classList.add("flex");
  }

  logoutBtn.onclick = () => {
    localStorage.removeItem("vetToken");
    localStorage.removeItem("vetUser");
    window.location.href = "/?view=login";
  };

  // Renderizar tarjetas de pacientes (mascotas) en el dashboard
  function renderPetCards(petsList) {
    petsCounter.textContent = `Mostrando ${petsList.length} de ${allPets.length} pacientes`;

    if (petsList.length === 0) {
      const hasSearchTerm = Boolean(searchInput && searchInput.value.trim());

      petsContainer.innerHTML = `
        <div class="col-span-full text-center py-12 bg-[#F2F5F7] rounded-2xl border border-dashed border-slate-300 px-4">
          <div class="w-10 h-10 rounded-2xl bg-white text-teal-700 border border-slate-200 flex items-center justify-center mx-auto">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
          <p class="text-xs font-bold text-slate-700 mt-2">
            ${hasSearchTerm ? `No hay coincidencias para "${searchInput.value.trim()}"` : "No se encontraron pacientes"}
          </p>
          <p class="text-[11px] text-slate-400 mt-0.5">
            ${hasSearchTerm ? "Revisa el nombre, tutor o número de microchip, o limpia el filtro." : "Intenta con otro término o registra una nueva mascota."}
          </p>
          ${
            hasSearchTerm
              ? `
                <button 
                  type="button" 
                  id="emptyStateClearSearchBtn" 
                  class="mt-3 inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold px-4 py-2 rounded-full border border-slate-200 shadow-sm transition-colors"
                >
                  <span>Limpiar búsqueda</span>
                </button>
              `
              : ""
          }
        </div>
      `;

      const emptyClearBtn = document.getElementById("emptyStateClearSearchBtn");
      if (emptyClearBtn) {
        emptyClearBtn.onclick = () => {
          searchInput.value = "";
          applySearchFilter();
          searchInput.focus();
        };
      }

      return;
    }

    petsContainer.innerHTML = petsList
      .map((pet) => {
        const bgImage = resolvePetPhoto(pet);
        const recordsCount = (pet.MedicalRecords || []).length;
        const speciesIcon = getSpeciesIconSvg(pet.species);

        return `
        <div class="group relative overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between min-h-[235px]">
          
          <div 
            class="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" 
            style="background-image: url('${bgImage}');"
          ></div>

          <div class="relative z-10 flex-1 flex flex-col justify-between p-4 bg-white/85 backdrop-blur-[2px] group-hover:bg-white/80 transition-colors">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="bg-white/95 text-teal-700 w-8 h-8 rounded-xl flex items-center justify-center shadow-sm border border-white">
                  ${speciesIcon}
                </span>
                <div class="flex items-center gap-1">
                  <button 
                    type="button"
                    data-public-id="${pet.publicId}" 
                    data-pet-name="${pet.name}"
                    class="download-card-qr inline-flex items-center gap-1 text-[10px] font-bold bg-white/95 hover:bg-slate-900 hover:text-white text-slate-700 px-2.5 py-1 rounded-full shadow-sm border border-slate-200/80 transition-colors"
                    title="Descargar Código QR"
                    aria-label="Descargar código QR de ${pet.name}"
                  >
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    <span>QR</span>
                  </button>
                  <a 
                    href="/?p=${pet.publicId}" 
                    target="_blank" 
                    class="inline-flex items-center gap-1 text-[10px] font-mono bg-teal-600 hover:bg-teal-700 text-white font-bold px-2.5 py-1 rounded-full shadow-sm transition-colors"
                  >
                    <span>Carnet</span>
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                    </svg>
                  </a>
                </div>
              </div>

              <div class="flex items-start justify-between gap-2 mt-3">
                <div>
                  <h3 class="font-extrabold text-slate-900 text-base tracking-tight leading-tight">${pet.name}</h3>
                  <p class="text-xs font-medium text-slate-700">${pet.species} • ${pet.breed || "Sin raza"}</p>
                </div>
                <div class="flex items-center gap-1">
                  <button 
                    type="button"
                    data-pet-id="${pet.id}" 
                    class="edit-pet-btn bg-white/90 hover:bg-amber-500 hover:text-white text-slate-700 p-1.5 rounded-lg shadow-sm border border-slate-200/70 transition-colors"
                    title="Editar datos o foto"
                    aria-label="Editar información de ${pet.name}"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button 
                    type="button"
                    data-pet-id="${pet.id}" 
                    data-pet-name="${pet.name}"
                    class="delete-pet-btn bg-white/90 hover:bg-red-600 hover:text-white text-slate-700 p-1.5 rounded-lg shadow-sm border border-slate-200/70 transition-colors"
                    title="Eliminar paciente"
                    aria-label="Eliminar ${pet.name}"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>

              ${pet.microchip ? `<p class="text-[10px] font-mono text-slate-800 mt-1 bg-white/90 inline-block px-2 py-0.5 rounded-md border border-slate-200/70">Chip: ${pet.microchip}</p>` : ""}

<div class="mt-3 pt-2.5 border-t border-slate-900/15 text-xs">
  <p class="text-slate-800 font-medium">Tutor: <span class="font-bold text-slate-950">${pet.ownerName || "Sin tutor"}</span></p>
  <p class="text-slate-700 text-[11px] font-medium">${pet.ownerPhone ? pet.ownerPhone : "Teléfono no registrado"}</p>
</div>
            </div>
            
            <div class="mt-4 grid grid-cols-2 gap-1.5">
              <button 
                type="button"
                data-pet-id="${pet.id}" 
                class="view-history-btn bg-white/95 hover:bg-white text-slate-800 text-[11px] font-bold py-2 px-2 rounded-xl transition-colors shadow-sm border border-slate-200/80 flex items-center justify-center gap-1"
                aria-label="Ver historial de ${pet.name}"
              >
                <svg class="w-3.5 h-3.5 text-teal-700" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
                <span>Historial (${recordsCount})</span>
              </button>
              <button 
                type="button"
                data-pet-id="${pet.id}" 
                class="add-vaccine-btn bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold py-2 px-2 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1"
                aria-label="Agregar vacuna a ${pet.name}"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>Vacuna</span>
              </button>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    document.querySelectorAll(".view-history-btn").forEach((btn) => {
      btn.onclick = (e) => {
        openPetHistoryModal(e.currentTarget.getAttribute("data-pet-id"));
      };
    });

    document.querySelectorAll(".add-vaccine-btn").forEach((btn) => {
      btn.onclick = (e) => {
        openCreateVaccineModal(e.currentTarget.getAttribute("data-pet-id"));
      };
    });

    document.querySelectorAll(".edit-pet-btn").forEach((btn) => {
      btn.onclick = (e) => {
        const id = e.currentTarget.getAttribute("data-pet-id");
        const pet = allPets.find((p) => String(p.id) === String(id));
        if (!pet) return;

        editingPetId = pet.id;
        petModalTitle.textContent = `Editar a ${pet.name}`;
        savePetBtn.textContent = "Guardar Cambios";

        createPetForm.reset();
        photoPreview.src = resolvePetPhoto(pet);
        document.getElementById("petName").value = pet.name || "";
        document.getElementById("petSpecies").value = pet.species || "Perro";
        document.getElementById("petBreed").value = pet.breed || "";
        document.getElementById("petMicrochip").value = pet.microchip || "";
        document.getElementById("petBirthDate").value = pet.birthDate
          ? pet.birthDate.split("T")[0]
          : "";
        document.getElementById("ownerName").value = pet.ownerName || "";
        document.getElementById("ownerPhone").value = pet.ownerPhone || "";

        createPetForm.classList.remove("hidden");
        qrResult.classList.add("hidden");
        formError.classList.add("hidden");
        petModal.classList.remove("hidden");
        petModal.classList.add("flex");
      };
    });

    document.querySelectorAll(".delete-pet-btn").forEach((btn) => {
      btn.onclick = async (e) => {
        const id = e.currentTarget.getAttribute("data-pet-id");
        const petName = e.currentTarget.getAttribute("data-pet-name");

        if (
          !confirm(
            `¿Seguro que deseas eliminar a "${petName}" y todo su historial médico? Esta acción no se puede deshacer.`,
          )
        ) {
          return;
        }

        try {
          const res = await fetch(`${API_URL}/api/pets/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });

          const data = await res.json();
          if (!res.ok)
            throw new Error(data.message || "Error al eliminar el paciente");

          loadPets();
        } catch (err) {
          alert(err.message);
        }
      };
    });

    document.querySelectorAll(".download-card-qr").forEach((btn) => {
      btn.onclick = async (e) => {
        const button = e.currentTarget;
        const publicId = button.getAttribute("data-public-id");
        const petName = button.getAttribute("data-pet-name");
        const originalHTML = button.innerHTML;

        try {
          button.innerHTML = `<span>...</span>`;
          button.disabled = true;

          const res = await fetch(`${API_URL}/api/pets/public/${publicId}/qr`);
          const data = await res.json();
          if (!res.ok) throw new Error("Error al obtener QR");

          const link = document.createElement("a");
          link.href = data.qrCodeImage;
          link.download = `QR-${petName}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } catch (err) {
          alert("No se pudo descargar el QR de esta mascota.");
        } finally {
          button.innerHTML = originalHTML;
          button.disabled = false;
        }
      };
    });
  }

  // Filtrar pacientes (mascotas) por búsqueda
  const applySearchFilter = () => {
    const rawValue = searchInput.value;
    const term = rawValue.toLowerCase().trim();

    clearSearchBtn.classList.toggle("hidden", rawValue.length === 0);

    const filtered = allPets.filter(
      (pet) =>
        pet.name.toLowerCase().includes(term) ||
        (pet.ownerName || "").toLowerCase().includes(term) ||
        (pet.microchip && pet.microchip.toLowerCase().includes(term)),
    );
    renderPetCards(filtered);
  };

  searchInput.addEventListener("input", applySearchFilter);

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    applySearchFilter();
    searchInput.focus();
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && searchInput.value) {
      e.stopPropagation();
      searchInput.value = "";
      applySearchFilter();
    }
  });

  async function loadPets() {
    try {
      const res = await fetch(`${API_URL}/api/pets/my-pets`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("vetToken");
        localStorage.removeItem("vetUser");
        window.location.href = "/?view=login";
        return;
      }

      if (!res.ok) throw new Error("Error al cargar la lista de pacientes.");

      allPets = await res.json();
      renderPetCards(allPets);
    } catch (err) {
      petsContainer.innerHTML = `<p class="text-xs text-red-500 col-span-full text-center">${err.message}</p>`;
    }
  }

  // Submit Mascota (Crear o Editar según editingPetId)
  createPetForm.onsubmit = async (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const originalBtnText = savePetBtn.textContent;
    savePetBtn.disabled = true;
    savePetBtn.textContent = "Guardando...";
    closeModal.disabled = true;
    isSubmittingPet = true;

    const formData = new FormData();
    formData.append("name", document.getElementById("petName").value.trim());
    formData.append("species", document.getElementById("petSpecies").value);
    formData.append("breed", document.getElementById("petBreed").value.trim());
    formData.append(
      "microchip",
      document.getElementById("petMicrochip").value.trim(),
    );
    formData.append("birthDate", document.getElementById("petBirthDate").value);
    formData.append(
      "ownerName",
      document.getElementById("ownerName").value.trim(),
    );
    formData.append(
      "ownerPhone",
      document.getElementById("ownerPhone").value.trim(),
    );

    if (petPhotoInput.files[0]) {
      formData.append("photo", petPhotoInput.files[0]);
    }

    const isEditing = Boolean(editingPetId);
    const url = isEditing
      ? `${API_URL}/api/pets/${editingPetId}`
      : `${API_URL}/api/pets`;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al guardar la mascota");

      if (isEditing) {
        hideModal();
        loadPets();
      } else {
        createPetForm.classList.add("hidden");
        qrImage.src = data.qrCodeImage;
        downloadQrBtn.href = data.qrCodeImage;
        downloadQrBtn.download = `QR-${data.pet.name}.png`;
        qrPublicId.textContent = `ID Público: ${data.pet.publicId}`;
        qrResult.classList.remove("hidden");
      }
    } catch (err) {
      formError.textContent = err.message;
      formError.classList.remove("hidden");
    } finally {
      savePetBtn.disabled = false;
      savePetBtn.textContent = originalBtnText;
      closeModal.disabled = false;
      isSubmittingPet = false;
    }
  };

  // Submit Vacuna / Procedimiento (Crear o Editar según editingRecordId)
  createVaccineForm.onsubmit = async (e) => {
    e.preventDefault();
    vaccineError.classList.add("hidden");

    const originalBtnText = saveVaccineBtn.textContent;
    saveVaccineBtn.disabled = true;
    saveVaccineBtn.textContent = "Guardando...";
    closeVaccineModal.disabled = true;
    isSubmittingVaccine = true;

    const vaccineData = {
      petId: currentPetId,
      type: document.getElementById("vacType").value || "Vacuna",
      title: document.getElementById("vacTitle").value.trim(),
      dateApplied: document.getElementById("vacDateApplied").value,
      nextDueDate: document.getElementById("vacNextDueDate").value || null,
      notes: document.getElementById("vacNotes").value.trim() || null,
    };

    const isEditingRec = Boolean(editingRecordId);
    const url = isEditingRec
      ? `${API_URL}/api/records/${editingRecordId}`
      : `${API_URL}/api/records`;
    const method = isEditingRec ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(vaccineData),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al guardar el registro médico");

      hideVaccineModal(true);
      createVaccineForm.reset();
      await refreshPetsAndHistory(currentPetId);
    } catch (err) {
      vaccineError.textContent = err.message;
      vaccineError.classList.remove("hidden");
    } finally {
      saveVaccineBtn.disabled = false;
      saveVaccineBtn.textContent = originalBtnText;
      closeVaccineModal.disabled = false;
      isSubmittingVaccine = false;
    }
  };

  loadPets();
}
