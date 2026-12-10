import {
  SPECIAL_DEFS,
  SKILLS_DEF,
  WEAPONS_CATALOG,
  ARMORS_CATALOG,
  ITEMS_CATALOG,
  PERKS_CATALOG,
  RULES_GUIDE_SECTIONS
} from './data.js';

import {
  signInWithGoogle,
  logoutUser,
  listenAuth,
  saveCharacterToCloud,
  deleteCharacterFromCloud,
  loadCharactersFromCloud
} from './firebase.js';

const STORAGE_KEY = 'fallout_coc_characters_v1';
const THEME_STORAGE_KEY = 'fallout_pipboy_color_v1';
const DEFAULT_PIPBOY_COLOR = '#14f158';

class FalloutApp {
  constructor() {
    this.initTheme();
    this.characters = this.loadLocalCharacters();
    this.currentCharId = null;
    this.user = null;
    this.deferredPrompt = null;
    this.wizardState = null;

    this.initPWA();
    this.initConnectivity();
    this.initAuth();
    this.renderLibrary();
  }

  /* ==================== TEMA / COR DO PIP-BOY ==================== */
  initTheme() {
    const savedColor = localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_PIPBOY_COLOR;
    this.applyPipboyColor(savedColor, false);
  }

  async applyPipboyColor(hex, save = true) {
    document.documentElement.style.setProperty('--primary', hex);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', hex);

    if (save) {
      localStorage.setItem(THEME_STORAGE_KEY, hex);
      const char = this.getCurrentChar();
      if (char) {
        char.pipboyColor = hex;
        await this.persistCharacter(char);
      }
    }
  }

  openThemeModal() {
    const char = this.getCurrentChar();
    const current = (char && char.pipboyColor) || localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_PIPBOY_COLOR;
    const presets = [
      { name: 'Verde Vault-Tec (Fallout 3/4)', color: '#14f158' },
      { name: 'Âmbar Mojave (New Vegas)', color: '#ffb000' },
      { name: 'Monocromático P&B (Clássico)', color: '#f2f2f2' },
      { name: 'Azul Nuka-Quantum', color: '#38bdf8' },
      { name: 'Ciano Institute', color: '#2dd4bf' },
      { name: 'Vermelho Alerta', color: '#ff5252' }
    ];

    this.showModal(
      char ? `Calibração do Visor — ${this.escape(char.name)}` : 'Calibração de Fósforo do Pip-Boy',
      `
      <p class="muted small" style="margin-bottom:12px;">
        Escolha um espectro clássico ou personalize a cor do visor${char ? ' (salvo nesta ficha e na nuvem)' : ''}:
      </p>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap:8px; margin-bottom:16px;">
        ${presets.map((p) => `
          <button class="item-row" style="cursor:pointer; border-color:${p.color}; justify-content:flex-start;" onclick="App.selectPresetColor('${p.color}')">
            <span style="display:inline-block; width:16px; height:16px; border-radius:4px; background:${p.color};"></span>
            <strong style="color:${p.color}; font-family:var(--font-mono); font-size:0.84rem;">${p.name}</strong>
          </button>
        `).join('')}
      </div>
      <div class="item-row">
        <label style="display:flex; align-items:center; gap:10px;">
          <strong>Cor Personalizada:</strong>
          <input id="custom-pipboy-color" type="color" value="${current}" oninput="App.applyPipboyColor(this.value, false)" onchange="App.applyPipboyColor(this.value, true)" style="width:48px; height:34px; padding:2px; cursor:pointer;" />
        </label>
        <button class="btn btn-primary btn-sm" onclick="App.confirmCustomColor()">Aplicar</button>
      </div>
      `
    );
  }

  async selectPresetColor(hex) {
    await this.applyPipboyColor(hex, true);
    this.openThemeModal();
  }

  async confirmCustomColor() {
    const picker = document.getElementById('custom-pipboy-color');
    if (picker) {
      await this.applyPipboyColor(picker.value, true);
    }
    this.forceCloseModal();
    this.toast('Espectro do Pip-Boy calibrado!');
  }

