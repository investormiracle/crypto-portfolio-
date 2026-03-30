// =============================================
// Investor Miracle - Crypto Portfolio
// CoinGecko + Wallet (MetaMask) + UI
// =============================================

const COINGECKO = {
  trending: 'https://api.coingecko.com/api/v3/search/trending',
  global: 'https://api.coingecko.com/api/v3/global',
  simplePrice: (ids) =>
    `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`,
};

const CHAIN_INFO = {
  1: { name: 'Ethereum', symbol: 'ETH', coingeckoId: 'ethereum' },
  5: { name: 'Goerli', symbol: 'ETH', coingeckoId: 'ethereum' },
  11155111: { name: 'Sepolia', symbol: 'ETH', coingeckoId: 'ethereum' },
  137: { name: 'Polygon', symbol: 'POL', coingeckoId: 'matic-network' },
  56: { name: 'BNB Chain', symbol: 'BNB', coingeckoId: 'binancecoin' },
  42161: { name: 'Arbitrum One', symbol: 'ETH', coingeckoId: 'ethereum' },
  8453: { name: 'Base', symbol: 'ETH', coingeckoId: 'ethereum' },
  10: { name: 'Optimism', symbol: 'ETH', coingeckoId: 'ethereum' },
  43114: { name: 'Avalanche', symbol: 'AVAX', coingeckoId: 'avalanche-2' },
  324: { name: 'zkSync Era', symbol: 'ETH', coingeckoId: 'ethereum' },
};

const BORDER_ACCENTS = [
  'border-yellow-500/30',
  'border-cyan-500/30',
  'border-purple-500/30',
  'border-pink-500/30',
  'border-emerald-500/30',
  'border-orange-500/30',
];

document.addEventListener('DOMContentLoaded', () => {
  console.log(
    '%cInvestor Miracle Portfolio — Web3 vibes activated 🔥',
    'color: #a855f7; font-weight: bold; font-size: 14px;'
  );

  initMobileMenu();
  initSmoothScroll();

  if (document.getElementById('coinsGrid')) {
    initTrendingPage();
  }

  if (document.getElementById('homeMarketStats')) {
    initHomeStats();
  }

  if (document.getElementById('btnConnectWallet')) {
    initWallet();
  }

  initVibeLevel();
  addGmGreeting();
});

