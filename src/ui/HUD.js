// HUD and UI Overlay Controller for Undead Horde
export class HUD {
  constructor() {
    this.createElements();
  }

  createElements() {
    // Inject HUD HTML into DOM
    const hudContainer = document.createElement('div');
    hudContainer.id = 'game-hud';
    hudContainer.innerHTML = `
      <!-- Top Left: Health & Mana Orbs + Level & XP -->
      <div class="hud-top-left">
        <div class="orbs-container">
          <!-- Health Orb -->
          <div class="orb health-orb">
            <div id="orb-health-fill" class="orb-fill"></div>
            <div class="orb-glare"></div>
            <span id="text-health-val" class="orb-text">200 / 200</span>
          </div>
          <!-- Mana Orb -->
          <div class="orb mana-orb">
            <div id="orb-mana-fill" class="orb-fill"></div>
            <div class="orb-glare"></div>
            <span id="text-mana-val" class="orb-text">100 / 100</span>
          </div>
        </div>

        <div class="player-meta">
          <div class="level-badge">LV <span id="hud-level-val">1</span></div>
          <div class="xp-bar-wrap">
            <div id="hud-xp-fill" class="xp-bar-fill"></div>
            <span id="hud-xp-text" class="xp-text">0 / 100 XP</span>
          </div>
        </div>
      </div>

      <!-- Top Center: Zone Banner & Objective -->
      <div class="hud-top-center">
        <h2 id="hud-zone-title" class="zone-title">The Undead Crypt</h2>
        <p id="hud-zone-goal" class="zone-goal">Raise starter minions at the pit or step through the portal.</p>
      </div>

      <!-- Top Right: Horde Cap, Gold, Sound & Controls -->
      <div class="hud-top-right">
        <div class="stat-pill horde-pill">
          <span class="icon">💀</span>
          <span class="label">HORDE:</span>
          <span id="hud-horde-val" class="val">0 / 8</span>
        </div>
        <div class="stat-pill gold-pill">
          <span class="icon">🪙</span>
          <span id="hud-gold-val" class="val">50</span>
        </div>
        <button id="btn-toggle-sound" class="hud-btn" title="Toggle Sound">🔊</button>
        <button id="btn-open-inventory" class="hud-btn highlight" title="Open Character & Stats (I)">📜 STATS [I]</button>
      </div>

      <!-- Boss Health Bar (Hidden by default) -->
      <div id="boss-health-container" class="boss-health-bar hidden">
        <div class="boss-title">⚔️ THE HIGH PALADIN — LORD OF LIGHT ⚔️</div>
        <div class="boss-bar-bg">
          <div id="boss-health-fill" class="boss-bar-fill"></div>
          <span id="boss-health-text" class="boss-bar-text">1600 / 1600 HP</span>
        </div>
      </div>

      <!-- Bottom Center: Action Bar -->
      <div class="hud-action-bar">
        <div class="action-slot" data-key="LMB">
          <div class="action-icon">⚔️</div>
          <div class="action-label">Strike [LMB]</div>
        </div>
        <div id="slot-death-bolt" class="action-slot" data-key="Q">
          <div class="action-icon">☠️</div>
          <div class="action-label">Death Bolt [Q]</div>
          <div id="cd-overlay-q" class="cooldown-overlay"></div>
        </div>
        <div id="slot-corpse-explosion" class="action-slot" data-key="E">
          <div class="action-icon">💥</div>
          <div class="action-label">Explosion [E]</div>
          <div id="cd-overlay-e" class="cooldown-overlay"></div>
        </div>
        <div id="slot-reanimate" class="action-slot pulse" data-key="R">
          <div class="action-icon">🧟</div>
          <div class="action-label">Raise Dead [R / RMB]</div>
        </div>
        <div class="action-slot" data-key="F">
          <div class="action-icon">🎯</div>
          <div class="action-label">Attack Order [F]</div>
        </div>
        <div class="action-slot" data-key="G">
          <div class="action-icon">🛡️</div>
          <div class="action-label">Rally [G]</div>
        </div>
        <div id="slot-dash" class="action-slot" data-key="Space">
          <div class="action-icon">💨</div>
          <div class="action-label">Dash [Space]</div>
          <div id="cd-overlay-dash" class="cooldown-overlay"></div>
        </div>
        <div class="action-slot crypt-slot" data-key="T">
          <div class="action-icon">🏛️</div>
          <div class="action-label">Crypt Portal [T]</div>
        </div>
      </div>

      <!-- Layer for 3D Floating Combat Text -->
      <div id="floating-combat-text-layer"></div>
    `;

    document.body.appendChild(hudContainer);
  }