  /* ==================== PWA & CONECTIVIDADE ==================== */
  initPWA() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW falhou:', err);
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      const btn = document.getElementById('btn-install-pwa');
      btn.classList.remove('hidden');
      btn.onclick = async () => {
        if (!this.deferredPrompt) return;
        this.deferredPrompt.prompt();
        await this.deferredPrompt.userChoice;
        this.deferredPrompt = null;
        btn.classList.add('hidden');
      };
    });
  }

  initConnectivity() {
    const updateStatus = () => {
      const el = document.getElementById('net-status');
      if (navigator.onLine) {
        el.textContent = this.user ? `● NUVEM ATIVA (${this.user.displayName.split(' ')[0]})` : '● ONLINE (MODO LOCAL)';
        el.className = 'status-online';
      } else {
        el.textContent = '● OFFLINE (SALVAMENTO LOCAL)';
        el.className = 'status-offline';
      }
    };
    window.addEventListener('online', () => {
      updateStatus();
      if (this.user) this.syncAllToCloud();
    });
    window.addEventListener('offline', updateStatus);
    updateStatus();
  }

  /* ==================== FIREBASE AUTH & SYNC ==================== */
  initAuth() {
    listenAuth(async (user) => {
      this.user = user;
      const authArea = document.getElementById('auth-area');
      if (user) {
        authArea.innerHTML = `
          <button class="btn btn-outline btn-sm" onclick="App.syncAllToCloud()" title="Sincronizar Agora">☁️ Sync</button>
          <button class="btn btn-outline btn-sm" onclick="App.logoutGoogle()">Sair (${user.displayName.split(' ')[0]})</button>
        `;
        await this.mergeCloudCharacters();
      } else {
        authArea.innerHTML = `<button class="btn btn-primary" onclick="App.loginGoogle()">☁️ Entrar Google</button>`;
      }
      this.initConnectivity();
      this.renderLibrary();
      if (this.currentCharId) this.renderSheet();
    });
  }

  async loginGoogle() {
    try {
      await signInWithGoogle();
      this.toast('Conectado à rede Vault-Tec!');
    } catch (err) {
      this.toast('Erro ao entrar com Google: ' + err.message);
    }
  }

  async logoutGoogle() {
    await logoutUser();
    this.toast('Desconectado da nuvem.');
  }

  async mergeCloudCharacters() {
    if (!this.user) return;
    try {
      const cloudChars = await loadCharactersFromCloud(this.user.uid);
      const map = new Map();
      this.characters.forEach((c) => map.set(c.id, c));
      cloudChars.forEach((cc) => {
        const local = map.get(cc.id);
        if (!local || (cc.updatedAt || 0) >= (local.updatedAt || 0)) {
          map.set(cc.id, cc);
        }
      });
      this.characters = Array.from(map.values());
      this.saveLocalCharacters();
      for (const c of this.characters) {
        await saveCharacterToCloud(this.user.uid, c);
      }
    } catch (err) {
      console.warn('Falha ao mesclar nuvem (offline?):', err);
    }
  }

  async syncAllToCloud() {
    if (!this.user) return;
    for (const c of this.characters) {
      await saveCharacterToCloud(this.user.uid, c);
    }
    this.toast('Todas as fichas sincronizadas na nuvem!');
  }

  /* ==================== PERSISTÊNCIA LOCAL ==================== */
  loadLocalCharacters() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  saveLocalCharacters() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.characters));
  }

  async persistCharacter(char) {
    char.updatedAt = Date.now();
    const idx = this.characters.findIndex((c) => c.id === char.id);
    if (idx >= 0) this.characters[idx] = char;
    else this.characters.push(char);
    this.saveLocalCharacters();
    if (this.user && navigator.onLine) {
      saveCharacterToCloud(this.user.uid, char).catch(() => {});
    }
  }

  getCurrentChar() {
    return this.characters.find((c) => c.id === this.currentCharId) || null;
  }

  /* ==================== CÁLCULOS DE REGRAS DO SISTEMA ==================== */
  getEffectiveSpecial(char) {
    const base = { ...char.special };
    if (char.rad >= 40 && char.rad <= 59) {
      base.S = Math.max(5, base.S - 10);
      base.E = Math.max(5, base.E - 10);
    }
    if (char.powerArmorEquipped) {
      base.S = Math.min(95, base.S + 10);
    }
    return base;
  }

  calculateDerived(char) {
    const eff = this.getEffectiveSpecial(char);
    let hpMax = Math.floor(eff.E / 5) + 15;

    const lifegiverCount = char.perks.filter((p) => p.id === 'doador_vida').length;
    hpMax += lifegiverCount * 4;

    let radStage = 'Limpo / Traços (0–19%)';
    if (char.rad >= 100) {
      radStage = 'ÓBITO POR RADIAÇÃO (100%)';
      hpMax -= 10;
    } else if (char.rad >= 80) {
      radStage = 'Mutação Terminal (-10 PV Máx, -1 PV/h)';
      hpMax -= 10;
    } else if (char.rad >= 60) {
      radStage = 'Contaminação Crítica (-7 PV Máx, Pen. Físico)';
      hpMax -= 7;
    } else if (char.rad >= 40) {
      radStage = 'Doença de Radiação (-4 PV Máx, -10% S/E)';
      hpMax -= 4;
    } else if (char.rad >= 20) {
      radStage = 'Enjoo Leve (-2 PV Máx)';
      hpMax -= 2;
    }
    hpMax = Math.max(1, hpMax);

    const hasActionBoy = char.perks.some((p) => p.id === 'action_boy');
    const apMax = hasActionBoy ? 6 : 5;

    let meleeBonus = '+0';
    if (eff.S >= 80) meleeBonus = '+2';
    else if (eff.S >= 60) meleeBonus = '+1';

    const hasStrongBack = char.perks.some((p) => p.id === 'costas_largas');
    const maxWeight = eff.S * 2 + (hasStrongBack ? 25 : 0);

    let currentWeight = 0;
    char.weapons.forEach((w) => { currentWeight += Number(w.weight || 0) * (w.qty || 1); });
    char.items.forEach((it) => { currentWeight += Number(it.weight || 0) * (it.qty || 1); });
    if (char.equippedArmor) {
      const armor = char.equippedArmor;
      if (!(armor.isPowerArmor && char.powerArmorEquipped)) {
        currentWeight += Number(armor.weight || 0);
      }
    }

    let weightStatus = 'Normal (2×S)';
    if (currentWeight > maxWeight + 20) weightStatus = 'IMOBILIZADO (+20kg acima)';
    else if (currentWeight > maxWeight) weightStatus = 'SOBRECARREGADO (2 PA/3m)';

    let dr = char.equippedArmor ? Number(char.equippedArmor.dr || 0) : 0;
    if (char.perks.some((p) => p.id === 'casca_grossa')) dr += 2;

    return {
      eff,
      hpMax,
      apMax,
      meleeBonus,
      maxWeight,
      currentWeight: Number(currentWeight.toFixed(1)),
      weightStatus,
      dr,
      radStage
    };
  }

  getSkillBase(skillDef, effSpecial) {
    const attrVal = effSpecial[skillDef.attr] || 50;
    if (skillDef.isHalfAttr) return Math.floor(attrVal / 2);
    return Math.floor(attrVal / 10) * 5;
  }

  getSkillTotal(char, skillDef, effSpecial) {
    const base = this.getSkillBase(skillDef, effSpecial);
    const state = char.skills[skillDef.id] || { points: 0, growth: 0, isTag: false, checked: false };
    const tagBonus = state.isTag ? 15 : 0;
    return Math.min(99, base + tagBonus + (state.points || 0) + (state.growth || 0));
  }

  /* ==================== NAVEGAÇÃO ==================== */
  goHome() {
    this.currentCharId = null;
    const globalColor = localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_PIPBOY_COLOR;
    this.applyPipboyColor(globalColor, false);

    document.getElementById('view-library').classList.remove('hidden');
    document.getElementById('view-wizard').classList.add('hidden');
    document.getElementById('view-sheet').classList.add('hidden');
    this.renderLibrary();
  }

  openSheet(id) {
    this.currentCharId = id;
    const char = this.getCurrentChar();
    if (char && char.pipboyColor) {
      this.applyPipboyColor(char.pipboyColor, false);
    }

    document.getElementById('view-library').classList.add('hidden');
    document.getElementById('view-wizard').classList.add('hidden');
    document.getElementById('view-sheet').classList.remove('hidden');
    this.renderSheet();
  }

  switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-content').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `tab-${tabName}`);
    });
  }

  /* ==================== BIBLIOTECA DE FICHAS ==================== */
  renderLibrary() {
    const grid = document.getElementById('characters-grid');
    if (this.characters.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="grid-column: 1 / -1; text-align:center; padding: 36px;">
          <h3>NENHUM SOBREVIVENTE REGISTRADO</h3>
          <p class="muted" style="margin: 8px 0 16px;">Inicie o Wizard de Criação S.P.E.C.I.A.L. para gerar sua primeira ficha.</p>
          <button class="btn btn-primary" onclick="App.startWizard()">+ Criar Primeiro Personagem</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = this.characters.map((c) => {
      const d = this.calculateDerived(c);
      const badgeDot = c.pipboyColor
        ? `<span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${c.pipboyColor}; margin-right:6px;"></span>`
        : '';
      return `
        <div class="char-card">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h3>${badgeDot}${this.escape(c.name || 'Sem Nome')}</h3>
              <span class="badge">Nv ${c.level}</span>
            </div>
            <p class="muted small">Origem: ${c.origin} • ${c.equippedArmor ? c.equippedArmor.name : 'Sem armadura'}</p>
          </div>
          <div class="char-stats-mini">
            <div><strong>PV</strong><br>${c.hp}/${d.hpMax}</div>
            <div><strong>RAD</strong><br>${c.rad}%</div>
            <div><strong>SORTE</strong><br>${c.luck}/${c.special.L}</div>
            <div><strong>CAPS</strong><br>${c.caps}</div>
          </div>
          <div style="display:flex; justify-content:space-between; gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" onclick="App.openSheet('${c.id}')">Abrir Pip-Boy</button>
            <button class="btn btn-danger btn-sm" onclick="App.deleteCharacter('${c.id}')">Excluir</button>
          </div>
        </div>
      `;
    }).join('');
  }

  async deleteCharacter(id) {
    if (!confirm('Apagar permanentemente esta ficha de sobrevivente?')) return;
    this.characters = this.characters.filter((c) => c.id !== id);
    this.saveLocalCharacters();
    if (this.user && navigator.onLine) {
      deleteCharacterFromCloud(this.user.uid, id).catch(() => {});
    }
    this.renderLibrary();
    this.toast('Registro apagado.');
  }

  /* ==================== WIZARD DE CRIAÇÃO ==================== */
  startWizard() {
    const initialSkills = {};
    SKILLS_DEF.forEach((s) => {
      initialSkills[s.id] = { points: 0, growth: 0, isTag: false, checked: false };
    });

    this.wizardState = {
      step: 1,
      name: '',
      origin: 'Vault',
      special: { S: 50, P: 50, E: 50, C: 50, I: 50, A: 50, L: 50 },
      skills: initialSkills,
      kit: 'explorador'
    };

    document.getElementById('view-library').classList.add('hidden');
    document.getElementById('view-sheet').classList.add('hidden');
    document.getElementById('view-wizard').classList.remove('hidden');
    this.renderWizard();
  }

  rollSingleSpecial(key) {
    const d6 = () => Math.floor(Math.random() * 6) + 1;
    let val = 50;
    if (key === 'I' || key === 'A') {
      val = (d6() + d6() + 6) * 5;
    } else {
      val = (d6() + d6() + d6()) * 5;
    }
    val = Math.max(15, Math.min(95, val));
    this.wizardState.special[key] = val;
    this.renderWizard();
  }

  rollAllSpecial() {
    SPECIAL_DEFS.forEach((s) => this.rollSingleSpecial(s.key));
    this.toast('Atributos S.P.E.C.I.A.L. rolados conforme manual!');
  }

  setWizardSpecial(key, val) {
    const num = Math.max(15, Math.min(95, Number(val) || 15));
    this.wizardState.special[key] = num;
    this.renderWizard();
  }

  toggleWizardTag(skillId) {
    const st = this.wizardState.skills[skillId];
    const currentTags = Object.values(this.wizardState.skills).filter((x) => x.isTag).length;
    if (!st.isTag && currentTags >= 3) {
      this.toast('Você já escolheu as 3 Tag Skills!');
      return;
    }
    st.isTag = !st.isTag;
    const def = SKILLS_DEF.find((s) => s.id === skillId);
    const base = this.getSkillBase(def, this.wizardState.special);
    const maxPts = Math.max(0, 75 - base - (st.isTag ? 15 : 0));
    if (st.points > maxPts) st.points = maxPts;
    this.renderWizard();
  }

  adjustWizardSkillPoints(skillId, delta) {
    const st = this.wizardState.skills[skillId];
    const def = SKILLS_DEF.find((s) => s.id === skillId);
    const base = this.getSkillBase(def, this.wizardState.special);
    const tagBonus = st.isTag ? 15 : 0;

    const totalPool = this.wizardState.special.I;
    const spent = Object.values(this.wizardState.skills).reduce((acc, s) => acc + s.points, 0);

    if (delta > 0) {
      if (spent + delta > totalPool) {
        this.toast('Sem pontos livres de Inteligência suficientes!');
        return;
      }
      if (base + tagBonus + st.points + delta > 75) {
        this.toast('Teto inicial de 75% na criação!');
        return;
      }
    }
    st.points = Math.max(0, st.points + delta);
    this.renderWizard();
  }

  renderWizard() {
    const w = this.wizardState;
    document.getElementById('wizard-step-label').textContent = `Passo ${w.step} de 4`;
    document.querySelectorAll('.step-pill').forEach((p) => {
      p.classList.toggle('active', Number(p.dataset.step) === w.step);
    });
    document.getElementById('wiz-prev').disabled = w.step === 1;
    document.getElementById('wiz-next').textContent = w.step === 4 ? '✔ Concluir Sobrevivente' : 'Próximo →';

    const body = document.getElementById('wizard-body');

    if (w.step === 1) {
      body.innerHTML = `
        <h3>1. IDENTIFICAÇÃO & ORIGEM NO ERMO</h3>
        <p class="muted small" style="margin-bottom:14px;">Sobreviventes nascidos em Vaults começam limpos (0% Radiação). Nascidos na superfície já carregam exposição inicial (5% Radiação).</p>
        <div style="display:grid; gap:12px; max-width:480px;">
          <label><strong>Nome do Sobrevivente:</strong><br>
            <input type="text" style="width:100%; margin-top:4px;" value="${this.escape(w.name)}" placeholder="Ex: Nate, Lucy, Arthur..." oninput="App.wizardState.name = this.value" />
          </label>
          <label><strong>Origem:</strong><br>
            <select style="width:100%; margin-top:4px;" onchange="App.wizardState.origin = this.value">
              <option value="Vault" ${w.origin === 'Vault' ? 'selected' : ''}>Nascido em Vault (0% Radiação Inicial)</option>
              <option value="Ermo" ${w.origin === 'Ermo' ? 'selected' : ''}>Nascido no Ermo (5% Radiação Inicial)</option>
            </select>
          </label>
        </div>
      `;
    } else if (w.step === 2) {
      const hpPreview = Math.floor(w.special.E / 5) + 15;
      const loadPreview = w.special.S * 2;
      body.innerHTML = `
        <div class="panel-header">
          <div>
            <h3>2. ATRIBUTOS S.P.E.C.I.A.L. (15% a 95%)</h3>
            <p class="muted small">S, P, E, C, L = 3d6 × 5 | I, A = (2d6 + 6) × 5</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.rollAllSpecial()">🎲 Rolar Todos (Regras)</button>
        </div>
        <div class="special-grid" style="margin-bottom:14px;">
          ${SPECIAL_DEFS.map((s) => `
            <div class="special-box">
              <div class="special-letter">${s.key}</div>
              <div class="special-name">${s.name}</div>
              <input type="number" min="15" max="95" step="5" class="input-num-xs" value="${w.special[s.key]}" onchange="App.setWizardSpecial('${s.key}', this.value)" />
              <div style="margin-top:6px;">
                <button class="btn-mini" onclick="App.rollSingleSpecial('${s.key}')" title="${s.roll}">🎲</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="banner">
          <strong>Status Derivados Previstos:</strong>
          PV Máx: <strong>${hpPreview}</strong> •
          Carga: <strong>${loadPreview} kg</strong> •
          Pontos Livres de Perícia: <strong>${w.special.I}</strong> •
          Iniciativa: <strong>${w.special.A}</strong>
        </div>
      `;
    } else if (w.step === 3) {
      const tagsChosen = Object.values(w.skills).filter((x) => x.isTag).length;
      const spent = Object.values(w.skills).reduce((acc, s) => acc + s.points, 0);
      const remaining = w.special.I - spent;

      body.innerHTML = `
        <div class="panel-header">
          <div>
            <h3>3. TAG SKILLS & PONTOS LIVRES</h3>
            <p class="muted small">Escolha <strong>3 Tag Skills (+15%)</strong> e distribua <strong>${w.special.I} pontos</strong> (teto 75%).</p>
          </div>
          <div>
            <span class="badge">Tags: ${tagsChosen}/3</span>
            <span class="badge">Pontos Restantes: ${remaining}</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Perícia (Base)</th>
                <th>Base</th>
                <th>Pts Livres</th>
                <th>Total (Máx 75%)</th>
              </tr>
            </thead>
            <tbody>
              ${SKILLS_DEF.map((s) => {
                const st = w.skills[s.id];
                const base = this.getSkillBase(s, w.special);
                const total = base + (st.isTag ? 15 : 0) + st.points;
                return `
                  <tr class="${st.isTag ? 'skill-tag-row' : ''}">
                    <td><input type="checkbox" ${st.isTag ? 'checked' : ''} onchange="App.toggleWizardTag('${s.id}')" /></td>
                    <td><strong>${s.name}</strong> <span class="muted">(${s.attr})</span></td>
                    <td>${base}%</td>
                    <td>
                      <button class="btn-mini" onclick="App.adjustWizardSkillPoints('${s.id}', -5)">-5</button>
                      <span style="display:inline-block; width:32px; text-align:center;">${st.points}</span>
                      <button class="btn-mini" onclick="App.adjustWizardSkillPoints('${s.id}', 5)">+5</button>
                    </td>
                    <td><strong>${total}%</strong></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (w.step === 4) {
      body.innerHTML = `
        <h3>4. KIT INICIAL DE SOBREVIVÊNCIA</h3>
        <p class="muted small" style="margin-bottom:12px;">Escolha um pacote inicial calibrado conforme o Capítulo 05 para começar sua jornada no Ermo:</p>
        <div style="display:grid; gap:10px;">
          <label class="item-row" style="cursor:pointer;">
            <div>
              <input type="radio" name="kit" value="vault" ${w.kit === 'vault' ? 'checked' : ''} onchange="App.wizardState.kit = 'vault'" />
              <strong>Morador de Vault (Padrão)</strong>
              <p class="muted small">Macacão Vault (RD 0, +5% res. Rad), Pistola 10mm, Bastão/Faca, 2 Stimpaks, 20 munições 10mm, 60 Caps.</p>
            </div>
          </label>
          <label class="item-row" style="cursor:pointer;">
            <div>
              <input type="radio" name="kit" value="explorador" ${w.kit === 'explorador' ? 'checked' : ''} onchange="App.wizardState.kit = 'explorador'" />
              <strong>Explorador do Ermo</strong>
              <p class="muted small">Armadura de Couro (RD 2), Rifle de Caça (.308) ou Pistola Pipe, 1 Stimpak, 1 RadAway, Água Purificada, 45 Caps.</p>
            </div>
          </label>
          <label class="item-row" style="cursor:pointer;">
            <div>
              <input type="radio" name="kit" value="sucateiro" ${w.kit === 'sucateiro' ? 'checked' : ''} onchange="App.wizardState.kit = 'sucateiro'" />
              <strong>Sucateiro / Técnico</strong>
              <p class="muted small">Armadura de Couro (RD 2), Pistola Laser ou Pipe, Caixa de Grampos, Sucata para Reparo, 1 Stimpak, 50 Caps.</p>
            </div>
          </label>
        </div>
      `;
    }
  }

  wizardPrev() {
    if (this.wizardState.step > 1) {
      this.wizardState.step--;
      this.renderWizard();
    }
  }

  async wizardNext() {
    const w = this.wizardState;
    if (w.step < 4) {
      w.step++;
      this.renderWizard();
      return;
    }

    const hpMax = Math.floor(w.special.E / 5) + 15;
    let weapons = [];
    let items = [];
    let equippedArmor = null;
    let caps = 50;

    if (w.kit === 'vault') {
      equippedArmor = { ...ARMORS_CATALOG.find((a) => a.id === 'macacao_vault') };
      weapons = [
        { ...WEAPONS_CATALOG.find((x) => x.id === 'pistola_10mm'), currentAmmo: 12, qty: 1 },
        { ...WEAPONS_CATALOG.find((x) => x.id === 'faca_combate'), currentAmmo: 0, qty: 1 }
      ];
      items = [
        { ...ITEMS_CATALOG.find((x) => x.id === 'stimpak'), qty: 2 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'municao_10'), name: 'Munição 10mm (10 un.)', qty: 2 }
      ];
      caps = 60;
    } else if (w.kit === 'explorador') {
      equippedArmor = { ...ARMORS_CATALOG.find((a) => a.id === 'armadura_couro') };
      weapons = [
        { ...WEAPONS_CATALOG.find((x) => x.id === 'rifle_caca'), currentAmmo: 5, qty: 1 },
        { ...WEAPONS_CATALOG.find((x) => x.id === 'pistola_pipe'), currentAmmo: 6, qty: 1 }
      ];
      items = [
        { ...ITEMS_CATALOG.find((x) => x.id === 'stimpak'), qty: 1 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'radaway'), qty: 1 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'agua_purificada'), qty: 1 }
      ];
      caps = 45;
    } else {
      equippedArmor = { ...ARMORS_CATALOG.find((a) => a.id === 'armadura_couro') };
      weapons = [
        { ...WEAPONS_CATALOG.find((x) => x.id === 'pistola_laser'), currentAmmo: 16, qty: 1 }
      ];
      items = [
        { ...ITEMS_CATALOG.find((x) => x.id === 'grampos'), qty: 1 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'sucata'), qty: 2 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'stimpak'), qty: 1 }
      ];
      caps = 50;
    }

    const newChar = {
      id: 'char_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      name: w.name.trim() || 'Sobrevivente #76',
      origin: w.origin,
      level: 1,
      xp: 0,
      pipboyColor: localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_PIPBOY_COLOR,
      special: { ...w.special },
      hp: hpMax,
      ap: 5,
      luck: w.special.L,
      rad: w.origin === 'Ermo' ? 5 : 0,
      powerArmorEquipped: false,
      skills: w.skills,
      weapons,
      equippedArmor,
      items,
      caps,
      addictions: [],
      perks: [],
      notes: '',
      updatedAt: Date.now()
    };

    await this.persistCharacter(newChar);
    this.toast('Sobrevivente registrado no Pip-Boy!');
    this.openSheet(newChar.id);
  }

  /* ==================== RENDERIZAÇÃO DA FICHA ==================== */
  renderSheet() {
    const char = this.getCurrentChar();
    if (!char) return this.goHome();

    const d = this.calculateDerived(char);
    if (char.hp > d.hpMax) char.hp = d.hpMax;
    if (char.ap > d.apMax) char.ap = d.apMax;

    document.getElementById('sheet-name').value = char.name;
    document.getElementById('sheet-origin').value = char.origin;
    document.getElementById('sheet-level').value = char.level;
    document.getElementById('sheet-xp').value = char.xp;
    document.getElementById('sheet-next-xp').textContent = `/ ${char.level * 500} XP`;

    document.getElementById('val-hp').textContent = char.hp;
    document.getElementById('val-hp-max').textContent = d.hpMax;
    document.getElementById('hp-warning').textContent =
      char.hp <= Math.floor(d.hpMax * 0.25) ? '⚠️ Abaixo de 25% PV!' : '⌊E/5⌋ + 15';

    document.getElementById('val-ap').textContent = char.ap;
    document.getElementById('val-ap-max').textContent = d.apMax;
    document.getElementById('val-init').textContent = `Iniciativa: Agi ${d.eff.A} (Per ${d.eff.P})`;

    document.getElementById('val-luck').textContent = char.luck;
    document.getElementById('val-luck-max').textContent = char.special.L;

    document.getElementById('val-rad').textContent = `${char.rad}%`;
    document.getElementById('val-rad-stage').textContent = d.radStage;
    const cardRad = document.getElementById('card-rad');
    cardRad.classList.toggle('warn', char.rad >= 20 && char.rad < 60);
    cardRad.classList.toggle('danger', char.rad >= 60);

    document.getElementById('val-dr').textContent = d.dr;
    document.getElementById('val-melee-bonus').textContent = d.meleeBonus;
    document.getElementById('val-armor-name').textContent = char.equippedArmor ? char.equippedArmor.name : 'Sem armadura';

    document.getElementById('val-weight').textContent = d.currentWeight;
    document.getElementById('val-weight-max').textContent = d.maxWeight;
    document.getElementById('val-weight-status').textContent = d.weightStatus;
    const cardWeight = document.getElementById('card-weight');
    cardWeight.classList.toggle('warn', d.currentWeight > d.maxWeight && d.currentWeight <= d.maxWeight + 20);
    cardWeight.classList.toggle('danger', d.currentWeight > d.maxWeight + 20);

    document.getElementById('toggle-power-armor').checked = !!char.powerArmorEquipped;

    document.getElementById('special-grid').innerHTML = SPECIAL_DEFS.map((s) => {
      const val = d.eff[s.key];
      const raw = char.special[s.key];
      const half = Math.floor(val / 2);
      const fifth = Math.floor(val / 5);
      return `
        <div class="special-box">
          <div class="special-letter">${s.key}</div>
          <div class="special-name">${s.name}</div>
          <input type="number" min="15" max="99" step="5" class="input-num-xs" value="${raw}" onchange="App.updateSpecial('${s.key}', this.value)" />
          ${val !== raw ? `<div class="badge" style="margin-top:4px;">Efetivo: ${val}%</div>` : ''}
          <div class="special-fractions">1/2: ${half}% | 1/5: ${fifth}%</div>
          <button class="btn btn-outline btn-sm" style="margin-top:6px; width:100%;" onclick="App.openDiceRoller('${s.name} (${s.key})', ${val})">🎲 ${val}%</button>
        </div>
      `;
    }).join('');

    document.getElementById('skills-tbody').innerHTML = SKILLS_DEF.map((s) => {
      const st = char.skills[s.id] || { points: 0, growth: 0, isTag: false, checked: false };
      const base = this.getSkillBase(s, d.eff);
      const total = this.getSkillTotal(char, s, d.eff);
      const half = Math.floor(total / 2);
      const fifth = Math.floor(total / 5);
      return `
        <tr class="${st.isTag ? 'skill-tag-row' : ''}">
          <td><input type="checkbox" ${st.checked ? 'checked' : ''} onchange="App.toggleSkillCheck('${s.id}', this.checked)" /></td>
          <td><input type="checkbox" ${st.isTag ? 'checked' : ''} onchange="App.toggleSkillTag('${s.id}', this.checked)" title="Tag Skill (+15% e +2% evolução)" /></td>
          <td><strong>${s.name}</strong> <span class="muted">(${s.attr})</span></td>
          <td>${base}%</td>
          <td>
            <button class="btn-mini" onclick="App.adjustSkillGrowth('${s.id}', -1)">-</button>
            <strong style="display:inline-block; width:38px; text-align:center;">${total}%</strong>
            <button class="btn-mini" onclick="App.adjustSkillGrowth('${s.id}', 1)">+</button>
          </td>
          <td>${half}%</td>
          <td>${fifth}%</td>
          <td><button class="btn btn-outline btn-sm" onclick="App.openDiceRoller('${s.name}', ${total})">🎲</button></td>
        </tr>
      `;
    }).join('');

    const weaponsContainer = document.getElementById('combat-weapons-list');
    if (char.weapons.length === 0) {
      weaponsContainer.innerHTML = `<p class="muted">Nenhuma arma equipada ou carregada. Adicione pelo catálogo.</p>`;
    } else {
      weaponsContainer.innerHTML = char.weapons.map((w, idx) => {
        const skillDef = SKILLS_DEF.find((sk) => sk.id === w.skill) || SKILLS_DEF[0];
        const skillVal = this.getSkillTotal(char, skillDef, d.eff);
        const hasGunNut = char.perks.some((p) => p.id === 'armeiro');
        const malf = w.malfunction <= 100 ? Math.min(100, w.malfunction + (hasGunNut ? 2 : 0)) : null;
        return `
          <div class="item-row">
            <div>
              <strong>${this.escape(w.name)}</strong>
              <span class="badge">${w.ap} PA</span>
              <span class="badge">Dano: ${w.damage}</span>
              ${malf ? `<span class="badge" style="border-color:var(--amber); color:var(--amber);">Falha: ${malf === 100 ? '100' : malf + '–100'}</span>` : ''}
              <p class="muted small" style="margin-top:4px;">${w.special || ''} (${w.weight} kg)</p>
            </div>
            <div class="btn-group">
              ${w.mag > 0 ? `
                <span class="badge">Pente: ${w.currentAmmo ?? w.mag}/${w.mag}</span>
                <button class="btn-mini" onclick="App.spendAmmo(${idx}, -1)" title="Disparar 1">-1</button>
                <button class="btn-mini" onclick="App.reloadWeapon(${idx})" title="Recarregar">↻</button>
              ` : ''}
              <button class="btn btn-primary btn-sm" onclick="App.openDiceRoller('Ataque: ${this.escape(w.name)}', ${skillVal}, ${malf || 101}, '${this.escape(w.damage)}')">🎲 Atacar (${skillVal}%)</button>
              <button class="btn btn-danger btn-sm" onclick="App.removeWeapon(${idx})">✕</button>
            </div>
          </div>
        `;
      }).join('');
    }

    document.getElementById('sheet-caps').value = char.caps;
    const invList = document.getElementById('inventory-list');
    let invHTML = '';
    if (char.equippedArmor) {
      invHTML += `
        <div class="item-row" style="border-color: var(--primary);">
          <div>
            <strong>🛡️ [ARMADURA] ${this.escape(char.equippedArmor.name)}</strong>
            <span class="badge">RD ${char.equippedArmor.dr}</span>
            <p class="muted small">${char.equippedArmor.special}</p>
          </div>
          <button class="btn btn-danger btn-sm" onclick="App.removeArmor()">Remover</button>
        </div>
      `;
    }
    invHTML += char.items.map((it, idx) => `
      <div class="item-row">
        <div>
          <strong>${this.escape(it.name)}</strong> <span class="badge">x${it.qty || 1}</span>
          <span class="muted small">(${(it.weight * (it.qty || 1)).toFixed(1)} kg • ${it.ap || '—'})</span>
          <p class="muted small">${it.effect || ''}</p>
        </div>
        <div class="btn-group">
          <button class="btn-mini" onclick="App.changeItemQty(${idx}, -1)">-</button>
          <button class="btn-mini" onclick="App.changeItemQty(${idx}, 1)">+</button>
          <button class="btn btn-danger btn-sm" onclick="App.removeItem(${idx})">✕</button>
        </div>
      </div>
    `).join('');
    invList.innerHTML = invHTML || `<p class="muted">Mochila vazia.</p>`;

    const addList = document.getElementById('addictions-list');
    if (!char.addictions || char.addictions.length === 0) {
      addList.innerHTML = `<p class="muted small">Nenhum vício químico ativo.</p>`;
    } else {
      addList.innerHTML = char.addictions.map((add, idx) => `
        <div class="item-row">
          <div>
            <strong>⚠️ Vício: ${this.escape(add)}</strong>
            <p class="muted small">1 Dado de Penalidade após 24h sem uso. Cure com Addictol.</p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.removeAddiction(${idx})">Curar</button>
        </div>
      `).join('');
    }

    const allowedPerks = Math.floor(char.level / 2);
    document.getElementById('perks-count').textContent = char.perks.length;
    document.getElementById('perks-allowed').textContent = allowedPerks;
    const perksList = document.getElementById('perks-list');
    if (char.perks.length === 0) {
      perksList.innerHTML = `<p class="muted">Nenhum Perk adquirido ainda. Você ganha 1 Perk nos níveis pares (2, 4, 6... 20).</p>`;
    } else {
      perksList.innerHTML = char.perks.map((pk, idx) => `
        <div class="item-row">
          <div>
            <strong>⭐ ${this.escape(pk.name)}</strong> <span class="badge">${pk.req}</span>
            <p class="muted small">${pk.effect}</p>
          </div>
          <button class="btn btn-danger btn-sm" onclick="App.removePerk(${idx})">✕</button>
        </div>
      `).join('');
    }

    document.getElementById('sheet-notes').value = char.notes || '';
  }

  /* ==================== ATUALIZAÇÕES DA FICHA ==================== */
  async updateField(field, value) {
    const char = this.getCurrentChar();
    if (!char) return;
    char[field] = value;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async changeLevel(newLevel) {
    const char = this.getCurrentChar();
    if (!char) return;
    const lvl = Math.max(1, Math.min(20, Number(newLevel) || 1));
    const diff = lvl - char.level;
    char.level = lvl;
    if (diff > 0) {
      const hasRadRes = char.perks.some((p) => p.id === 'resistencia_rad');
      const radGain = hasRadRes ? Math.ceil(diff * 2.5) : diff * 5;
      char.rad = Math.min(100, char.rad + radGain);
      this.toast(`Subiu para Nível ${lvl}! (+${radGain}% Radiação passiva do Ermo)`);
    }
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async adjustVital(field, delta) {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    if (field === 'hp') char.hp = Math.max(0, Math.min(d.hpMax, char.hp + delta));
    if (field === 'ap') char.ap = Math.max(0, Math.min(d.apMax, char.ap + delta));
    if (field === 'luck') char.luck = Math.max(0, Math.min(char.special.L, char.luck + delta));
    if (field === 'rad') char.rad = Math.max(0, Math.min(100, char.rad + delta));
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async resetAP() {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    char.ap = d.apMax;
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`Turno iniciado: ${d.apMax} PA restaurados.`);
  }

  async recoverSessionLuck() {
    const char = this.getCurrentChar();
    if (!char) return;
    const hasScrounger = char.perks.some((p) => p.id === 'catador_fortunas');
    const roll = Math.floor(Math.random() * 10) + 1 + (hasScrounger ? Math.floor(Math.random() * 6) + 1 : 0);
    char.luck = Math.min(char.special.L, char.luck + roll);
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`Recuperou +${roll} pontos de Sorte entre sessões!`);
  }

  async togglePowerArmor(checked) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.powerArmorEquipped = checked;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async updateSpecial(key, value) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.special[key] = Math.max(15, Math.min(99, Number(value) || 15));
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async toggleSkillCheck(skillId, checked) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.skills[skillId].checked = checked;
    await this.persistCharacter(char);
  }

  async toggleSkillTag(skillId, isTag) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.skills[skillId].isTag = isTag;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async adjustSkillGrowth(skillId, delta) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.skills[skillId].growth = (char.skills[skillId].growth || 0) + delta;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  /* ==================== TESTE DE DESENVOLVIMENTO (FIM DE SESSÃO) ==================== */
  async sessionEndRoll() {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    const checkedSkills = SKILLS_DEF.filter((s) => char.skills[s.id]?.checked);

    if (checkedSkills.length === 0) {
      this.toast('Nenhuma perícia marcada com ☑ nesta sessão.');
      return;
    }

    const educatedRank = Math.min(3, char.perks.filter((p) => p.id === 'instruido').length);
    const logs = [];

    for (const s of checkedSkills) {
      const st = char.skills[s.id];
      const currentTotal = this.getSkillTotal(char, s, d.eff);
      const roll = Math.floor(Math.random() * 100) + 1;

      if (roll > currentTotal || roll >= 96) {
        const d10 = Math.floor(Math.random() * 10) + 1;
        const extra = Math.min(5, (st.isTag ? 2 : 0) + educatedRank);
        const gain = d10 + extra;
        st.growth = (st.growth || 0) + gain;
        logs.push(`✅ <strong>${s.name}</strong> (Atual ${currentTotal}%, rolou ${roll}): <strong>+${gain}%</strong>!`);
      } else {
        logs.push(`❌ <strong>${s.name}</strong> (Atual ${currentTotal}%, rolou ${roll}): Sem evolução.`);
      }
      st.checked = false;
    }

    await this.persistCharacter(char);
    this.renderSheet();

    this.showModal('Evolução Orgânica — Fim de Sessão', `
      <p class="muted small" style="margin-bottom:10px;">Rolagem 1d100 deve superar o valor atual (ou 96–100). Bônus fixo aplicado: Tag (+2%) + Educated (+${educatedRank}%), teto +5%.</p>
      <div style="display:grid; gap:8px;">${logs.map((l) => `<div class="item-row">${l}</div>`).join('')}</div>
    `);
  }

  /* ==================== ARMAS, INVENTÁRIO, VÍCIOS & PERKS ==================== */
  async spendAmmo(idx, delta) {
    const char = this.getCurrentChar();
    const w = char.weapons[idx];
    if (!w) return;
    w.currentAmmo = Math.max(0, (w.currentAmmo ?? w.mag) + delta);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async reloadWeapon(idx) {
    const char = this.getCurrentChar();
    const w = char.weapons[idx];
    if (!w) return;
    w.currentAmmo = w.mag;
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`${w.name} recarregada!`);
  }

  async removeWeapon(idx) {
    const char = this.getCurrentChar();
    char.weapons.splice(idx, 1);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async removeArmor() {
    const char = this.getCurrentChar();
    char.equippedArmor = null;
    char.powerArmorEquipped = false;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async changeItemQty(idx, delta) {
    const char = this.getCurrentChar();
    const it = char.items[idx];
    if (!it) return;
    it.qty = (it.qty || 1) + delta;
    if (it.qty <= 0) char.items.splice(idx, 1);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async removeItem(idx) {
    const char = this.getCurrentChar();
    char.items.splice(idx, 1);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async addAddictionPrompt() {
    const chem = prompt('Qual Chem causou o vício? (Ex: Jet, Psycho, Buffout, Mentats, Med-X)');
    if (!chem) return;
    const char = this.getCurrentChar();
    char.addictions.push(chem.trim());
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async removeAddiction(idx) {
    const char = this.getCurrentChar();
    char.addictions.splice(idx, 1);
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast('Vício químico curado!');
  }

  async removePerk(idx) {
    const char = this.getCurrentChar();
    char.perks.splice(idx, 1);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  /* ==================== MODAIS (ROLADOR d%, CATÁLOGO, GUIA) ==================== */
  openDiceRoller(label = 'Teste de Perícia / Atributo', target = 50, malfunction = 101, damageFormula = '') {
    this.showModal(`Rolador d% — ${label}`, `
      <div style="display:grid; gap:12px;">
        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
          <label>Alvo (%): <input id="roll-target" type="number" min="1" max="100" value="${target}" class="input-num-sm" /></label>
          <label>Dados Bônus/Penalidade:
            <select id="roll-mod">
              <option value="0">Normal (0)</option>
              <option value="1">+1 Dado de Bônus</option>
              <option value="2">+2 Dados de Bônus</option>
              <option value="-1">-1 Dado de Penalidade</option>
              <option value="-2">-2 Dados de Penalidade</option>
            </select>
          </label>
          <button class="btn btn-primary" onclick="App.executeD100Roll(${malfunction}, '${damageFormula}')">🎲 Rolar 1d100</button>
        </div>
        <div id="roll-output"></div>
      </div>
    `);
    this.executeD100Roll(malfunction, damageFormula);
  }

  executeD100Roll(malfunction = 101, damageFormula = '') {
    const target = Number(document.getElementById('roll-target').value) || 50;
    const mod = Number(document.getElementById('roll-mod').value) || 0;

    const units = Math.floor(Math.random() * 10);
    const tensCount = Math.abs(mod) + 1;
    const tensRolls = [];
    for (let i = 0; i < tensCount; i++) {
      tensRolls.push(Math.floor(Math.random() * 10) * 10);
    }

    const computeD100 = (t, u) => (t === 0 && u === 0 ? 100 : t + u);
    const candidates = tensRolls.map((t) => computeD100(t, units));

    let finalRoll = candidates[0];
    if (mod > 0) finalRoll = Math.min(...candidates);
    if (mod < 0) finalRoll = Math.max(...candidates);

    const critFailThreshold = target >= 50 ? 100 : 96;
    let outcome = '';
    let color = 'var(--primary)';
    let canSpendLuck = false;

    if (finalRoll >= malfunction) {
      outcome = '⚠️ MAU FUNCIONAMENTO / TRAVAMENTO DA ARMA! (Sem gasto de Sorte)';
      color = 'var(--danger)';
    } else if (finalRoll === 1) {
      outcome = '🌟 SUCESSO CRÍTICO (01 NATURAL)! Dano máximo + efeito especial!';
    } else if (finalRoll >= critFailThreshold) {
      outcome = '💀 FALHA CRÍTICA! Desastre narrativo/mecânico (Sem Sorte).';
      color = 'var(--danger)';
    } else if (finalRoll <= Math.floor(target / 5)) {
      outcome = '🔥 SUCESSO EXTREMO (≤ 1/5)! Dano máximo / atravessa blindagem!';
    } else if (finalRoll <= Math.floor(target / 2)) {
      outcome = '✨ SUCESSO ÓTIMO (≤ 1/2)! Acerta membros / tarefa complexa!';
    } else if (finalRoll <= target) {
      outcome = '✔️ SUCESSO REGULAR!';
    } else {
      outcome = `❌ FALHA (Faltaram ${finalRoll - target} pontos).`;
      color = 'var(--amber)';
      canSpendLuck = true;
    }

    const char = this.getCurrentChar();
    const luckBtn = canSpendLuck && char && char.luck >= (finalRoll - target)
      ? `<button class="btn btn-outline btn-sm" style="margin-top:8px;" onclick="App.spendLuckForRoll(${finalRoll - target})">🍀 Gastar ${finalRoll - target} Sorte para Sucesso Regular</button>`
      : '';

    document.getElementById('roll-output').innerHTML = `
      <div class="roll-result-box" style="border-color:${color};">
        <div style="font-size:1.8rem; font-weight:900; color:${color};">Resultado: ${String(finalRoll).padStart(2, '0')} <span class="small muted">(Alvo ${target}%)</span></div>
        ${tensRolls.length > 1 ? `<div class="muted small">Dezenas roladas: [${candidates.join(', ')}] + unidade ${units}</div>` : ''}
        <div style="margin-top:6px; font-weight:bold; color:${color};">${outcome}</div>
        ${damageFormula ? `<div class="muted small" style="margin-top:4px;">Dano da Arma: <strong>${damageFormula}</strong></div>` : ''}
        ${luckBtn}
      </div>
    `;
  }

  async spendLuckForRoll(cost) {
    const char = this.getCurrentChar();
    if (!char || char.luck < cost) return;
    char.luck -= cost;
    await this.persistCharacter(char);
    this.renderSheet();
    this.forceCloseModal();
    this.toast(`Gastou ${cost} de Sorte e converteu em Sucesso Regular!`);
  }

  openCatalogModal(type) {
    if (type === 'weapons') {
      this.showModal('Catálogo de Armas (Cap. 05)', WEAPONS_CATALOG.map((w) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${w.name}</strong> <span class="badge">${w.ap} PA | ${w.damage}</span>
            <p class="muted small">${w.special} • ${w.weight} kg • ${w.caps} Caps</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.addCatalogWeapon('${w.id}')">+ Equipar</button>
        </div>
      `).join(''));
    } else if (type === 'armors') {
      this.showModal('Catálogo de Armaduras (Cap. 05)', ARMORS_CATALOG.map((a) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${a.name}</strong> <span class="badge">RD ${a.dr}</span>
            <p class="muted small">${a.special} • ${a.weight} kg • ${a.caps} Caps</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.equipCatalogArmor('${a.id}')">Vestir</button>
        </div>
      `).join(''));
    } else if (type === 'items') {
      this.showModal('Chems, Suprimentos Médicos & Munição', ITEMS_CATALOG.map((it) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${it.name}</strong> <span class="badge">${it.ap} | ${it.weight} kg</span>
            <p class="muted small">${it.effect} (${it.caps} Caps)</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.addCatalogItem('${it.id}')">+ Pegar</button>
        </div>
      `).join(''));
    } else if (type === 'perks') {
      this.showModal('Catálogo Completo de Perks (Cap. 06)', PERKS_CATALOG.map((pk) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${pk.name}</strong> <span class="badge">${pk.req}</span>
            <p class="muted small">${pk.effect}</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.addCatalogPerk('${pk.id}')">+ Adquirir</button>
        </div>
      `).join(''));
    }
  }

  async addCatalogWeapon(id) {
    const char = this.getCurrentChar();
    const w = WEAPONS_CATALOG.find((x) => x.id === id);
    if (!char || !w) return;
    char.weapons.push({ ...w, currentAmmo: w.mag, qty: 1 });
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`${w.name} adicionada!`);
  }

  async equipCatalogArmor(id) {
    const char = this.getCurrentChar();
    const a = ARMORS_CATALOG.find((x) => x.id === id);
    if (!char || !a) return;
    char.equippedArmor = { ...a };
    char.powerArmorEquipped = !!a.isPowerArmor;
    await this.persistCharacter(char);
    this.renderSheet();
    this.forceCloseModal();
    this.toast(`${a.name} equipada!`);
  }

  async addCatalogItem(id) {
    const char = this.getCurrentChar();
    const it = ITEMS_CATALOG.find((x) => x.id === id);
    if (!char || !it) return;
    const existing = char.items.find((x) => x.id === id);
    if (existing) existing.qty = (existing.qty || 1) + 1;
    else char.items.push({ ...it, qty: 1 });
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`${it.name} adicionado à mochila!`);
  }

  async addCatalogPerk(id) {
    const char = this.getCurrentChar();
    const pk = PERKS_CATALOG.find((x) => x.id === id);
    if (!char || !pk) return;
    char.perks.push({ ...pk });
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`Perk ${pk.name} adquirido!`);
  }

  openCustomItemModal() {
    this.showModal('Adicionar Item Customizado', `
      <div style="display:grid; gap:10px;">
        <input id="cust-name" type="text" placeholder="Nome do item" />
        <input id="cust-weight" type="number" step="0.1" placeholder="Peso (kg)" value="0.5" />
        <input id="cust-effect" type="text" placeholder="Descrição / Efeito" />
        <button class="btn btn-primary" onclick="App.saveCustomItem()">Salvar na Mochila</button>
      </div>
    `);
  }

  async saveCustomItem() {
    const char = this.getCurrentChar();
    const name = document.getElementById('cust-name').value.trim();
    if (!char || !name) return;
    char.items.push({
      id: 'cust_' + Date.now(),
      name,
      weight: Number(document.getElementById('cust-weight').value) || 0,
      ap: '—',
      effect: document.getElementById('cust-effect').value.trim(),
      qty: 1
    });
    await this.persistCharacter(char);
    this.renderSheet();
    this.forceCloseModal();
  }

  openGuideModal() {
    this.showModal('Manual de Sobrevivência Vault-Tec (Resumo Rápido)', RULES_GUIDE_SECTIONS.map((sec) => `
      <div class="panel" style="margin-bottom:10px;">
        <h4 style="color:var(--primary); font-family:var(--font-mono); margin-bottom:6px;">${sec.title}</h4>
        <div class="small">${sec.content}</div>
      </div>
    `).join(''));
  }

  /* ==================== IMPORTAR / EXPORTAR JSON ==================== */
  exportCurrentJSON() {
    const char = this.getCurrentChar();
    if (!char) return;
    const blob = new Blob([JSON.stringify(char, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${char.name.replace(/\s+/g, '_')}_FalloutCoC.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  importJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed.special || !parsed.skills) throw new Error('Arquivo inválido.');
        parsed.id = 'char_' + Date.now();
        await this.persistCharacter(parsed);
        this.renderLibrary();
        this.toast('Ficha importada com sucesso!');
      } catch (err) {
        this.toast('Erro ao importar JSON: ' + err.message);
      }
    };
    input.click();
  }

  /* ==================== UTILITÁRIOS ==================== */
  showModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  closeModal(e) {
    if (e.target.id === 'modal-backdrop') this.forceCloseModal();
  }

  forceCloseModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  escape(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }
}

window.App = new FalloutApp();