function formatUsd(n) {
  if (n == null || Number.isNaN(n)) return '—';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  if (n >= 1) return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 6 })}`;
}

function formatCompactUsd(n) {
  if (n == null || Number.isNaN(n)) return '—';
  return formatUsd(n);
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

// ——— Trending (CoinGecko) ———
async function fetchTrendingWithPrices() {
  const trendRes = await fetch(COINGECKO.trending);
  if (!trendRes.ok) throw new Error('Could not load trending coins.');
  const trendJson = await trendRes.json();
  const coins = (trendJson.coins || []).slice(0, 12).map((c) => c.item);
  if (!coins.length) throw new Error('No trending coins returned.');

  const ids = [...new Set(coins.map((c) => c.id))].join(',');
  const priceRes = await fetch(COINGECKO.simplePrice(ids));
  if (!priceRes.ok) throw new Error('Could not load prices.');
  const prices = await priceRes.json();

  return { coins, prices };
}

async function fetchGlobalStats() {
  const res = await fetch(COINGECKO.global);
  if (!res.ok) return null;
  const { data } = await res.json();
  return data;
}

function renderCoinCard(coin, priceData, accentClass) {
  const p = priceData[coin.id];
  const usd = p?.usd;
  const ch24 = p?.usd_24h_change;
  const mcap = p?.usd_market_cap;
  const changeClass =
    ch24 == null ? 'text-gray-400' : ch24 >= 0 ? 'positive' : 'negative';
  const changeStr =
    ch24 == null ? '—' : `${ch24 >= 0 ? '+' : ''}${ch24.toFixed(2)}%`;

  const img = coin.thumb || coin.small || '';
  const sym = (coin.symbol || '').toUpperCase();

  return `
    <div class="coin-card glass rounded-3xl p-6 sm:p-8 border ${accentClass}" data-search="${escapeHtml(
      `${coin.name} ${sym}`.toLowerCase()
    )}">
      <div class="flex items-center justify-between gap-3 mb-6">
        <div class="flex items-center gap-3 sm:gap-4 min-w-0">
          ${
            img
              ? `<img src="${escapeHtml(img)}" alt="" class="w-12 h-12 rounded-2xl object-cover shrink-0 bg-white/10" width="48" height="48" loading="lazy">`
              : `<div class="w-12 h-12 rounded-2xl bg-purple-600/50 flex items-center justify-center text-xl font-bold shrink-0">${escapeHtml(
                  sym.slice(0, 2)
                )}</div>`
          }
          <div class="min-w-0">
            <h3 class="font-bold text-lg sm:text-2xl truncate">${escapeHtml(coin.name)}</h3>
            <p class="text-gray-400 text-sm">${escapeHtml(sym)}</p>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="text-xl sm:text-2xl font-bold coin-price">${formatUsd(usd)}</div>
          <div class="${changeClass} text-sm font-medium">${changeStr}</div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span class="text-gray-400">Market Cap</span><br>
          <span class="font-medium">${mcap != null ? formatCompactUsd(mcap) : '—'}</span>
        </div>
        <div>
          <span class="text-gray-400">Rank</span><br>
          <span class="font-medium">#${coin.market_cap_rank ?? '—'}</span>
        </div>
      </div>
      <button type="button" class="add-watchlist-btn mt-8 w-full py-3 text-sm border border-purple-500/50 hover:bg-purple-500/10 rounded-2xl transition-colors">
        Add to Watchlist
      </button>
    </div>
  `;
}

function bindTrendingSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  input.addEventListener('input', function () {
    const term = this.value.toLowerCase().trim();
    document.querySelectorAll('#coinsGrid .coin-card').forEach((card) => {
      const hay = card.getAttribute('data-search') || '';
      card.style.display = !term || hay.includes(term) ? '' : 'none';
    });
  });
}

async function loadTrendingData() {
  const grid = document.getElementById('coinsGrid');
  const errEl = document.getElementById('trendingError');
  const statusEl = document.getElementById('trendingStatus');
  const refreshBtn = document.getElementById('btnRefreshPrices');

  if (errEl) errEl.classList.add('hidden');
  if (statusEl) statusEl.textContent = 'Loading…';
  if (refreshBtn) refreshBtn.disabled = true;

  if (grid) {
    grid.innerHTML = Array.from({ length: 6 })
      .map(
        () => `
      <div class="coin-card glass rounded-3xl p-8 border border-purple-500/20 animate-pulse">
        <div class="flex justify-between mb-6">
          <div class="flex gap-4">
            <div class="w-12 h-12 rounded-2xl bg-white/10"></div>
            <div class="space-y-2">
              <div class="h-5 w-28 bg-white/10 rounded"></div>
              <div class="h-4 w-14 bg-white/10 rounded"></div>
            </div>
          </div>
          <div class="space-y-2 text-right">
            <div class="h-7 w-24 bg-white/10 rounded ml-auto"></div>
            <div class="h-4 w-16 bg-white/10 rounded ml-auto"></div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="h-10 bg-white/10 rounded"></div>
          <div class="h-10 bg-white/10 rounded"></div>
        </div>
        <div class="mt-8 h-10 bg-white/10 rounded-2xl"></div>
      </div>
    `
      )
      .join('');
  }

  try {
    const [trending, globalData] = await Promise.all([
      fetchTrendingWithPrices(),
      fetchGlobalStats(),
    ]);

    const { coins, prices } = trending;

    if (globalData) {
      const mcapEl = document.getElementById('statTotalMcap');
      const volEl = document.getElementById('statTotalVol');
      const domEl = document.getElementById('statBtcDom');
      if (mcapEl)
        mcapEl.textContent = formatCompactUsd(globalData.total_market_cap?.usd);
      if (volEl)
        volEl.textContent = formatCompactUsd(globalData.total_volume?.usd);
      if (domEl) {
        const dom = globalData.market_cap_percentage?.btc;
        domEl.textContent =
          dom != null ? `${Number(dom).toFixed(1)}%` : '—';
      }
    }

    if (grid) {
      grid.innerHTML = coins
        .map((c, i) =>
          renderCoinCard(c, prices, BORDER_ACCENTS[i % BORDER_ACCENTS.length])
        )
        .join('');
    }

    const updated = document.getElementById('lastUpdated');
    if (updated) {
      updated.textContent = new Date().toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
    if (statusEl) statusEl.textContent = 'Live from CoinGecko';
  } catch (e) {
    console.error(e);
    if (errEl) {
      errEl.classList.remove('hidden');
      errEl.textContent =
        e.message || 'Failed to load market data. Try again in a moment.';
    }
    if (grid) {
      grid.innerHTML = `
        <div class="col-span-full glass rounded-3xl p-10 text-center text-gray-300">
          <p class="text-lg mb-4">Could not load coins.</p>
          <p class="text-sm text-gray-500">Check your connection or try the refresh button.</p>
        </div>`;
    }
    if (statusEl) statusEl.textContent = 'Error';
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function initTrendingPage() {
  bindTrendingSearch();

  const refreshBtn = document.getElementById('btnRefreshPrices');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => loadTrendingData());
  }

  loadTrendingData();
}

async function initHomeStats() {
  const wrap = document.getElementById('homeMarketStats');
  if (!wrap) return;
  try {
    const globalData = await fetchGlobalStats();
    const elMcap = document.getElementById('homeStatMcap');
    const elChange = document.getElementById('homeStatChange');
    const elVol = document.getElementById('homeStatVol');
    const elDom = document.getElementById('homeStatDom');

    if (globalData && elMcap) {
      elMcap.textContent = formatCompactUsd(globalData.total_market_cap?.usd);
    }
    if (globalData && elChange) {
      const ch = globalData.market_cap_change_percentage_24h_usd;
      if (ch != null) {
        elChange.textContent = `${ch >= 0 ? '+' : ''}${ch.toFixed(2)}%`;
        elChange.className =
          ch >= 0 ? 'text-emerald-400 text-2xl sm:text-3xl font-bold' : 'text-red-400 text-2xl sm:text-3xl font-bold';
      }
    }
    if (globalData && elVol) {
      elVol.textContent = formatCompactUsd(globalData.total_volume?.usd);
    }
    if (globalData && elDom) {
      const d = globalData.market_cap_percentage?.btc;
      elDom.textContent = d != null ? `${Number(d).toFixed(1)}%` : '—';
    }
  } catch (e) {
    console.warn('Home stats:', e);
  }
}

// ——— Wallet (MetaMask + ethers v6) ———
function getChainInfo(chainId) {
  const n = Number(chainId);
  return (
    CHAIN_INFO[n] || {
      name: `Chain ${n}`,
      symbol: 'NATIVE',
      coingeckoId: 'ethereum',
    }
  );
}

async function fetchUsdForCoingeckoId(id) {
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(
    id
  )}&vs_currencies=usd`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const j = await res.json();
  return j[id]?.usd ?? null;
}

