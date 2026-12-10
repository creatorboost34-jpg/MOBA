// ============================================================================
// shop.js — V9 : Boutique d'Objets (AD, Armure, Résistance Magique, Crit, Vol de vie)
// ============================================================================
const SHOP_ITEMS = [
  { id: 'boots', name: 'Bottes de Vent', icon: '👢', price: 250, desc: '+2.4 Vitesse & +10 Armure', stats: { speed: 2.4, physDef: 10 } },
  { id: 'blade', name: 'Lame d\'Éther', icon: '🗡️', price: 320, desc: '+24 Dégâts Physiques', stats: { ad: 24 } },
  { id: 'bow', name: 'Arc de Convergence', icon: '🏹', price: 450, desc: '+25% Vit. d\'attaque', stats: { aspd: 0.25 } },
  { id: 'vamp', name: 'Sceptre de Sève', icon: '🌿', price: 500, desc: '+15% Vol de vie & +180 PV', stats: { lifesteal: 0.15, hp: 180 } },
  { id: 'crit', name: 'Cœur de Fracture', icon: '💎', price: 680, desc: '+45 Dégâts & +25% Critique', stats: { ad: 45, crit: 0.25 } },
  { id: 'aegis', name: 'Égide de Solis', icon: '🛡️', price: 620, desc: '+360 PV, +35 Armure & +30 RM', stats: { hp: 360, physDef: 35, magicDef: 30 } }
];

function initShop(hero, onBuyCallback) {
  const modal = document.getElementById('shop-modal');
  const grid = document.getElementById('shop-grid');
  const invSlots = document.getElementById('shop-inv-slots');
  const goldDisplay = document.getElementById('shop-gold-display');
  const quickBtn = document.getElementById('btn-quick-buy');

  function buyItem(item) {
    if (hero.gold < item.price || hero.items.length >= 6) return;
    hero.gold -= item.price;
    hero.items.push(item);

    if (item.stats.ad) hero.atkDmg += item.stats.ad;
    if (item.stats.speed) hero.speed += item.stats.speed;
    if (item.stats.aspd) hero.atkInterval = Math.max(0.18, hero.atkInterval * (1 - item.stats.aspd));
    if (item.stats.hp) { hero.maxHp += item.stats.hp; hero.hp += item.stats.hp; }
    if (item.stats.physDef) hero.physDef += item.stats.physDef;
    if (item.stats.magicDef) hero.magicDef += item.stats.magicDef;
    if (item.stats.lifesteal) hero.lifesteal += item.stats.lifesteal;
    if (item.stats.crit) hero.critChance = Math.min(0.85, hero.critChance + item.stats.crit);

    SoundFX.buy();
    onBuyCallback(item);
    refreshShopUI();
  }

  function refreshShopUI() {
    document.getElementById('gold-pill').textContent = `🪙 ${hero.gold}`;
    goldDisplay.textContent = `🪙 ${hero.gold} Or`;
    document.getElementById('hero-stats-mini').textContent = `AD ${Math.round(hero.atkDmg)} • DEF ${Math.round(hero.physDef)}`;

    invSlots.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      slot.textContent = hero.items[i] ? hero.items[i].icon : '';
      invSlots.appendChild(slot);
    }

    grid.innerHTML = '';
    for (const item of SHOP_ITEMS) {
      const canBuy = hero.gold >= item.price && hero.items.length < 6;
      const card = document.createElement('div');
      card.className = `shop-item ${canBuy ? 'affordable' : ''}`;
      card.innerHTML = `
        <div class="shop-item-top"><span>${item.icon} ${item.name}</span></div>
        <div class="shop-item-desc">${item.desc}</div>
        <div class="shop-item-price">🪙 ${item.price}</div>
      `;
      card.addEventListener('click', () => buyItem(item));
      grid.appendChild(card);
    }

    const nextItem = SHOP_ITEMS.find(it => hero.gold >= it.price && !hero.items.includes(it));
    if (nextItem && hero.items.length < 6) {
      quickBtn.classList.remove('hidden');
      document.getElementById('qb-icon').textContent = nextItem.icon;
      document.getElementById('qb-name').textContent = nextItem.name;
      document.getElementById('qb-price').textContent = `${nextItem.price} 🪙`;
      quickBtn.onclick = () => buyItem(nextItem);
    } else {
      quickBtn.classList.add('hidden');
    }
  }

  document.getElementById('btn-shop-open').addEventListener('click', () => { refreshShopUI(); modal.classList.remove('hidden'); });
  document.getElementById('btn-shop-close').addEventListener('click', () => modal.classList.add('hidden'));
  refreshShopUI();
  return { refreshShopUI };
}