  update(player, hordeSystem, currentZoneInfo, boss = null) {
    // Health Orb
    const hpPct = Math.max(0, Math.min(1, player.hp / player.maxHp));
    const hpFill = document.getElementById('orb-health-fill');
    const hpText = document.getElementById('text-health-val');
    if (hpFill) hpFill.style.height = `${hpPct * 100}%`;
    if (hpText) hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;

    // Mana Orb
    const manaPct = Math.max(0, Math.min(1, player.mana / player.maxMana));
    const manaFill = document.getElementById('orb-mana-fill');
    const manaText = document.getElementById('text-mana-val');
    if (manaFill) manaFill.style.height = `${manaPct * 100}%`;
    if (manaText) manaText.textContent = `${Math.ceil(player.mana)} / ${player.maxMana}`;

    // Level & XP
    const xpPct = Math.max(0, Math.min(1, player.xp / player.maxXp));
    const xpFill = document.getElementById('hud-xp-fill');
    const xpText = document.getElementById('hud-xp-text');
    const lvlText = document.getElementById('hud-level-val');
    if (xpFill) xpFill.style.width = `${xpPct * 100}%`;
    if (xpText) xpText.textContent = `${player.xp} / ${player.maxXp} XP`;
    if (lvlText) lvlText.textContent = `${player.level}`;

    // Horde Cap
    const currentCost = hordeSystem.getCurrentCommandCost();
    const hordeText = document.getElementById('hud-horde-val');
    if (hordeText) {
      hordeText.textContent = `${currentCost} / ${player.commandCap}`;
      hordeText.style.color = currentCost >= player.commandCap ? '#ef4444' : '#34d399';
    }

    // Gold
    const goldText = document.getElementById('hud-gold-val');
    if (goldText) goldText.textContent = `${player.gold}`;

    // Zone Title & Goal
    if (currentZoneInfo) {
      const zTitle = document.getElementById('hud-zone-title');
      const zGoal = document.getElementById('hud-zone-goal');
      if (zTitle) zTitle.textContent = currentZoneInfo.zoneName;
      if (zGoal) zGoal.textContent = currentZoneInfo.zoneGoal;
    }

    // Cooldown overlays
    this.updateCooldown('cd-overlay-q', player.cooldowns.ability1, 1.8);
    this.updateCooldown('cd-overlay-e', player.cooldowns.ability2, 2.8);
    this.updateCooldown('cd-overlay-dash', player.cooldowns.dash, 1.4);

    // Boss Bar
    const bossContainer = document.getElementById('boss-health-container');
    if (boss && !boss.isDead) {
      if (bossContainer) {
        bossContainer.classList.remove('hidden');
        const bPct = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
        const bFill = document.getElementById('boss-health-fill');
        const bText = document.getElementById('boss-health-text');
        if (bFill) bFill.style.width = `${bPct * 100}%`;
        if (bText) bText.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp} HP`;
      }
    } else {
      if (bossContainer) bossContainer.classList.add('hidden');
    }
  }

  updateCooldown(elementId, currentCD, maxCD) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (currentCD > 0) {
      el.style.height = `${(currentCD / maxCD) * 100}%`;
      el.textContent = currentCD.toFixed(1);
    } else {
      el.style.height = '0%';
      el.textContent = '';
    }
  }
}