async function initWallet() {
  const btn = document.getElementById('btnConnectWallet');
  const disconnectBtn = document.getElementById('btnDisconnectWallet');
  const details = document.getElementById('walletDetails');
  const placeholder = document.getElementById('walletPlaceholder');
  const addrEl = document.getElementById('walletAddress');
  const chainEl = document.getElementById('walletChain');
  const balEl = document.getElementById('walletBalance');
  const usdEl = document.getElementById('walletUsd');
  const refreshBal = document.getElementById('btnRefreshWallet');

  if (!btn || typeof ethers === 'undefined') {
    if (btn)
      btn.addEventListener('click', () => {
        alert('Wallet libraries are still loading. Refresh the page.');
      });
    return;
  }

  async function updateBalance() {
    if (!window.ethereum || !addrEl?.dataset.full) return;
    const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
    const chainId = parseInt(chainIdHex, 16);
    const info = getChainInfo(chainId);
    if (chainEl) {
      chainEl.textContent = `${info.name} (${info.symbol})`;
    }

    const browserProvider = new ethers.BrowserProvider(window.ethereum);
    const balWei = await browserProvider.getBalance(addrEl.dataset.full);
    const formatted = ethers.formatEther(balWei);
    if (balEl) {
      balEl.textContent = `${parseFloat(formatted).toLocaleString(undefined, {
        maximumFractionDigits: 6,
      })} ${info.symbol}`;
    }

    const usdPrice = await fetchUsdForCoingeckoId(info.coingeckoId);
    const knownChain = Boolean(CHAIN_INFO[chainId]);
    if (usdEl) {
      if (usdPrice != null && knownChain) {
        const usd = parseFloat(formatted) * usdPrice;
        usdEl.textContent = `≈ ${formatUsd(usd)}`;
      } else if (!knownChain) {
        usdEl.textContent =
          'USD estimate: switch to a supported network (ETH, Polygon, Arbitrum, Base, …)';
      } else {
        usdEl.textContent = '—';
      }
    }
  }

  async function connect() {
    if (!window.ethereum) {
      alert('Install MetaMask or another EVM wallet to connect.');
      return;
    }
    const browserProvider = new ethers.BrowserProvider(window.ethereum);
    await browserProvider.send('eth_requestAccounts', []);
    const signer = await browserProvider.getSigner();
    const address = await signer.getAddress();

    if (addrEl) {
      addrEl.dataset.full = address;
      addrEl.textContent = `${address.slice(0, 6)}…${address.slice(-4)}`;
    }
    if (placeholder) placeholder.classList.add('hidden');
    if (details) details.classList.remove('hidden');
    if (refreshBal) {
      refreshBal.classList.remove('hidden');
      refreshBal.classList.add('inline-flex');
    }

    await updateBalance();

    window.ethereum.on?.('chainChanged', () => updateBalance());
    window.ethereum.on?.('accountsChanged', (accs) => {
      if (!accs || !accs.length) disconnect();
      else {
        if (addrEl) {
          addrEl.dataset.full = accs[0];
          addrEl.textContent = `${accs[0].slice(0, 6)}…${accs[0].slice(-4)}`;
        }
        updateBalance();
      }
    });
  }

  function disconnect() {
    if (addrEl) {
      delete addrEl.dataset.full;
      addrEl.textContent = '';
    }
    if (details) details.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
    if (refreshBal) {
      refreshBal.classList.add('hidden');
      refreshBal.classList.remove('inline-flex');
    }
  }

  btn.addEventListener('click', () => connect().catch((e) => console.error(e)));
  if (disconnectBtn) disconnectBtn.addEventListener('click', disconnect);
  if (refreshBal) refreshBal.addEventListener('click', () => updateBalance());
}

