import {
  STANDARD_ARRAY,
  SPECIAL_DEFS,
  SKILLS_DEF,
  WEAPONS_CATALOG,
  ARMORS_CATALOG,
  ITEMS_CATALOG,
  PERKS_CATALOG,
  BESTIARY_CATALOG,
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
const DELETED_KEY = 'fallout_coc_deleted_ids_v1';
const THEME_STORAGE_KEY = 'fallout_pipboy_color_v1';
const CRT_STORAGE_KEY = 'fallout_pipboy_crt_v1';
const GM_COMBAT_KEY = 'fallout_gm_combat_v1';
const DEFAULT_PIPBOY_COLOR = '#14f158';

class FalloutApp {
  constructor() {
    this.initTheme();
    this.characters = this.loadLocalCharacters().map((c) => this.normalizeCharacter(c));
    this.deletedIds = this.loadDeletedIds();
    this.currentCharId = null;
    this.user = null;
    this.deferredPrompt = null;
    this.wizardState = null;
    this.rollHistory = [];
    this.activeCatalogType = null;
    this.catalogSearch = '';
    this.catalogOnlyEligible = false;
    this.gmCombat = this.loadGMCombat();
    this.lastRollContext = null;

    this.initPWA();
    this.initConnectivity();
    this.initAuth();
    this.renderLibrary();
  }

  /* ==================== NORMALIZAÇÃO (COMPATIBILIDADE v1/v2 -> v3) ==================== */
  normalizeCharacter(c) {
    const skills = {};
    SKILLS_DEF.forEach((s) => {
      skills[s.id] = {
        points: 0,
        growth: 0,
        isTag: false,
        checked: false,
        ...(c.skills?.[s.id] || {})
      };
    });
    return {
      ...c,
      skills,
      weapons: Array.isArray(c.weapons) ? c.weapons : [],
      items: Array.isArray(c.items) ? c.items : [],
      perks: Array.isArray(c.perks) ? c.perks : [],
      addictions: Array.isArray(c.addictions) ? c.addictions : [],
      activeChems: Array.isArray(c.activeChems) ? c.activeChems : [],
      severeInjury: !!c.severeInjury,
      deathFails: Number(c.deathFails || 0),
      attacksThisTurn: Number(c.attacksThisTurn || 0),
      reactionsThisRound: Number(c.reactionsThisRound || 0),
      bonusAPNextTurn: Number(c.bonusAPNextTurn || 0)
    };
  }

  /* ==================== TEMA / COR DO PIP-BOY & CRT ==================== */
  initTheme() {
    const savedColor = localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_PIPBOY_COLOR;
    this.applyPipboyColor(savedColor, false);
    const crtOff = localStorage.getItem(CRT_STORAGE_KEY) === 'off';
    document.body.classList.toggle('crt-off', crtOff);
  }

  toggleCRT(enabled) {
    document.body.classList.toggle('crt-off', !enabled);
    localStorage.setItem(CRT_STORAGE_KEY, enabled ? 'on' : 'off');
    this.toast(enabled ? 'Efeito CRT ativado.' : 'Efeito CRT desativado.');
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
    const crtOn = !document.body.classList.contains('crt-off');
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
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap:8px; margin-bottom:14px;">
        ${presets.map((p) => `
          <button class="item-row" style="cursor:pointer; border-color:${p.color}; justify-content:flex-start;" onclick="App.selectPresetColor('${p.color}')">
            <span style="display:inline-block; width:16px; height:16px; border-radius:4px; background:${p.color};"></span>
            <strong style="color:${p.color}; font-family:var(--font-mono); font-size:0.84rem;">${p.name}</strong>
          </button>
        `).join('')}
      </div>
      <div class="item-row" style="margin-bottom:10px;">
        <label style="display:flex; align-items:center; gap:10px;">
          <strong>Cor Personalizada:</strong>
          <input id="custom-pipboy-color" type="color" value="${current}" oninput="App.applyPipboyColor(this.value, false)" onchange="App.applyPipboyColor(this.value, true)" style="width:48px; height:34px; padding:2px; cursor:pointer;" />
        </label>
        <button class="btn btn-primary btn-sm" onclick="App.confirmCustomColor()">Aplicar</button>
      </div>
      <div class="item-row">
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input type="checkbox" ${crtOn ? 'checked' : ''} onchange="App.toggleCRT(this.checked)" />
          <span><strong>Linhas CRT (Scanlines)</strong> — desative para leitura limpa sob sol forte</span>
        </label>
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
    if (picker) await this.applyPipboyColor(picker.value, true);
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
    window.addEventListener('online', () => {
      this.updateNetStatus();
      if (this.user) this.mergeCloudCharacters();
    });
    window.addEventListener('offline', () => this.updateNetStatus());
    this.updateNetStatus();
  }

  updateNetStatus() {
    const el = document.getElementById('net-status');
    if (!el) return;
    if (navigator.onLine) {
      const firstName = this.user?.displayName ? this.user.displayName.split(' ')[0] : 'Usuário';
      el.textContent = this.user ? `● NUVEM ATIVA (${firstName})` : '● ONLINE (MODO LOCAL)';
      el.className = 'status-online';
    } else {
      el.textContent = '● OFFLINE (SALVAMENTO LOCAL)';
      el.className = 'status-offline';
    }
  }

  /* ==================== FIREBASE AUTH & SYNC ==================== */
  initAuth() {
    listenAuth(async (user) => {
      this.user = user;
      const authArea = document.getElementById('auth-area');
      if (user) {
        const firstName = user.displayName ? user.displayName.split(' ')[0] : 'Conta';
        authArea.innerHTML = `
          <button class="btn btn-outline btn-sm" onclick="App.syncAllToCloud()" title="Sincronizar Agora">☁️ Sync</button>
          <button class="btn btn-outline btn-sm" onclick="App.logoutGoogle()">Sair (${this.escape(firstName)})</button>
        `;
        await this.mergeCloudCharacters();
      } else {
        authArea.innerHTML = `<button class="btn btn-primary" onclick="App.loginGoogle()">☁️ Entrar Google</button>`;
      }
      this.updateNetStatus();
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

  loadDeletedIds() {
    try {
      return JSON.parse(localStorage.getItem(DELETED_KEY)) || {};
    } catch {
      return {};
    }
  }

  saveDeletedIds() {
    localStorage.setItem(DELETED_KEY, JSON.stringify(this.deletedIds));
  }

  async mergeCloudCharacters() {
    if (!this.user) return;
    try {
      // Remove da nuvem fichas apagadas offline
      const pendingDeleteIds = Object.keys(this.deletedIds);
      for (const delId of pendingDeleteIds) {
        await deleteCharacterFromCloud(this.user.uid, delId).catch(() => {});
        delete this.deletedIds[delId];
      }
      if (pendingDeleteIds.length > 0) this.saveDeletedIds();

      const cloudChars = await loadCharactersFromCloud(this.user.uid);
      const cloudMap = new Map();
      cloudChars.forEach((cc) => cloudMap.set(cc.id, this.normalizeCharacter(cc)));

      const merged = new Map();
      this.characters.forEach((c) => merged.set(c.id, c));

      cloudMap.forEach((cc, id) => {
        const local = merged.get(id);
        if (!local || (cc.updatedAt || 0) >= (local.updatedAt || 0)) {
          merged.set(id, cc);
        }
      });

      this.characters = Array.from(merged.values());
      this.saveLocalCharacters();

      // Só envia para a nuvem fichas mais novas que a nuvem ou inéditas
      for (const c of this.characters) {
        const cloudVer = cloudMap.get(c.id);
        if (!cloudVer || (c.updatedAt || 0) > (cloudVer.updatedAt || 0)) {
          await saveCharacterToCloud(this.user.uid, c);
        }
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

  /* ==================== CÁLCULOS DE REGRAS v3 ==================== */
  hasActiveChem(char, chemKey) {
    return (char.activeChems || []).some((ch) => ch.key === chemKey);
  }

  getEffectiveSpecial(char) {
    const base = { ...char.special };
    // v3: Radiação >= 40% mantém -10% em S e E cumulativamente (apenas testes/carga)
    if (char.rad >= 40) {
      base.S = Math.max(5, base.S - 10);
      base.E = Math.max(5, base.E - 10);
    }
    // Power Armor só aplica bônus se vestida E for realmente Power Armor
    const hasPA = char.equippedArmor?.isPowerArmor && char.powerArmorEquipped;
    if (hasPA) {
      base.S = Math.min(95, base.S + 10);
    }
    // Chems ativos na cena
    if (this.hasActiveChem(char, 'buffout')) {
      base.S = Math.min(99, base.S + 15);
      base.E = Math.min(99, base.E + 15);
    }
    if (this.hasActiveChem(char, 'mentats')) {
      base.I = Math.min(99, base.I + 15);
      base.P = Math.min(99, base.P + 15);
    }
    return base;
  }

  calculateDerived(char) {
    const eff = this.getEffectiveSpecial(char);
    // v3: PV base usa Resistência Base (sem reduzir PV duas vezes pela radiação)
    let hpMax = Math.floor(char.special.E / 5) + 15;

    const lifegiverCount = Math.min(2, char.perks.filter((p) => p.id === 'doador_vida').length);
    hpMax += lifegiverCount * 4;
    if (this.hasActiveChem(char, 'buffout')) hpMax += 3;

    let radStage = 'Limpo / Traços (0–19%)';
    if (char.rad >= 100) {
      radStage = 'ÓBITO POR RADIAÇÃO (100%)';
      hpMax -= 10;
    } else if (char.rad >= 80) {
      radStage = 'Mutação Terminal (-10 PV, -10% S/E, Pen. Fís., -1 PV/h)';
      hpMax -= 10;
    } else if (char.rad >= 60) {
      radStage = 'Contaminação Crítica (-7 PV, -10% S/E, Pen. Físico)';
      hpMax -= 7;
    } else if (char.rad >= 40) {
      radStage = 'Doença de Radiação (-4 PV, -10% S/E)';
      hpMax -= 4;
    } else if (char.rad >= 20) {
      radStage = 'Enjoo Leve (-2 PV Máx)';
      hpMax -= 2;
    }
    hpMax = Math.max(1, hpMax);

    const hasActionBoy = char.perks.some((p) => p.id === 'action_boy');
    const apMax = (hasActionBoy ? 6 : 5) + (char.bonusAPNextTurn || 0);
    const maxAttacksPerTurn = (hasActionBoy || this.hasActiveChem(char, 'jet') || apMax >= 6) ? 3 : 2;

    let meleeBonusNum = 0;
    if (eff.S >= 80) meleeBonusNum = 2;
    else if (eff.S >= 60) meleeBonusNum = 1;
    const meleeBonus = `+${meleeBonusNum}`;

    // v3: Carga = 1 × Força (+25 kg com Costas Largas)
    const hasStrongBack = char.perks.some((p) => p.id === 'costas_largas');
    const maxWeight = eff.S + (hasStrongBack ? 25 : 0);

    let currentWeight = 0;
    char.weapons.forEach((w) => { currentWeight += Number(w.weight || 0) * (w.qty || 1); });
    char.items.forEach((it) => { currentWeight += Number(it.weight || 0) * (it.qty || 1); });
    if (char.equippedArmor) {
      const armor = char.equippedArmor;
      if (!(armor.isPowerArmor && char.powerArmorEquipped)) {
        currentWeight += Number(armor.weight || 0);
      }
    }

    let weightStatus = 'Normal (1×S)';
    if (currentWeight > maxWeight + 20) weightStatus = 'IMOBILIZADO (+20kg acima)';
    else if (currentWeight > maxWeight) weightStatus = 'SOBRECARREGADO (2 PA/3m)';

    // RD: Armadura + Casca Grossa + Fúria Nerd! (<25% PV) + Psycho + Med-X
    let dr = char.equippedArmor ? Number(char.equippedArmor.dr || 0) : 0;
    if (char.perks.some((p) => p.id === 'casca_grossa')) dr += 2;
    const nerdRageActive = char.perks.some((p) => p.id === 'furia_nerd') && char.hp <= Math.floor(hpMax * 0.25) && char.hp > 0;
    if (nerdRageActive) dr += 3;
    if (this.hasActiveChem(char, 'psycho')) dr += 2;
    if (this.hasActiveChem(char, 'med_x')) dr += 3;

    // Margem de Crítico (Críticos Melhores)
    const hasBetterCrits = char.perks.some((p) => p.id === 'criticos_melhores');
    const critThreshold = hasBetterCrits ? Math.max(1, Math.floor(eff.L / 10)) : 1;

    return {
      eff,
      hpMax,
      apMax,
      maxAttacksPerTurn,
      meleeBonus,
      meleeBonusNum,
      maxWeight,
      currentWeight: Number(currentWeight.toFixed(1)),
      weightStatus,
      dr,
      radStage,
      nerdRageActive,
      critThreshold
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

  checkPerkEligibility(char, perk, d) {
    const ownedCount = char.perks.filter((p) => p.id === perk.id).length;
    const maxRank = perk.maxRank || 1;
    if (ownedCount >= maxRank) {
      return { eligible: false, reason: `Já adquirido (${ownedCount}/${maxRank})`, maxed: true };
    }
    const req = perk.reqCheck || {};
    const missing = [];
    if (req.minLevel && char.level < req.minLevel) {
      missing.push(`Nível ${req.minLevel}+`);
    }
    if (req.special) {
      for (const [k, minVal] of Object.entries(req.special)) {
        if ((char.special[k] || 0) < minVal) missing.push(`${k} ${minVal}+`);
      }
    }
    if (req.skills) {
      for (const [skId, minVal] of Object.entries(req.skills)) {
        const skDef = SKILLS_DEF.find((s) => s.id === skId);
        if (skDef && this.getSkillTotal(char, skDef, d.eff) < minVal) {
          missing.push(`${skDef.name} ${minVal}%+`);
        }
      }
    }
    if (req.anySkill) {
      const ok = Object.entries(req.anySkill).some(([skId, minVal]) => {
        const skDef = SKILLS_DEF.find((s) => s.id === skId);
        return skDef && this.getSkillTotal(char, skDef, d.eff) >= minVal;
      });
      if (!ok) {
        const names = Object.entries(req.anySkill).map(([skId, v]) => {
          const skDef = SKILLS_DEF.find((s) => s.id === skId);
          return `${skDef ? skDef.name : skId} ${v}%+`;
        });
        missing.push(names.join(' ou '));
      }
    }
    return {
      eligible: missing.length === 0,
      reason: missing.length ? `Falta: ${missing.join(', ')}` : 'Elegível',
      maxed: false
    };
  }

  /* ==================== NAVEGAÇÃO ==================== */
  hideAllViews() {
    document.getElementById('view-library').classList.add('hidden');
    document.getElementById('view-wizard').classList.add('hidden');
    document.getElementById('view-sheet').classList.add('hidden');
    document.getElementById('view-gm').classList.add('hidden');
  }

  goHome() {
    this.currentCharId = null;
    const globalColor = localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_PIPBOY_COLOR;
    this.applyPipboyColor(globalColor, false);
    this.hideAllViews();
    document.getElementById('view-library').classList.remove('hidden');
    this.renderLibrary();
  }

  openSheet(id) {
    this.currentCharId = id;
    const char = this.getCurrentChar();
    if (char && char.pipboyColor) {
      this.applyPipboyColor(char.pipboyColor, false);
    }
    this.hideAllViews();
    document.getElementById('view-sheet').classList.remove('hidden');
    this.renderSheet();
  }

  openGMMode() {
    this.currentCharId = null;
    this.hideAllViews();
    document.getElementById('view-gm').classList.remove('hidden');
    this.renderGMView();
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
            <p class="muted small">Origem: ${this.escape(c.origin)} • ${c.equippedArmor ? this.escape(c.equippedArmor.name) : 'Sem armadura'}</p>
          </div>
          <div class="char-stats-mini">
            <div><strong>PV</strong><br>${c.hp}/${d.hpMax}</div>
            <div><strong>RAD</strong><br>${c.rad}%</div>
            <div><strong>SORTE</strong><br>${c.luck}/${c.special.L}</div>
            <div><strong>CAPS</strong><br>${c.caps}</div>
          </div>
          <div style="display:flex; justify-content:space-between; gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" onclick="App.openSheet('${c.id}')">Abrir Pip-Boy</button>
            <button class="btn btn-danger btn-sm" onclick="App.confirmDeleteCharacter('${c.id}')">Excluir</button>
          </div>
        </div>
      `;
    }).join('');
  }

  confirmDeleteCharacter(id) {
    const char = this.characters.find((c) => c.id === id);
    if (!char) return;
    this.showModal('Confirmar Exclusão', `
      <p style="margin-bottom:14px;">Apagar permanentemente a ficha de <strong>${this.escape(char.name)}</strong>?</p>
      <div class="btn-group" style="justify-content:flex-end;">
        <button class="btn btn-outline" onclick="App.forceCloseModal()">Cancelar</button>
        <button class="btn btn-danger" onclick="App.deleteCharacter('${id}')">Apagar Ficha</button>
      </div>
    `);
  }

  async deleteCharacter(id) {
    this.characters = this.characters.filter((c) => c.id !== id);
    this.saveLocalCharacters();
    if (this.user && navigator.onLine) {
      deleteCharacterFromCloud(this.user.uid, id).catch(() => {
        this.deletedIds[id] = Date.now();
        this.saveDeletedIds();
      });
    } else {
      this.deletedIds[id] = Date.now();
      this.saveDeletedIds();
    }
    this.forceCloseModal();
    this.renderLibrary();
    this.toast('Registro apagado.');
  }

  /* ==================== WIZARD DE CRIAÇÃO (v3) ==================== */
  startWizard() {
    const initialSkills = {};
    SKILLS_DEF.forEach((s) => {
      initialSkills[s.id] = { points: 0, growth: 0, isTag: false, checked: false };
    });

    this.wizardState = {
      step: 1,
      name: '',
      origin: 'Vault',
      creationMode: 'roll', // 'roll' | 'array'
      special: { S: 50, P: 50, E: 50, C: 50, I: 50, A: 50, L: 50 },
      skills: initialSkills,
      kit: 'explorador',
      kitWeaponChoice: 'rifle_caca'
    };

    this.hideAllViews();
    document.getElementById('view-wizard').classList.remove('hidden');
    this.renderWizard();
  }

  setWizardMode(mode) {
    this.wizardState.creationMode = mode;
    if (mode === 'array') {
      const keys = ['S', 'P', 'E', 'C', 'I', 'A', 'L'];
      keys.forEach((k, i) => { this.wizardState.special[k] = STANDARD_ARRAY[i]; });
      this.toast('Array Padrão (75, 65, 60, 55, 50, 45, 40) aplicado!');
    }
    this.renderWizard();
  }

  rollSingleSpecial(key) {
    const d6 = () => Math.floor(Math.random() * 6) + 1;
    let val = (key === 'I' || key === 'A') ? (d6() + d6() + 6) * 5 : (d6() + d6() + d6()) * 5;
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

  selectWizardKit(kit) {
    this.wizardState.kit = kit;
    if (kit === 'explorador') this.wizardState.kitWeaponChoice = 'rifle_caca';
    else if (kit === 'sucateiro') this.wizardState.kitWeaponChoice = 'pistola_laser';
    else this.wizardState.kitWeaponChoice = 'pistola_10mm';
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
      const loadPreview = w.special.S;
      body.innerHTML = `
        <div class="panel-header">
          <div>
            <h3>2. ATRIBUTOS S.P.E.C.I.A.L. (15% a 95%)</h3>
            <p class="muted small">Escolha entre Rolagem Clássica (3d6×5 / (2d6+6)×5) ou Array Padrão v3 (75, 65, 60, 55, 50, 45, 40).</p>
          </div>
          <div class="btn-group">
            <button class="btn ${w.creationMode === 'roll' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.setWizardMode('roll')">🎲 Rolagem Clássica</button>
            <button class="btn ${w.creationMode === 'array' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.setWizardMode('array')">⚖️ Array Padrão</button>
            ${w.creationMode === 'roll' ? `<button class="btn btn-outline btn-sm" onclick="App.rollAllSpecial()">Rolar Todos</button>` : ''}
          </div>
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
          <strong>Status Derivados Previstos (v3):</strong>
          PV Máx: <strong>${hpPreview}</strong> •
          Carga (1×S): <strong>${loadPreview} kg</strong> •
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
          <div class="btn-group">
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
                    <td style="white-space:nowrap;">
                      <button class="btn-mini" onclick="App.adjustWizardSkillPoints('${s.id}', -5)">-5</button>
                      <button class="btn-mini" onclick="App.adjustWizardSkillPoints('${s.id}', -1)">-1</button>
                      <span style="display:inline-block; width:30px; text-align:center;">${st.points}</span>
                      <button class="btn-mini" onclick="App.adjustWizardSkillPoints('${s.id}', 1)">+1</button>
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
        <p class="muted small" style="margin-bottom:12px;">Escolha um pacote inicial calibrado conforme o Capítulo 05:</p>
        <div style="display:grid; gap:10px;">
          <label class="item-row" style="cursor:pointer;">
            <div>
              <input type="radio" name="kit" value="vault" ${w.kit === 'vault' ? 'checked' : ''} onchange="App.selectWizardKit('vault')" />
              <strong>Morador de Vault (Padrão)</strong>
              <p class="muted small">Macacão Vault (RD 0, +5% res. Rad), Pistola 10mm, Faca de Combate, 2 Stimpaks, 20 munições 10mm, 60 Caps.</p>
            </div>
          </label>
          <div class="item-row" style="flex-direction:column; align-items:flex-start;">
            <label style="cursor:pointer;">
              <input type="radio" name="kit" value="explorador" ${w.kit === 'explorador' ? 'checked' : ''} onchange="App.selectWizardKit('explorador')" />
              <strong>Explorador do Ermo</strong>
              <p class="muted small">Armadura de Couro (RD 2), 1 arma principal à escolha, 1 Stimpak, 1 RadAway, Água Purificada, 45 Caps.</p>
            </label>
            ${w.kit === 'explorador' ? `
              <label class="small" style="margin-top:4px;">Arma Principal:
                <select onchange="App.wizardState.kitWeaponChoice = this.value">
                  <option value="rifle_caca" ${w.kitWeaponChoice === 'rifle_caca' ? 'selected' : ''}>Rifle de Caça (.308)</option>
                  <option value="pistola_pipe" ${w.kitWeaponChoice === 'pistola_pipe' ? 'selected' : ''}>Pistola Pipe (.38)</option>
                </select>
              </label>
            ` : ''}
          </div>
          <div class="item-row" style="flex-direction:column; align-items:flex-start;">
            <label style="cursor:pointer;">
              <input type="radio" name="kit" value="sucateiro" ${w.kit === 'sucateiro' ? 'checked' : ''} onchange="App.selectWizardKit('sucateiro')" />
              <strong>Sucateiro / Técnico</strong>
              <p class="muted small">Armadura de Couro (RD 2), 1 arma principal à escolha, Caixa de Grampos, 2 Sucatas para Reparo, 1 Stimpak, 50 Caps.</p>
            </label>
            ${w.kit === 'sucateiro' ? `
              <label class="small" style="margin-top:4px;">Arma Principal:
                <select onchange="App.wizardState.kitWeaponChoice = this.value">
                  <option value="pistola_laser" ${w.kitWeaponChoice === 'pistola_laser' ? 'selected' : ''}>Pistola Laser</option>
                  <option value="pistola_pipe" ${w.kitWeaponChoice === 'pistola_pipe' ? 'selected' : ''}>Pistola Pipe (.38)</option>
                </select>
              </label>
            ` : ''}
          </div>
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
      const chosen = WEAPONS_CATALOG.find((x) => x.id === w.kitWeaponChoice) || WEAPONS_CATALOG.find((x) => x.id === 'rifle_caca');
      weapons = [{ ...chosen, currentAmmo: chosen.mag, qty: 1 }];
      items = [
        { ...ITEMS_CATALOG.find((x) => x.id === 'stimpak'), qty: 1 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'radaway'), qty: 1 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'agua_purificada'), qty: 1 }
      ];
      caps = 45;
    } else {
      equippedArmor = { ...ARMORS_CATALOG.find((a) => a.id === 'armadura_couro') };
      const chosen = WEAPONS_CATALOG.find((x) => x.id === w.kitWeaponChoice) || WEAPONS_CATALOG.find((x) => x.id === 'pistola_laser');
      weapons = [{ ...chosen, currentAmmo: chosen.mag, qty: 1 }];
      items = [
        { ...ITEMS_CATALOG.find((x) => x.id === 'grampos'), qty: 1 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'sucata'), qty: 2 },
        { ...ITEMS_CATALOG.find((x) => x.id === 'stimpak'), qty: 1 }
      ];
      caps = 50;
    }

    const newChar = this.normalizeCharacter({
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
    });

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

    // Banner de Chems Ativos
    const chemsBar = document.getElementById('active-chems-bar');
    if (char.activeChems && char.activeChems.length > 0) {
      chemsBar.classList.remove('hidden');
      chemsBar.innerHTML = `
        <div class="btn-group">
          <strong>🧪 CHEMS ATIVOS NA CENA:</strong>
          ${char.activeChems.map((ch, idx) => `
            <span class="badge badge-amber">${this.escape(ch.label)} <button class="btn-mini" style="margin-left:4px;" onclick="App.removeActiveChem(${idx})">✕</button></span>
          `).join('')}
        </div>
        <button class="btn btn-amber btn-sm" onclick="App.clearActiveChems()">Encerrar Cena</button>
      `;
    } else {
      chemsBar.classList.add('hidden');
    }

    document.getElementById('val-hp').textContent = char.hp;
    document.getElementById('val-hp-max').textContent = d.hpMax;
    const cardHp = document.getElementById('card-hp');
    cardHp.classList.toggle('danger', char.hp === 0);
    cardHp.classList.toggle('warn', char.hp > 0 && char.hp <= Math.floor(d.hpMax * 0.25));
    document.getElementById('hp-warning').textContent =
      char.hp === 0
        ? `💀 MORRENDO (${char.deathFails}/3 falhas E)`
        : d.nerdRageActive
          ? '⚡ FÚRIA NERD ATIVA (+3 RD, Bônus)'
          : char.hp <= Math.floor(d.hpMax * 0.25)
            ? '⚠️ Abaixo de 25% PV!'
            : '⌊E Base / 5⌋ + 15';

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

    // Power Armor toggle só ativo se Power Armor estiver equipada
    const paToggle = document.getElementById('toggle-power-armor');
    const hasPAItem = !!char.equippedArmor?.isPowerArmor;
    paToggle.disabled = !hasPAItem;
    paToggle.checked = hasPAItem && !!char.powerArmorEquipped;
    const paLabel = document.getElementById('pa-toggle-label');
    if (!hasPAItem) {
      paLabel.textContent = 'Power Armor (equipe no Inventário para ativar)';
    } else if (char.special.S < 70) {
      paLabel.textContent = '⚠️ Power Armor Vestida (Req. Força 70+ não atingido!)';
    } else {
      paLabel.textContent = 'Power Armor Vestida (+10% S, +30% Res. Rad, anula peso)';
    }

    // S.P.E.C.I.A.L.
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
          <button class="btn btn-outline btn-sm" style="margin-top:6px; width:100%;" onclick="App.rollSpecial('${s.key}')">🎲 ${val}%</button>
        </div>
      `;
    }).join('');

    // Perícias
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
          <td><button class="btn btn-outline btn-sm" onclick="App.rollSkill('${s.id}')">🎲</button></td>
        </tr>
      `;
    }).join('');

    // Estado de Combate
    const hasDodger = char.perks.some((p) => p.id === 'esquivo');
    const reactionPenalty = Math.max(0, char.reactionsThisRound - (hasDodger ? 1 : 0));
    const medXIgnoresInjury = this.hasActiveChem(char, 'med_x');

    document.getElementById('combat-status-grid').innerHTML = `
      <div class="status-pill-card ${char.attacksThisTurn >= d.maxAttacksPerTurn ? 'warn' : ''}">
        <div class="vital-label">ATAQUES NESTE TURNO</div>
        <div class="btn-group" style="justify-content:space-between;">
          <strong>${char.attacksThisTurn} / ${d.maxAttacksPerTurn}</strong>
          <div class="btn-group">
            <button class="btn-mini" onclick="App.adjustTurnCounter('attacksThisTurn', -1)">-</button>
            <button class="btn-mini" onclick="App.adjustTurnCounter('attacksThisTurn', 1)">+</button>
          </div>
        </div>
        <small class="muted">${char.attacksThisTurn === 0 ? 'Próximo ataque: Normal' : char.attacksThisTurn === 1 ? 'Próximo ataque: -1 Dado Pen.' : 'Próximo ataque: -2 Dados Pen.'}</small>
      </div>

      <div class="status-pill-card ${reactionPenalty > 0 ? 'warn' : ''}">
        <div class="vital-label">REAÇÕES NA RODADA (0 PA)</div>
        <div class="btn-group" style="justify-content:space-between;">
          <strong>${char.reactionsThisRound} reação(ões)</strong>
          <button class="btn btn-outline btn-sm" onclick="App.rollDefenseReaction()">🛡️ Esquivar</button>
        </div>
        <small class="muted">${reactionPenalty > 0 ? `Penalidade ativa: -${reactionPenalty} Dado(s)` : 'Sem penalidade de múltiplos ataques'}</small>
      </div>

      <div class="status-pill-card ${char.severeInjury && !medXIgnoresInjury ? 'danger' : ''}">
        <div class="vital-label">FERIMENTO GRAVE</div>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input type="checkbox" ${char.severeInjury ? 'checked' : ''} onchange="App.toggleSevereInjury(this.checked)" />
          <strong>${char.severeInjury ? (medXIgnoresInjury ? 'Ignorado por Med-X' : 'ATIVO (-1 Pen. físico)') : 'Nenhum'}</strong>
        </label>
        <small class="muted">Dano único ≥ ${Math.ceil(d.hpMax / 2)} PV derruba</small>
      </div>

      <div class="status-pill-card ${char.hp === 0 ? 'danger' : ''}">
        <div class="vital-label">TESTES DE MORTE (0 PV)</div>
        <div class="btn-group" style="justify-content:space-between;">
          <strong>${char.deathFails} / 3 falhas</strong>
          <div class="btn-group">
            <button class="btn-mini" onclick="App.adjustDeathFails(-1)">-</button>
            <button class="btn-mini" onclick="App.adjustDeathFails(1)">+</button>
            <button class="btn btn-outline btn-sm" onclick="App.rollSpecial('E')">🎲 E</button>
          </div>
        </div>
        <small class="muted">3 falhas = óbito; aliado estabiliza c/ Medicina</small>
      </div>
    `;

    // Armas
    const weaponsContainer = document.getElementById('combat-weapons-list');
    if (char.weapons.length === 0) {
      weaponsContainer.innerHTML = `<p class="muted">Nenhuma arma equipada ou carregada. Adicione pelo catálogo.</p>`;
    } else {
      weaponsContainer.innerHTML = char.weapons.map((w, idx) => {
        const skillDef = SKILLS_DEF.find((sk) => sk.id === w.skill) || SKILLS_DEF[0];
        const skillVal = this.getSkillTotal(char, skillDef, d.eff);
        const hasGunNut = char.perks.some((p) => p.id === 'armeiro');
        const malf = w.malfunction <= 100 ? Math.min(100, w.malfunction + (hasGunNut ? 2 : 0)) : null;
        const lowStr = w.minStr && d.eff.S < w.minStr;
        return `
          <div class="item-row">
            <div>
              <strong>${this.escape(w.name)}</strong>
              <span class="badge">${w.ap} PA</span>
              <span class="badge">Dano: ${this.escape(w.damage)}</span>
              ${malf ? `<span class="badge badge-amber">Falha: ${malf === 100 ? '100' : malf + '–100'}</span>` : ''}
              ${lowStr ? `<span class="badge badge-danger">Req. S ${w.minStr}+</span>` : ''}
              <p class="muted small" style="margin-top:4px;">${this.escape(w.special || '')} (${w.weight} kg)</p>
            </div>
            <div class="btn-group">
              ${w.mag > 0 ? `
                <span class="badge">Pente: ${w.currentAmmo ?? w.mag}/${w.mag}</span>
                <button class="btn-mini" onclick="App.spendAmmo(${idx}, -1)" title="Disparar 1">-1</button>
                <button class="btn-mini" onclick="App.reloadWeapon(${idx})" title="Recarregar">↻</button>
              ` : ''}
              <button class="btn btn-primary btn-sm" onclick="App.openWeaponAttackModal(${idx})">🎯 Atacar (${skillVal}%)</button>
              <button class="btn btn-danger btn-sm" onclick="App.removeWeapon(${idx})">✕</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // Inventário & Chems
    document.getElementById('sheet-caps').value = char.caps;
    const invList = document.getElementById('inventory-list');
    let invHTML = '';
    if (char.equippedArmor) {
      invHTML += `
        <div class="item-row" style="border-color: var(--primary);">
          <div>
            <strong>🛡️ [ARMADURA] ${this.escape(char.equippedArmor.name)}</strong>
            <span class="badge">RD ${char.equippedArmor.dr}</span>
            <p class="muted small">${this.escape(char.equippedArmor.special)}</p>
          </div>
          <button class="btn btn-danger btn-sm" onclick="App.removeArmor()">Remover</button>
        </div>
      `;
    }
    invHTML += char.items.map((it, idx) => {
      const catDef = ITEMS_CATALOG.find((x) => x.id === it.id);
      const isUsable = !!(it.usable || catDef?.usable);
      return `
        <div class="item-row">
          <div>
            <strong>${this.escape(it.name)}</strong> <span class="badge">x${it.qty || 1}</span>
            <span class="muted small">(${(Number(it.weight || 0) * (it.qty || 1)).toFixed(1)} kg • ${this.escape(it.ap || '—')})</span>
            <p class="muted small">${this.escape(it.effect || '')}</p>
          </div>
          <div class="btn-group">
            ${isUsable ? `<button class="btn btn-primary btn-sm" onclick="App.useInventoryItem(${idx})">▶ Usar</button>` : ''}
            <button class="btn-mini" onclick="App.changeItemQty(${idx}, -1)">-</button>
            <button class="btn-mini" onclick="App.changeItemQty(${idx}, 1)">+</button>
            <button class="btn btn-danger btn-sm" onclick="App.removeItem(${idx})">✕</button>
          </div>
        </div>
      `;
    }).join('');
    invList.innerHTML = invHTML || `<p class="muted">Mochila vazia.</p>`;

    // Vícios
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

    // Perks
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
            <strong>⭐ ${this.escape(pk.name)}</strong> <span class="badge">${this.escape(pk.req)}</span>
            <p class="muted small">${this.escape(pk.effect)}</p>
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
      const gainedPerk = lvl % 2 === 0;
      this.toast(`Subiu para Nível ${lvl}!${gainedPerk ? ' ⭐ Novo Perk disponível!' : ''}`);
    }
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async adjustVital(field, delta) {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    if (field === 'hp') {
      char.hp = Math.max(0, Math.min(d.hpMax, char.hp + delta));
      if (char.hp > 0) char.deathFails = 0;
    }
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
    char.bonusAPNextTurn = 0;
    char.attacksThisTurn = 0;
    char.reactionsThisRound = 0;
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`Novo turno: ${char.ap} PA restaurados e contadores zerados.`);
  }

  async longRest() {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    const roll = Math.floor(Math.random() * 6) + 1;
    const bonus = Math.floor(char.special.E / 20);
    const heal = roll + bonus;
    char.hp = Math.min(d.hpMax, char.hp + heal);
    char.deathFails = 0;
    char.activeChems = [];
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`Descanso longo (8h): recuperou +${heal} PV (1d6:${roll} + ${bonus}).`);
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
    if (!char || !char.equippedArmor?.isPowerArmor) return;
    char.powerArmorEquipped = checked;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async toggleSevereInjury(checked) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.severeInjury = checked;
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async adjustDeathFails(delta) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.deathFails = Math.max(0, Math.min(3, (char.deathFails || 0) + delta));
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async adjustTurnCounter(field, delta) {
    const char = this.getCurrentChar();
    if (!char) return;
    char[field] = Math.max(0, (char[field] || 0) + delta);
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

  /* ==================== CONSUMÍVEIS & CHEMS ATIVOS ==================== */
  rollDiceFormula(formula) {
    const clean = String(formula || '1d4').replace(/\s+/g, '');
    if (/^\d+$/.test(clean)) return { total: Number(clean), max: Number(clean), detail: clean };
    const m = clean.match(/^(\d+)d(\d+)([+-]\d+)?$/i);
    if (!m) return { total: 1, max: 1, detail: clean };
    const count = Number(m[1]);
    const sides = Number(m[2]);
    const mod = m[3] ? Number(m[3]) : 0;
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(Math.floor(Math.random() * sides) + 1);
    const sum = rolls.reduce((a, b) => a + b, 0) + mod;
    const max = count * sides + mod;
    return { total: Math.max(1, sum), max: Math.max(1, max), detail: `[${rolls.join('+')}]${mod ? (mod > 0 ? '+' + mod : mod) : ''}` };
  }

  async useInventoryItem(idx) {
    const char = this.getCurrentChar();
    if (!char) return;
    const it = char.items[idx];
    if (!it) return;
    const def = ITEMS_CATALOG.find((x) => x.id === it.id) || it;
    const d = this.calculateDerived(char);

    const apCost = Number(def.apCost || 0);
    if (apCost > 0 && char.ap >= apCost) {
      char.ap -= apCost;
    }

    let msg = `Usou ${it.name}.`;
    let askAddiction = null;

    if (def.useType === 'heal') {
      const res = this.rollDiceFormula(def.dice);
      char.hp = Math.min(d.hpMax, char.hp + res.total);
      msg = `💉 ${it.name}: recuperou +${res.total} PV (${res.detail}).`;
    } else if (def.useType === 'rad') {
      char.rad = Math.max(0, char.rad + (def.radDelta || -25));
      msg = `☢️ ${it.name}: radiação reduzida para ${char.rad}%.`;
    } else if (def.useType === 'clear_injury') {
      char.severeInjury = false;
      msg = `🩹 ${it.name}: Ferimento Grave tratado!`;
    } else if (def.useType === 'cure_addictions') {
      char.addictions = [];
      msg = `💊 Addictol: todos os vícios químicos foram curados!`;
    } else if (def.useType === 'nuka') {
      char.hp = Math.min(d.hpMax, char.hp + 2);
      char.bonusAPNextTurn = (char.bonusAPNextTurn || 0) + 1;
      const radGain = char.perks.some((p) => p.id === 'estomago_chumbo') ? 0 : 2;
      char.rad = Math.min(100, char.rad + radGain);
      char.caps = (char.caps || 0) + 1;
      msg = `🥤 Nuka-Cola: +2 PV, +1 PA no próximo turno, +${radGain}% Rad e +1 Cap!`;
    } else if (def.useType === 'buff') {
      if (!this.hasActiveChem(char, def.chemKey)) {
        char.activeChems.push({ key: def.chemKey, label: def.chemLabel });
      }
      if (def.chemKey === 'jet') {
        char.bonusAPNextTurn = (char.bonusAPNextTurn || 0) + 2;
      }
      if (def.chemKey === 'buffout') {
        char.hp += 3;
      }
      msg = `🧪 ${def.chemLabel} ativado na cena!`;
      if (def.addictive) askAddiction = def.addictionName || it.name;
    }

    it.qty = (it.qty || 1) - 1;
    if (it.qty <= 0) char.items.splice(idx, 1);

    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(msg);

    if (askAddiction) {
      const hasChemResistant = char.perks.some((p) => p.id === 'resistente_quimicos');
      const dNew = this.calculateDerived(char);
      this.showModal(`Teste de Vício — ${this.escape(askAddiction)}`, `
        <p class="small" style="margin-bottom:12px;">
          ${msg}<br>
          Faça um teste de <strong>Resistência (E: ${dNew.eff.E}%)</strong> ${hasChemResistant ? '<strong>normal</strong> (Perk Resistente a Químicos)' : 'com <strong>1 Dado de Penalidade</strong>'}.
        </p>
        <div class="btn-group">
          <button class="btn btn-primary" onclick="App.openDiceRoller('Teste de Vício (${this.escape(askAddiction)})', ${dNew.eff.E}, 101, '', ${hasChemResistant ? 0 : -1})">🎲 Rolar Teste de Vício</button>
          <button class="btn btn-danger btn-sm" onclick="App.addAddictionDirect('${this.escape(askAddiction)}')">Registrar Vício</button>
          <button class="btn btn-outline btn-sm" onclick="App.forceCloseModal()">Fechar</button>
        </div>
      `);
    }
  }

  async removeActiveChem(idx) {
    const char = this.getCurrentChar();
    if (!char) return;
    char.activeChems.splice(idx, 1);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async clearActiveChems() {
    const char = this.getCurrentChar();
    if (!char) return;
    char.activeChems = [];
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast('Cena encerrada: efeitos de Chems removidos.');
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
    const w = char?.weapons[idx];
    if (!w) return;
    w.currentAmmo = Math.max(0, (w.currentAmmo ?? w.mag) + delta);
    await this.persistCharacter(char);
    this.renderSheet();
  }

  async reloadWeapon(idx) {
    const char = this.getCurrentChar();
    const w = char?.weapons[idx];
    if (!w) return;
    const baseReloadAP = w.skill === 'armas_grandes' ? 2 : 1;
    const hasFastReload = char.perks.some((p) => p.id === 'recarga_rapida');
    const apCost = Math.max(0, baseReloadAP - (hasFastReload ? 1 : 0));
    if (char.ap >= apCost) char.ap -= apCost;
    w.currentAmmo = w.mag;
    await this.persistCharacter(char);
    this.renderSheet();
    this.toast(`${w.name} recarregada! (-${apCost} PA)`);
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

  openAddAddictionModal() {
    const common = ['Jet (-A)', 'Psycho (-S, -C)', 'Buffout (-S, -E)', 'Mentats (-I, -C)', 'Med-X (-E, -A)'];
    this.showModal('Registrar Vício Químico', `
      <p class="muted small" style="margin-bottom:10px;">Selecione um Chem ou digite outro vício:</p>
      <div class="btn-group" style="margin-bottom:12px;">
        ${common.map((c) => `<button class="btn btn-outline btn-sm" onclick="App.addAddictionDirect('${c}')">+ ${c}</button>`).join('')}
      </div>
      <div style="display:flex; gap:8px;">
        <input id="custom-addiction-input" type="text" placeholder="Outro vício..." style="flex:1;" />
        <button class="btn btn-primary btn-sm" onclick="App.addAddictionFromInput()">Salvar</button>
      </div>
    `);
  }

  async addAddictionDirect(name) {
    const char = this.getCurrentChar();
    if (!char || !name) return;
    if (!char.addictions.includes(name)) char.addictions.push(name);
    await this.persistCharacter(char);
    this.forceCloseModal();
    this.renderSheet();
    this.toast(`Vício em ${name} registrado.`);
  }

  async addAddictionFromInput() {
    const val = document.getElementById('custom-addiction-input')?.value.trim();
    if (val) await this.addAddictionDirect(val);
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

  /* ==================== ATAQUE V.A.T.S. & ROLADOR d% (v3) ==================== */
  rollSpecial(key) {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    const def = SPECIAL_DEFS.find((s) => s.key === key);
    this.openDiceRoller(`${def.name} (${key})`, d.eff[key]);
  }

  rollSkill(skillId) {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    const def = SKILLS_DEF.find((s) => s.id === skillId);
    const total = this.getSkillTotal(char, def, d.eff);
    this.openDiceRoller(def.name, total);
  }

  async rollDefenseReaction() {
    const char = this.getCurrentChar();
    if (!char) return;
    const d = this.calculateDerived(char);
    const def = SKILLS_DEF.find((s) => s.id === 'esquiva');
    const total = this.getSkillTotal(char, def, d.eff);
    const hasDodger = char.perks.some((p) => p.id === 'esquivo');
    const pen = Math.max(0, char.reactionsThisRound - (hasDodger ? 1 : 0));
    const jetBonus = this.hasActiveChem(char, 'jet') ? 1 : 0;
    const netMod = Math.max(-2, Math.min(2, jetBonus - pen));

    char.reactionsThisRound = (char.reactionsThisRound || 0) + 1;
    await this.persistCharacter(char);
    this.renderSheet();
    this.openDiceRoller(`Reação: Esquiva (#${char.reactionsThisRound})`, total, 101, '', netMod);
  }

  openWeaponAttackModal(idx) {
    const char = this.getCurrentChar();
    const w = char?.weapons[idx];
    if (!char || !w) return;
    const d = this.calculateDerived(char);
    const skillDef = SKILLS_DEF.find((sk) => sk.id === w.skill) || SKILLS_DEF[0];
    const skillVal = this.getSkillTotal(char, skillDef, d.eff);
    const hasGunNut = char.perks.some((p) => p.id === 'armeiro');
    const malf = w.malfunction <= 100 ? Math.min(100, w.malfunction + (hasGunNut ? 2 : 0)) : 101;

    // Penalidade automática de múltiplos ataques no turno
    const hasConcFire = char.perks.some((p) => p.id === 'disparo_concentrado');
    let autoMod = 0;
    if (char.attacksThisTurn === 1) {
      autoMod = (w.ignoreFirstMultiPenalty || hasConcFire) ? 0 : -1;
    } else if (char.attacksThisTurn >= 2) {
      autoMod = (w.ignoreFirstMultiPenalty || hasConcFire) ? -1 : -2;
    }
    if (d.nerdRageActive) autoMod = Math.min(2, autoMod + 1);

    const overLimit = char.attacksThisTurn >= d.maxAttacksPerTurn;

    this.showModal(`🎯 V.A.T.S. — ${this.escape(w.name)}`, `
      ${overLimit ? `<div class="banner" style="border-color:var(--danger); margin-bottom:10px;">⚠️ Você já fez ${char.attacksThisTurn}/${d.maxAttacksPerTurn} ataques neste turno!</div>` : ''}
      <div style="display:grid; gap:10px;">
        <div class="item-row">
          <div>
            <strong>Perícia:</strong> ${skillDef.name} (${skillVal}%) •
            <strong>Custo Base:</strong> ${w.ap} PA •
            <strong>Dano:</strong> ${this.escape(w.damage)}
          </div>
          ${w.mag > 0 ? `<span class="badge">Pente: ${w.currentAmmo ?? w.mag}/${w.mag}</span>` : ''}
        </div>

        <label><strong>Modo de Ataque (V.A.T.S.):</strong><br>
          <select id="vats-mode" style="width:100%; margin-top:4px;">
            <option value="normal">Normal (Regular acerta)</option>
            ${w.canBurst ? `<option value="burst">Rajada Automática (+1 PA, 5 balas, +1 Dado Bônus)</option>` : ''}
            <option value="limb">Tiro Mirado: Membro (Desarma/Derruba — exige ${char.perks.some((p) => p.id === 'tiro_certeiro') ? 'Regular' : 'Ótimo'})</option>
            <option value="head">Tiro Mirado: Cabeça/Ponto Fraco (+2 dano, 1/2 RD — exige ${char.perks.some((p) => p.id === 'tiro_certeiro') ? 'Ótimo' : 'Extremo'})</option>
          </select>
        </label>

        <label><strong>Modificador de Dados (auto-calculado para ataque #${char.attacksThisTurn + 1}):</strong><br>
          <select id="vats-mod" style="width:100%; margin-top:4px;">
            <option value="2" ${autoMod === 2 ? 'selected' : ''}>+2 Dados de Bônus</option>
            <option value="1" ${autoMod === 1 ? 'selected' : ''}>+1 Dado de Bônus</option>
            <option value="0" ${autoMod === 0 ? 'selected' : ''}>Normal (0)</option>
            <option value="-1" ${autoMod === -1 ? 'selected' : ''}>-1 Dado de Penalidade</option>
            <option value="-2" ${autoMod === -2 ? 'selected' : ''}>-2 Dados de Penalidade</option>
          </select>
        </label>

        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input type="checkbox" id="vats-spend" checked />
          <span>Descontar PA, munição e contabilizar ataque no turno automaticamente</span>
        </label>

        <button class="btn btn-primary" onclick="App.executeWeaponAttack(${idx}, ${skillVal}, ${malf})">🎲 Disparar / Atacar</button>
        <div id="roll-output"></div>
      </div>
    `);
  }

  async executeWeaponAttack(idx, skillVal, malf) {
    const char = this.getCurrentChar();
    const w = char?.weapons[idx];
    if (!char || !w) return;

    const mode = document.getElementById('vats-mode')?.value || 'normal';
    let mod = Number(document.getElementById('vats-mod')?.value || 0);
    const shouldSpend = !!document.getElementById('vats-spend')?.checked;

    const extraAP = mode === 'burst' ? 1 : 0;
    const totalAP = (w.ap || 1) + extraAP;
    const ammoCost = mode === 'burst' ? 5 : (w.ammoPerShot || (w.mag > 0 ? 1 : 0));
    if (mode === 'burst') mod = Math.min(2, mod + 1);

    if (shouldSpend) {
      if (w.mag > 0 && (w.currentAmmo ?? w.mag) < ammoCost) {
        this.toast('⚠️ Munição insuficiente no pente! Recarregue primeiro.');
        return;
      }
      if (char.ap >= totalAP) char.ap -= totalAP;
      else this.toast(`⚠️ PA insuficiente (${char.ap}/${totalAP}), ataque rolado mesmo assim.`);
      if (w.mag > 0) w.currentAmmo = Math.max(0, (w.currentAmmo ?? w.mag) - ammoCost);
      char.attacksThisTurn = (char.attacksThisTurn || 0) + 1;
      await this.persistCharacter(char);
      this.renderSheet();
    }

    this.performD100Roll({
      label: `Ataque: ${w.name}${mode === 'burst' ? ' [Rajada]' : mode === 'limb' ? ' [Membro]' : mode === 'head' ? ' [Cabeça]' : ''}`,
      target: skillVal,
      mod,
      malfunction: malf,
      damageFormula: w.damage,
      isMelee: !!w.isMelee,
      aimMode: mode
    });
  }

  openDiceRoller(label = 'Teste de Perícia / Atributo', target = 50, malfunction = 101, damageFormula = '', defaultMod = 0) {
    this.showModal(`Rolador d% — ${this.escape(label)}`, `
      <div style="display:grid; gap:12px;">
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
          <label>Alvo (%): <input id="roll-target" type="number" min="1" max="100" value="${target}" class="input-num-sm" /></label>
          <label>Bônus/Penalidade:
            <select id="roll-mod">
              <option value="2" ${defaultMod === 2 ? 'selected' : ''}>+2 Dados de Bônus</option>
              <option value="1" ${defaultMod === 1 ? 'selected' : ''}>+1 Dado de Bônus</option>
              <option value="0" ${defaultMod === 0 ? 'selected' : ''}>Normal (0)</option>
              <option value="-1" ${defaultMod === -1 ? 'selected' : ''}>-1 Dado de Penalidade</option>
              <option value="-2" ${defaultMod === -2 ? 'selected' : ''}>-2 Dados de Penalidade</option>
            </select>
          </label>
          <button class="btn btn-primary" onclick="App.executeGenericD100Roll()">🎲 Rolar 1d100</button>
        </div>
        <div id="roll-output"></div>
      </div>
    `);
    this.lastRollContext = { label, malfunction, damageFormula, isMelee: false, aimMode: 'normal' };
    this.executeGenericD100Roll();
  }

  executeGenericD100Roll() {
    const target = Number(document.getElementById('roll-target')?.value) || 50;
    const mod = Number(document.getElementById('roll-mod')?.value) || 0;
    const ctx = this.lastRollContext || { label: 'Teste d%', malfunction: 101, damageFormula: '' };
    this.performD100Roll({ ...ctx, target, mod });
  }

  performD100Roll({ label, target, mod = 0, malfunction = 101, damageFormula = '', isMelee = false, aimMode = 'normal' }) {
    const char = this.getCurrentChar();
    const d = char ? this.calculateDerived(char) : { critThreshold: 1, meleeBonusNum: 0 };

    const units = Math.floor(Math.random() * 10);
    const tensCount = Math.abs(mod) + 1;
    const tensRolls = [];
    for (let i = 0; i < tensCount; i++) tensRolls.push(Math.floor(Math.random() * 10) * 10);

    const computeD100 = (t, u) => (t === 0 && u === 0 ? 100 : t + u);
    const candidates = tensRolls.map((t) => computeD100(t, units));

    let finalRoll = candidates[0];
    if (mod > 0) finalRoll = Math.min(...candidates);
    if (mod < 0) finalRoll = Math.max(...candidates);

    const critFailThreshold = target >= 50 ? 100 : 96;
    const halfTarget = Math.floor(target / 2);
    const fifthTarget = Math.floor(target / 5);

    let outcome = '';
    let tier = 'fail';
    let color = 'var(--primary)';
    let allowLuck = false;

    if (finalRoll >= malfunction) {
      outcome = '⚠️ FALHA MECÂNICA / TRAVAMENTO DA ARMA! (Sem gasto de Sorte)';
      tier = 'malf';
      color = 'var(--danger)';
    } else if (finalRoll <= d.critThreshold) {
      outcome = `🌟 SUCESSO CRÍTICO (≤ ${String(d.critThreshold).padStart(2, '0')})! Dano máximo + ignora TODA a RD!`;
      tier = 'crit';
    } else if (malfunction > 100 && finalRoll >= critFailThreshold) {
      outcome = '💀 FALHA CRÍTICA! Desastre narrativo/mecânico (Sem Sorte).';
      tier = 'fumble';
      color = 'var(--danger)';
    } else if (finalRoll <= fifthTarget) {
      outcome = '🔥 SUCESSO EXTREMO (≤ 1/5)! Dano máximo + ignora METADE da RD!';
      tier = 'extreme';
    } else if (finalRoll <= halfTarget) {
      outcome = '✨ SUCESSO ÓTIMO (≤ 1/2)! Acerta membros / tarefa complexa!';
      tier = 'hard';
      allowLuck = true;
    } else if (finalRoll <= target) {
      outcome = '✔️ SUCESSO REGULAR!';
      tier = 'regular';
      allowLuck = true;
    } else {
      outcome = `❌ FALHA (Faltaram ${finalRoll - target} pontos).`;
      tier = 'fail';
      color = 'var(--amber)';
      allowLuck = true;
    }

    // Botões de Sorte (v3: Falha->Regular OU elevar grau Regular->Ótimo / Ótimo->Extremo)
    const luckButtons = [];
    if (allowLuck && char) {
      if (tier === 'fail' && char.luck >= (finalRoll - target)) {
        const cost = finalRoll - target;
        luckButtons.push(`<button class="btn btn-outline btn-sm" onclick="App.spendLuckForRoll(${cost}, 'Sucesso Regular')">🍀 -${cost} Sorte → Regular</button>`);
      }
      if ((tier === 'fail' || tier === 'regular') && halfTarget > 0 && finalRoll > halfTarget && char.luck >= (finalRoll - halfTarget)) {
        const cost = finalRoll - halfTarget;
        luckButtons.push(`<button class="btn btn-outline btn-sm" onclick="App.spendLuckForRoll(${cost}, 'Sucesso Ótimo')">🍀 -${cost} Sorte → Ótimo</button>`);
      }
      if ((tier === 'fail' || tier === 'regular' || tier === 'hard') && fifthTarget > 0 && finalRoll > fifthTarget && char.luck >= (finalRoll - fifthTarget)) {
        const cost = finalRoll - fifthTarget;
        luckButtons.push(`<button class="btn btn-outline btn-sm" onclick="App.spendLuckForRoll(${cost}, 'Sucesso Extremo')">🍀 -${cost} Sorte → Extremo</button>`);
      }
    }

    // Botão de Dano Integrado
    const isHit = ['regular', 'hard', 'extreme', 'crit'].includes(tier);
    const isMaxDmg = tier === 'extreme' || tier === 'crit';
    let dmgBlock = '';
    if (damageFormula) {
      this._pendingDamage = { formula: damageFormula, isMelee, isMaxDmg, tier, aimMode };
      dmgBlock = `
        <div style="margin-top:10px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="btn ${isHit ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.rollWeaponDamage()">💥 Rolar Dano (${this.escape(damageFormula)})</button>
          <span id="damage-output" class="small"></span>
        </div>
      `;
    }

    // Histórico da sessão
    this.rollHistory.unshift(`${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} — ${label}: ${String(finalRoll).padStart(2, '0')}/${target}% (${tier.toUpperCase()})`);
    if (this.rollHistory.length > 8) this.rollHistory.pop();

    const out = document.getElementById('roll-output');
    if (out) {
      out.innerHTML = `
        <div class="roll-result-box" style="border-color:${color};">
          <div style="font-size:1.7rem; font-weight:900; color:${color};">Resultado: ${String(finalRoll).padStart(2, '0')} <span class="small muted">(Alvo ${target}%)</span></div>
          ${tensRolls.length > 1 ? `<div class="muted small">Dezenas roladas: [${candidates.join(', ')}] (unidade ${units})</div>` : ''}
          <div style="margin-top:6px; font-weight:bold; color:${color};">${outcome}</div>
          ${dmgBlock}
          ${luckButtons.length ? `<div class="btn-group" style="margin-top:10px;">${luckButtons.join('')}</div>` : ''}
        </div>
        <div class="roll-history-list">
          <strong class="muted">Últimas rolagens:</strong>
          ${this.rollHistory.slice(0, 5).map((h) => `<div class="muted">${this.escape(h)}</div>`).join('')}
        </div>
      `;
    }
  }

  rollWeaponDamage() {
    const p = this._pendingDamage;
    if (!p) return;
    const char = this.getCurrentChar();
    const d = char ? this.calculateDerived(char) : { meleeBonusNum: 0 };

    const baseDice = p.formula.replace(/\+\s*Bônus\s*S/i, '').trim();
    const rolled = this.rollDiceFormula(baseDice);
    let total = p.isMaxDmg ? rolled.max : rolled.total;
    const extras = [];

    if (p.isMelee && d.meleeBonusNum > 0) {
      total += d.meleeBonusNum;
      extras.push(`+${d.meleeBonusNum} Força`);
    }
    if (char && char.perks.some((pk) => pk.id === 'bagunca_sangrenta')) {
      total += 2;
      extras.push('+2 Bloody Mess');
    }
    if (char && this.hasActiveChem(char, 'psycho')) {
      total += 2;
      extras.push('+2 Psycho');
    }
    if (p.aimMode === 'head') {
      total += 2;
      extras.push('+2 Cabeça');
    }

    const rdNote = p.tier === 'crit' ? ' • Ignora TODA a RD' : p.tier === 'extreme' ? ' • Ignora 1/2 RD' : ' • Mín. 1 PV após RD';
    const el = document.getElementById('damage-output');
    if (el) {
      el.innerHTML = `<strong style="color:var(--primary); font-size:1.05rem;">${total} de dano</strong> <span class="muted">(${p.isMaxDmg ? 'MÁX ' + rolled.max : rolled.detail}${extras.length ? ' ' + extras.join(' ') : ''}${rdNote})</span>`;
    }
  }

  async spendLuckForRoll(cost, targetLabel) {
    const char = this.getCurrentChar();
    if (!char || char.luck < cost) return;
    char.luck -= cost;
    await this.persistCharacter(char);
    this.renderSheet();
    this.forceCloseModal();
    this.toast(`🍀 Gastou ${cost} de Sorte → ${targetLabel}!`);
  }

  /* ==================== CATÁLOGOS COM BUSCA E VALIDAÇÃO ==================== */
  openCatalogModal(type) {
    this.activeCatalogType = type;
    this.catalogSearch = '';
    this.catalogOnlyEligible = false;

    const titles = {
      weapons: 'Catálogo de Armas (Cap. 05 — v3)',
      armors: 'Catálogo de Armaduras (Cap. 05)',
      items: 'Chems, Suprimentos Médicos & Munição',
      perks: 'Catálogo Completo de Perks (Cap. 06 — v3)'
    };

    this.showModal(titles[type] || 'Catálogo', `
      <div class="catalog-toolbar">
        <input id="catalog-search-input" type="text" placeholder="Buscar por nome, efeito ou categoria..." style="flex:1; min-width:180px;" oninput="App.filterCatalog(this.value)" />
        ${type === 'perks' ? `
          <label class="small" style="display:flex; align-items:center; gap:6px; cursor:pointer;">
            <input type="checkbox" id="catalog-eligible-only" onchange="App.toggleEligibleFilter(this.checked)" />
            <span>Apenas elegíveis</span>
          </label>
        ` : ''}
      </div>
      <div id="catalog-results"></div>
    `);
    this.renderCatalogResults();
  }

  filterCatalog(query) {
    this.catalogSearch = query.toLowerCase();
    this.renderCatalogResults();
  }

  toggleEligibleFilter(checked) {
    this.catalogOnlyEligible = checked;
    this.renderCatalogResults();
  }

  renderCatalogResults() {
    const type = this.activeCatalogType;
    const q = this.catalogSearch;
    const container = document.getElementById('catalog-results');
    if (!container) return;

    if (type === 'weapons') {
      const list = WEAPONS_CATALOG.filter((w) => !q || `${w.name} ${w.special} ${w.damage}`.toLowerCase().includes(q));
      container.innerHTML = list.map((w) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${this.escape(w.name)}</strong> <span class="badge">${w.ap} PA | ${this.escape(w.damage)}</span>
            <p class="muted small">${this.escape(w.special)} • ${w.weight} kg • ${w.caps} Caps</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.addCatalogWeapon('${w.id}')">+ Equipar</button>
        </div>
      `).join('') || `<p class="muted">Nenhuma arma encontrada.</p>`;
    } else if (type === 'armors') {
      const list = ARMORS_CATALOG.filter((a) => !q || `${a.name} ${a.special}`.toLowerCase().includes(q));
      container.innerHTML = list.map((a) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${this.escape(a.name)}</strong> <span class="badge">RD ${a.dr}</span>
            <p class="muted small">${this.escape(a.special)} • ${a.weight} kg • ${a.caps} Caps</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.equipCatalogArmor('${a.id}')">Vestir</button>
        </div>
      `).join('') || `<p class="muted">Nenhuma armadura encontrada.</p>`;
    } else if (type === 'items') {
      const list = ITEMS_CATALOG.filter((it) => !q || `${it.name} ${it.effect}`.toLowerCase().includes(q));
      container.innerHTML = list.map((it) => `
        <div class="item-row" style="margin-bottom:8px;">
          <div>
            <strong>${this.escape(it.name)}</strong> <span class="badge">${this.escape(it.ap)} | ${it.weight} kg</span>
            <p class="muted small">${this.escape(it.effect)} (${it.caps} Caps)</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.addCatalogItem('${it.id}')">+ Pegar</button>
        </div>
      `).join('') || `<p class="muted">Nenhum item encontrado.</p>`;
    } else if (type === 'perks') {
      const char = this.getCurrentChar();
      const d = char ? this.calculateDerived(char) : null;
      const list = PERKS_CATALOG.filter((pk) => {
        if (q && !`${pk.name} ${pk.category} ${pk.req} ${pk.effect}`.toLowerCase().includes(q)) return false;
        if (this.catalogOnlyEligible && char && d) {
          return this.checkPerkEligibility(char, pk, d).eligible;
        }
        return true;
      });

      container.innerHTML = list.map((pk) => {
        const status = (char && d) ? this.checkPerkEligibility(char, pk, d) : { eligible: true, reason: '', maxed: false };
        return `
          <div class="item-row ${!status.eligible ? 'locked' : ''}" style="margin-bottom:8px;">
            <div>
              <strong>${this.escape(pk.name)}</strong>
              <span class="badge">${this.escape(pk.req)}</span>
              ${!status.eligible ? `<span class="badge badge-amber">${this.escape(status.reason)}</span>` : ''}
              <p class="muted small">${this.escape(pk.effect)}</p>
            </div>
            <button class="btn ${status.eligible ? 'btn-primary' : 'btn-outline'} btn-sm" ${status.maxed ? 'disabled' : ''} onclick="App.addCatalogPerk('${pk.id}')">${status.maxed ? 'Máx.' : '+ Adquirir'}</button>
          </div>
        `;
      }).join('') || `<p class="muted">Nenhum Perk encontrado.</p>`;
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
    const d = this.calculateDerived(char);
    const status = this.checkPerkEligibility(char, pk, d);
    if (status.maxed) {
      this.toast(`Você já atingiu o limite de ${pk.name}.`);
      return;
    }
    char.perks.push({ ...pk });
    // Efeito imediato de Quase Perfeito
    if (pk.id === 'quase_perfeito') {
      Object.keys(char.special).forEach((k) => {
        if (char.special[k] < 70) char.special[k] = 70;
      });
    }
    await this.persistCharacter(char);
    this.renderSheet();
    this.renderCatalogResults();
    this.toast(status.eligible ? `Perk ${pk.name} adquirido!` : `Perk ${pk.name} adicionado (aviso: ${status.reason}).`);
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
    this.showModal('Manual de Sobrevivência Vault-Tec (v3.0)', RULES_GUIDE_SECTIONS.map((sec) => `
      <div class="panel" style="margin-bottom:10px;">
        <h4 style="color:var(--primary); font-family:var(--font-mono); margin-bottom:6px;">${sec.title}</h4>
        <div class="small">${sec.content}</div>
      </div>
    `).join(''));
  }

  /* ==================== MODO MESTRE (BESTIÁRIO & INICIATIVA) ==================== */
  loadGMCombat() {
    try {
      return JSON.parse(localStorage.getItem(GM_COMBAT_KEY)) || { round: 1, combatants: [] };
    } catch {
      return { round: 1, combatants: [] };
    }
  }

  saveGMCombat() {
    localStorage.setItem(GM_COMBAT_KEY, JSON.stringify(this.gmCombat));
  }

  renderGMView() {
    // 1. Rastreador de Iniciativa
    document.getElementById('gm-combat-round').textContent = `Rodada ${this.gmCombat.round} • Ordenado por Agilidade (desempate: Percepção > Jogadores)`;
    const sorted = [...this.gmCombat.combatants].sort((a, b) => {
      if (b.agi !== a.agi) return b.agi - a.agi;
      if (b.per !== a.per) return b.per - a.per;
      return (b.isPlayer ? 1 : 0) - (a.isPlayer ? 1 : 0);
    });
    this.gmCombat.combatants = sorted;

    const combatList = document.getElementById('gm-combat-list');
    if (sorted.length === 0) {
      combatList.innerHTML = `<p class="muted small">Nenhum combatente ainda. Importe suas fichas ou adicione criaturas do Bestiário ao lado.</p>`;
    } else {
      combatList.innerHTML = sorted.map((c, idx) => `
        <div class="item-row" style="${c.hp <= 0 ? 'opacity:0.5; border-color:var(--danger);' : ''}">
          <div>
            <strong>${c.isPlayer ? '🟢' : '🔴'} ${this.escape(c.name)}</strong>
            <span class="badge">AGI ${c.agi}</span>
            <span class="badge">RD ${c.dr}</span>
            <span class="badge">PA ${c.ap}/${c.apMax}</span>
            ${c.notes ? `<p class="muted small" style="margin-top:3px;">${this.escape(c.notes)}</p>` : ''}
          </div>
          <div class="btn-group">
            <span class="badge ${c.hp <= 0 ? 'badge-danger' : ''}">PV ${c.hp}/${c.hpMax}</span>
            <button class="btn-mini" onclick="App.adjustCombatantHP(${idx}, -5)">-5</button>
            <button class="btn-mini" onclick="App.adjustCombatantHP(${idx}, -1)">-1</button>
            <button class="btn-mini" onclick="App.adjustCombatantHP(${idx}, 1)">+1</button>
            ${!c.isPlayer ? `<button class="btn btn-outline btn-sm" onclick="App.rollBestiaryAttack(${idx})">🎲 ${c.attackSkill}%</button>` : ''}
            <button class="btn btn-danger btn-sm" onclick="App.removeCombatant(${idx})">✕</button>
          </div>
        </div>
      `).join('');
    }

    // 2. Bestiário Pesquisável
    const cat = document.getElementById('gm-bestiary-cat')?.value || 'ALL';
    const q = (document.getElementById('gm-bestiary-search')?.value || '').toLowerCase();
    const filtered = BESTIARY_CATALOG.filter((b) => {
      if (cat !== 'ALL' && b.category !== cat) return false;
      if (q && !`${b.name} ${b.level} ${b.notes}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('gm-bestiary-list').innerHTML = filtered.map((b) => `
      <div class="item-row">
        <div style="flex:1;">
          <strong>${this.escape(b.name)}</strong>
          <span class="badge">${this.escape(b.level)}</span>
          <span class="badge">PV ${b.hp} | RD ${b.dr} | ${b.ap} PA</span>
          <p class="muted small" style="margin-top:3px;">S:${b.stats.S} P:${b.stats.P} E:${b.stats.E} C:${b.stats.C} I:${b.stats.I} A:${b.stats.A}</p>
          <p class="muted small">${this.escape(b.notes)}</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="App.addEnemyToCombat('${b.id}')">+ Combate</button>
      </div>
    `).join('') || `<p class="muted small">Nenhuma criatura encontrada.</p>`;
  }

  addPlayersToCombat() {
    let added = 0;
    this.characters.forEach((ch) => {
      if (this.gmCombat.combatants.some((x) => x.sourceId === ch.id)) return;
      const d = this.calculateDerived(ch);
      this.gmCombat.combatants.push({
        uid: 'pl_' + ch.id,
        sourceId: ch.id,
        name: ch.name,
        isPlayer: true,
        agi: d.eff.A,
        per: d.eff.P,
        hp: ch.hp,
        hpMax: d.hpMax,
        dr: d.dr,
        ap: ch.ap,
        apMax: d.apMax,
        notes: ''
      });
      added++;
    });
    this.saveGMCombat();
    this.renderGMView();
    this.toast(added ? `${added} sobrevivente(s) importado(s) para o combate!` : 'Todas as fichas já estão no combate.');
  }

  addEnemyToCombat(bestiaryId) {
    const b = BESTIARY_CATALOG.find((x) => x.id === bestiaryId);
    if (!b) return;
    const sameCount = this.gmCombat.combatants.filter((x) => x.sourceId === b.id).length;
    this.gmCombat.combatants.push({
      uid: 'en_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      sourceId: b.id,
      name: sameCount > 0 ? `${b.name} #${sameCount + 1}` : b.name,
      isPlayer: false,
      agi: b.stats.A,
      per: b.stats.P,
      hp: b.hp,
      hpMax: b.hp,
      dr: b.dr,
      ap: b.ap,
      apMax: b.ap,
      attackSkill: b.attackSkill,
      damage: b.damage,
      notes: b.notes
    });
    this.saveGMCombat();
    this.renderGMView();
    this.toast(`${b.name} adicionado ao combate!`);
  }

  adjustCombatantHP(idx, delta) {
    const c = this.gmCombat.combatants[idx];
    if (!c) return;
    c.hp = Math.max(0, Math.min(c.hpMax, c.hp + delta));
    this.saveGMCombat();
    this.renderGMView();
  }

  removeCombatant(idx) {
    this.gmCombat.combatants.splice(idx, 1);
    this.saveGMCombat();
    this.renderGMView();
  }

  nextCombatRound() {
    this.gmCombat.round++;
    this.gmCombat.combatants.forEach((c) => { c.ap = c.apMax; });
    this.saveGMCombat();
    this.renderGMView();
    this.toast(`Rodada ${this.gmCombat.round} iniciada!`);
  }

  clearCombatTracker() {
    this.gmCombat = { round: 1, combatants: [] };
    this.saveGMCombat();
    this.renderGMView();
    this.toast('Rastreador de combate limpo.');
  }

  rollBestiaryAttack(idx) {
    const c = this.gmCombat.combatants[idx];
    if (!c) return;
    this.openDiceRoller(`Ataque: ${c.name}`, c.attackSkill || 50, 101, c.damage || '1d6');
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
        await this.persistCharacter(this.normalizeCharacter(parsed));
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
