// Inventory, Character Sheet & Merchant Shop UI for Undead Horde
import { soundFX } from '../audio/SoundFX.js';

export class InventoryUI {
  constructor(player, hordeSystem) {
    this.player = player;
    this.hordeSystem = hordeSystem;
    this.isOpen = false;
    this.createModal();
  }

  createModal() {
    const modal = document.createElement('div');
    modal.id = 'inventory-modal';
    modal.className = 'modal-backdrop hidden';
    modal.innerHTML = `
      <div class="modal-window">
        <div class="modal-header">
          <h3>💀 NECROMANCER'S GRIMOIRE & STATS</h3>
          <button id="btn-close-inventory" class="modal-close-btn">✕</button>
        </div>

        <div class="modal-tabs">
          <button class="modal-tab active" data-tab="stats">Character Stats & Skills</button>
          <button class="modal-tab" data-tab="gear">Equipped Gear</button>
          <button class="modal-tab" data-tab="shop">Crypt Merchant</button>
        </div>

        <!-- TAB 1: STATS & SKILL POINTS -->
        <div id="tab-content-stats" class="tab-pane">
          <div class="points-banner">
            <span>Skill Points Available:</span>
            <strong id="stat-points-avail" class="gold-text">0</strong>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-info">
                <strong>Command Mastery (Rank <span id="val-rank-command">0</span>)</strong>
                <p>Increases max horde capacity by +2 units per rank.</p>
              </div>
              <button class="btn-upgrade-stat" data-stat="commandMastery">+ UPGRADE</button>
            </div>

            <div class="stat-card">
              <div class="stat-info">
                <strong>Necromancy (Rank <span id="val-rank-necro">0</span>)</strong>
                <p>Increases Death Bolt and Corpse Explosion damage by +15% per rank.</p>
              </div>
              <button class="btn-upgrade-stat" data-stat="necromancy">+ UPGRADE</button>
            </div>

            <div class="stat-card">
              <div class="stat-info">
                <strong>Undead Might (Rank <span id="val-rank-might">0</span>)</strong>
                <p>Increases Minion health by +20% and attack damage by +10%.</p>
              </div>
              <button class="btn-upgrade-stat" data-stat="undeadMight">+ UPGRADE</button>
            </div>

            <div class="stat-card">
              <div class="stat-info">
                <strong>Dread Lord (Rank <span id="val-rank-dread">0</span>)</strong>
                <p>Increases Necromancer Max HP by +30 and Melee Strike by +6.</p>
              </div>
              <button class="btn-upgrade-stat" data-stat="dreadLord">+ UPGRADE</button>
            </div>
          </div>

          <div class="stats-summary">
            <h4>Current Combat Attributes:</h4>
            <div class="summary-grid">
              <div>Max Health: <span id="sum-hp">200</span></div>
              <div>Max Mana: <span id="sum-mana">100</span></div>
              <div>Melee Damage: <span id="sum-melee">25</span></div>
              <div>Spell Damage: <span id="sum-spell">45</span></div>
              <div>Horde Cap: <span id="sum-horde" class="green-text">8</span></div>
              <div>Move Speed: <span id="sum-speed">6.8</span></div>
            </div>
          </div>
        </div>

        <!-- TAB 2: EQUIPPED GEAR -->
        <div id="tab-content-gear" class="tab-pane hidden">
          <div class="gear-slots">
            <div class="gear-slot">
              <div class="slot-title">⚔️ PRIMARY WEAPON</div>
              <div id="gear-weapon-name" class="gear-name">Apprentice Bone Staff</div>
              <div id="gear-weapon-desc" class="gear-desc">+25 Melee Strike • Basic Casting</div>
            </div>
            <div class="gear-slot">
              <div class="slot-title">📖 GRIMOIRE / TOME</div>
              <div id="gear-tome-name" class="gear-name">Tome of Reanimation</div>
              <div id="gear-tome-desc" class="gear-desc">+10 Spell Power • +2.0 Mana Regen</div>
            </div>
            <div class="gear-slot">
              <div class="slot-title">💍 RELIC RING</div>
              <div id="gear-ring-name" class="gear-name">Bone Ring</div>
              <div id="gear-ring-desc" class="gear-desc">+2 Horde Command Capacity</div>
            </div>
          </div>
        </div>

        <!-- TAB 3: MERCHANT SHOP -->
        <div id="tab-content-shop" class="tab-pane hidden">
          <div class="shop-notice">Spend your conquered gold to equip legendary relics!</div>
          <div class="shop-grid">
            <div class="shop-item">
              <div>
                <strong>Reaper's Death Scythe</strong>
                <p>+45 Melee Damage • Wide Cleave Arc</p>
              </div>
              <button class="btn-buy-shop" data-item="scythe" data-cost="50">BUY (50 🪙)</button>
            </div>

            <div class="shop-item">
              <div>
                <strong>Grimoire of Pestilence</strong>
                <p>+35 Spell Damage • Rapid Mana Siphon</p>
              </div>
              <button class="btn-buy-shop" data-item="grimoire" data-cost="60">BUY (60 🪙)</button>
            </div>

            <div class="shop-item">
              <div>
                <strong>Ring of the Lich King</strong>
                <p>+5 Horde Command Cap • Minion Fortitude</p>
              </div>
              <button class="btn-buy-shop" data-item="ring" data-cost="80">BUY (80 🪙)</button>
            </div>

            <div class="shop-item">
              <div>
                <strong>Horn of the Dread Legion</strong>
                <p>Instantly summon 3 Skeleton Warriors to your side</p>
              </div>
              <button class="btn-buy-shop" data-item="horn" data-cost="35">BUY (35 🪙)</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.bindEvents(modal);
  }

  bindEvents(modal) {
    const closeBtn = modal.querySelector('#btn-close-inventory');
    closeBtn.onclick = () => this.toggle(false);

    // Tab buttons
    modal.querySelectorAll('.modal-tab').forEach(btn => {
      btn.onclick = () => {
        modal.querySelectorAll('.modal-tab').forEach(b => b.classList.remove('active'));
        modal.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        modal.querySelector(`#tab-content-${tab}`).classList.remove('hidden');
      };
    });

    // Stat Upgrade Buttons
    modal.querySelectorAll('.btn-upgrade-stat').forEach(btn => {
      btn.onclick = () => {
        const stat = btn.dataset.stat;
        if (this.player.statPoints > 0) {
          this.player.statPoints--;
          this.player[stat]++;
          this.player.recalculateStats();
          soundFX.playGold();
          this.refreshUI();
        } else {
          alert('No skill points available! Level up by defeating enemies and conquering settlements.');
        }
      };
    });

    // Shop purchase buttons
    modal.querySelectorAll('.btn-buy-shop').forEach(btn => {
      btn.onclick = () => {
        const cost = parseInt(btn.dataset.cost, 10);
        const item = btn.dataset.item;
        if (this.player.gold >= cost) {
          this.player.gold -= cost;
          soundFX.playGold();

          if (item === 'scythe') {
            this.player.equipment.weapon = { name: "Reaper's Death Scythe", damage: 45, rarity: 'epic' };
          } else if (item === 'grimoire') {
            this.player.equipment.tome = { name: "Grimoire of Pestilence", spellPower: 35, rarity: 'epic' };
          } else if (item === 'ring') {
            this.player.equipment.ring = { name: "Ring of the Lich King", commandBonus: 5, rarity: 'legendary' };
          } else if (item === 'horn') {
            // Summon 3 skeleton warriors
            for (let i = 0; i < 3; i++) {
              if (this.hordeSystem.getCurrentCommandCost() < this.player.commandCap) {
                const angle = Math.random() * Math.PI * 2;
                const dist = Math.random() * 2 + 1.5;
                const m = new (this.hordeSystem.minions[0]?.constructor || Object)('skeleton',
                  this.player.position.x + Math.cos(angle) * dist,
                  this.player.position.z + Math.sin(angle) * dist
                );
                this.hordeSystem.scene.add(m.mesh);
                this.hordeSystem.minions.push(m);
              }
            }
          }

          this.player.recalculateStats();
          alert(`Purchased ${btn.parentElement.querySelector('strong').textContent}!`);
          this.refreshUI();
        } else {
          alert('Not enough Gold! Destroy buildings and defeat human foes to gather gold.');
        }
      };
    });

    // Button to open from HUD
    const hudBtn = document.getElementById('btn-open-inventory');
    if (hudBtn) {
      hudBtn.onclick = () => this.toggle();
    }
  }

  toggle(forceState) {
    this.isOpen = forceState !== undefined ? forceState : !this.isOpen;
    const modal = document.getElementById('inventory-modal');
    if (!modal) return;
    if (this.isOpen) {
      modal.classList.remove('hidden');
      this.refreshUI();
    } else {
      modal.classList.add('hidden');
    }
  }

  refreshUI() {
    const modal = document.getElementById('inventory-modal');
    if (!modal) return;

    modal.querySelector('#stat-points-avail').textContent = `${this.player.statPoints}`;
    modal.querySelector('#val-rank-command').textContent = `${this.player.commandMastery}`;
    modal.querySelector('#val-rank-necro').textContent = `${this.player.necromancy}`;
    modal.querySelector('#val-rank-might').textContent = `${this.player.undeadMight}`;
    modal.querySelector('#val-rank-dread').textContent = `${this.player.dreadLord}`;

    modal.querySelector('#sum-hp').textContent = `${this.player.maxHp}`;
    modal.querySelector('#sum-mana').textContent = `${this.player.maxMana}`;
    modal.querySelector('#sum-melee').textContent = `${this.player.meleeDamage}`;
    modal.querySelector('#sum-spell').textContent = `${this.player.spellDamage}`;
    modal.querySelector('#sum-horde').textContent = `${this.player.commandCap}`;
    modal.querySelector('#sum-speed').textContent = `${this.player.speed}`;

    if (this.player.equipment.weapon) {
      modal.querySelector('#gear-weapon-name').textContent = this.player.equipment.weapon.name;
      modal.querySelector('#gear-weapon-desc').textContent = `+${this.player.equipment.weapon.damage} Melee Strike`;
    }
    if (this.player.equipment.tome) {
      modal.querySelector('#gear-tome-name').textContent = this.player.equipment.tome.name;
      modal.querySelector('#gear-tome-desc').textContent = `+${this.player.equipment.tome.spellPower} Spell Power`;
    }
    if (this.player.equipment.ring) {
      modal.querySelector('#gear-ring-name').textContent = this.player.equipment.ring.name;
      modal.querySelector('#gear-ring-desc').textContent = `+${this.player.equipment.ring.commandBonus} Horde Capacity`;
    }
  }
}