// ——— Mobile menu ———
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMobileMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    menu.classList.toggle('hidden');
    const expanded = !menu.classList.contains('hidden');
    toggle.setAttribute('aria-expanded', String(expanded));
    const icon = toggle.querySelector('i');
    if (icon) {
      icon.className = expanded ? 'fas fa-times' : 'fas fa-bars';
    }
  });

  menu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      menu.classList.add('hidden');
      toggle.setAttribute('aria-expanded', 'false');
      const icon = toggle.querySelector('i');
      if (icon) icon.className = 'fas fa-bars';
    });
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function initVibeLevel() {
  const vibeContainer = document.querySelector('.vibe-meter');
  if (!vibeContainer) return;

  vibeContainer.parentElement.addEventListener('click', () => {
    const vibeText = document.querySelector('.text-7xl.font-bold');
    if (vibeText) {
      vibeText.style.transition = 'transform 0.3s';
      vibeText.style.transform = 'scale(1.15)';
      setTimeout(() => {
        vibeText.style.transform = 'scale(1)';
      }, 300);
    }
    createSimpleConfetti();
  });
}

function createSimpleConfetti() {
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.textContent = ['🔥', '🚀', '💎', '🪙', '✨'][
        Math.floor(Math.random() * 5)
      ];
      confetti.style.position = 'fixed';
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-20px';
      confetti.style.fontSize = '20px';
      confetti.style.zIndex = '9999';
      confetti.style.pointerEvents = 'none';
      document.body.appendChild(confetti);

      let y = -20;
      const speed = Math.random() * 8 + 6;

      const fall = setInterval(() => {
        y += speed;
        confetti.style.top = y + 'px';
        confetti.style.transform = `rotate(${y * 4}deg)`;

        if (y > window.innerHeight) {
          clearInterval(fall);
          confetti.remove();
        }
      }, 16);
    }, i * 40);
  }
}

function addGmGreeting() {
  const hour = new Date().getHours();
  let greeting = 'GM';
  if (hour >= 18 || hour < 5) greeting = 'GN';
  else if (hour >= 12) greeting = 'GA';

  console.log(
    `%c${greeting} ser from Port Harcourt! 🌍`,
    'color: #22d3ee; font-style: italic;'
  );
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-watchlist-btn');
  if (!btn) return;
  const original = btn.textContent;
  btn.style.transition = 'all 0.3s';
  btn.textContent = 'Added to Watchlist ✓';
  btn.classList.add('!bg-emerald-500/20', '!border-emerald-500', '!text-emerald-400');
  setTimeout(() => {
    btn.textContent = original;
    btn.classList.remove(
      '!bg-emerald-500/20',
      '!border-emerald-500',
      '!text-emerald-400'
    );
  }, 1800);
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.getElementById('searchInput')) {
    e.preventDefault();
    document.getElementById('searchInput').focus();
  }
});
