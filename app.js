// ─── CONFIG ────────────────────────────────────────────────────────────────────
const CONFIG = {
  FOOTBALL_KEY: '588418570ab794ca9f3dc1b5080cf110',
  FOOTBALL_URL: 'https://v3.football.api-sports.io',
  RAWG_KEY: '97eca4af91b34df5beddac49dd876f7f',
  RAWG_URL: 'https://api.rawg.io/api',
  PREMIER_LEAGUE_ID: 39,
  SEASON: 2024,
};

// ─── ESTADO ────────────────────────────────────────────────────────────────────
let currentTab = 'football';
let currentGenre = '';

// ─── TABS ──────────────────────────────────────────────────────────────────────
function showTab(tab) {
  currentTab = tab;

  document.getElementById('section-football').classList.toggle('hidden', tab !== 'football');
  document.getElementById('section-games').classList.toggle('hidden', tab !== 'games');

  document.getElementById('tab-football').classList.toggle('active', tab === 'football');
  document.getElementById('tab-games').classList.toggle('active', tab === 'games');
}

// ─── FETCH HELPER ─────────────────────────────────────────────────────────────
async function fetchFootball(endpoint) {
  const res = await fetch(`${CONFIG.FOOTBALL_URL}${endpoint}`, {
    headers: { 'x-apisports-key': CONFIG.FOOTBALL_KEY }
  });
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

async function fetchRAWG(endpoint) {
  const sep = endpoint.includes('?') ? '&' : '?';
  const res = await fetch(`${CONFIG.RAWG_URL}${endpoint}${sep}key=${CONFIG.RAWG_KEY}`);
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

// ─── STANDINGS ─────────────────────────────────────────────────────────────────
async function loadStandings() {
  const body = document.getElementById('standings-body');
  try {
    const data = await fetchFootball(
      `/standings?league=${CONFIG.PREMIER_LEAGUE_ID}&season=${CONFIG.SEASON}`
    );

    const standings = data.response[0]?.league?.standings[0];
    if (!standings) throw new Error('Sin datos');

    body.innerHTML = standings.map((team, i) => {
      let posClass = '';
      let rowClass = '';
      if (i < 4) { posClass = 'champions'; rowClass = 'cl'; }
      else if (i < 6) { posClass = 'europa'; rowClass = 'el'; }
      else if (i >= 17) { posClass = 'relegation'; rowClass = 'rel'; }

      const gd = team.goalsDiff > 0 ? `+${team.goalsDiff}` : team.goalsDiff;

      return `
        <div class="standings-row ${rowClass}">
          <span class="pos ${posClass}">${team.rank}</span>
          <div class="team-cell">
            <img class="team-crest" src="${team.team.logo}" alt="${team.team.name}"
              style="width:22px;height:22px;object-fit:contain;"
              onerror="this.style.display='none'">
            <span class="team-name">${team.team.name}</span>
          </div>
          <span class="stat">${team.all.played}</span>
          <span class="stat">${team.all.win}</span>
          <span class="stat">${team.all.draw}</span>
          <span class="stat">${team.all.lose}</span>
          <span class="stat">${gd}</span>
          <span class="stat pts">${team.points}</span>
        </div>
      `;
    }).join('');

  } catch (err) {
    body.innerHTML = `<div class="error-row">⚠️ No se pudo cargar la tabla. ${err.message}</div>`;
  }
}

// ─── FIXTURES ──────────────────────────────────────────────────────────────────
async function loadFixtures() {
  const container = document.getElementById('fixtures-container');
  try {
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

    const data = await fetchFootball(
      `/fixtures?league=${CONFIG.PREMIER_LEAGUE_ID}&season=${CONFIG.SEASON}&from=${today}&to=${nextWeek}&status=NS`
    );

    const fixtures = data.response?.slice(0, 6);

    if (!fixtures?.length) {
      container.innerHTML = `<div class="loading-row" style="grid-column:1/-1">No hay partidos próximos esta semana.</div>`;
      return;
    }

    container.innerHTML = fixtures.map(f => {
      const date = new Date(f.fixture.date);
      const dateStr = date.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' });
      const timeStr = date.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });

      return `
        <div class="fixture-card">
          <div class="fixture-date">📅 ${dateStr} · ${timeStr}</div>
          <div class="fixture-teams">
            <div class="fixture-team">
              <img src="${f.teams.home.logo}" alt="${f.teams.home.name}"
                style="width:28px;height:28px;object-fit:contain"
                onerror="this.style.display='none'">
              <span class="fixture-team-name">${f.teams.home.name}</span>
            </div>
            <span class="fixture-vs">VS</span>
            <div class="fixture-team">
              <img src="${f.teams.away.logo}" alt="${f.teams.away.name}"
                style="width:28px;height:28px;object-fit:contain"
                onerror="this.style.display='none'">
              <span class="fixture-team-name">${f.teams.away.name}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

  } catch (err) {
    container.innerHTML = `<div class="error-row" style="grid-column:1/-1">⚠️ ${err.message}</div>`;
  }
}

// ─── LIVE MATCHES (SIDEBAR) ───────────────────────────────────────────────────
async function loadLiveMatches() {
  const container = document.getElementById('live-matches');
  try {
    const data = await fetchFootball(
      `/fixtures?league=${CONFIG.PREMIER_LEAGUE_ID}&season=${CONFIG.SEASON}&status=1H-2H-HT`
    );

    const live = data.response?.slice(0, 2);

    if (!live?.length) {
      // Si no hay partidos en vivo, mostrar los próximos
      const today = new Date().toISOString().split('T')[0];
      const data2 = await fetchFootball(
        `/fixtures?league=${CONFIG.PREMIER_LEAGUE_ID}&season=${CONFIG.SEASON}&from=${today}&to=${today}&status=NS`
      );

      const todayGames = data2.response?.slice(0, 2);

      if (!todayGames?.length) {
        container.innerHTML = `<div class="loading-row">No hay partidos hoy.</div>`;
        return;
      }

      container.innerHTML = todayGames.map(f => {
        const time = new Date(f.fixture.date).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
        return `
          <div class="match-card">
            <div class="match-label">📅 Hoy · ${time}</div>
            <div class="match-teams">
              <div class="match-team">
                <img src="${f.teams.home.logo}" style="width:24px;height:24px;object-fit:contain" onerror="this.style.display='none'">
                <span class="match-team-name">${f.teams.home.name}</span>
              </div>
              <div><div class="match-score" style="font-size:18px;color:var(--text-muted)">vs</div></div>
              <div class="match-team">
                <img src="${f.teams.away.logo}" style="width:24px;height:24px;object-fit:contain" onerror="this.style.display='none'">
                <span class="match-team-name">${f.teams.away.name}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');
      return;
    }

    container.innerHTML = live.map(f => `
      <div class="match-card">
        <div class="match-label">🔴 EN VIVO · ${f.fixture.status.elapsed}'</div>
        <div class="match-teams">
          <div class="match-team">
            <img src="${f.teams.home.logo}" style="width:24px;height:24px;object-fit:contain" onerror="this.style.display='none'">
            <span class="match-team-name">${f.teams.home.name}</span>
          </div>
          <div>
            <div class="match-score">${f.goals.home ?? 0} — ${f.goals.away ?? 0}</div>
            <span class="match-time">⏱ ${f.fixture.status.elapsed}'</span>
          </div>
          <div class="match-team">
            <img src="${f.teams.away.logo}" style="width:24px;height:24px;object-fit:contain" onerror="this.style.display='none'">
            <span class="match-team-name">${f.teams.away.name}</span>
          </div>
        </div>
      </div>
    `).join('');

  } catch (err) {
    container.innerHTML = `<div class="error-row">⚠️ ${err.message}</div>`;
  }
}

// ─── TOP SCORERS ───────────────────────────────────────────────────────────────
async function loadScorers() {
  const container = document.getElementById('scorers-list');
  try {
    const data = await fetchFootball(
      `/players/topscorers?league=${CONFIG.PREMIER_LEAGUE_ID}&season=${CONFIG.SEASON}`
    );

    const scorers = data.response?.slice(0, 5);
    if (!scorers?.length) throw new Error('Sin datos');

    const medals = ['gold', 'silver', 'bronze', '', ''];

    container.innerHTML = scorers.map((s, i) => `
      <div class="scorer-card">
        <span class="scorer-rank ${medals[i]}">${i + 1}</span>
        <img src="${s.player.photo}" alt="${s.player.name}"
          style="width:28px;height:28px;border-radius:50%;object-fit:cover"
          onerror="this.style.display='none'">
        <div class="scorer-info">
          <div class="scorer-name">${s.player.name}</div>
          <div class="scorer-team">${s.statistics[0].team.name}</div>
        </div>
        <div class="scorer-goals">${s.statistics[0].goals.total} <span>goles</span></div>
      </div>
    `).join('');

  } catch (err) {
    container.innerHTML = `<div class="error-row">⚠️ ${err.message}</div>`;
  }
}

// ─── LEAGUE STATS ─────────────────────────────────────────────────────────────
async function loadLeagueStats() {
  const container = document.getElementById('league-stats');
  try {
    const data = await fetchFootball(
      `/leagues?id=${CONFIG.PREMIER_LEAGUE_ID}&season=${CONFIG.SEASON}`
    );

    // Stats estáticas de la liga (la API gratuita no da todas las stats)
    container.innerHTML = `
      <div class="mini-stat"><span class="mini-stat-label">Liga</span><span class="mini-stat-val">Premier League</span></div>
      <div class="mini-stat"><span class="mini-stat-label">Temporada</span><span class="mini-stat-val">2024/25</span></div>
      <div class="mini-stat"><span class="mini-stat-label">Equipos</span><span class="mini-stat-val">20</span></div>
      <div class="mini-stat"><span class="mini-stat-label">Jornadas</span><span class="mini-stat-val">38</span></div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="error-row">⚠️ ${err.message}</div>`;
  }
}

// ─── GAMES ────────────────────────────────────────────────────────────────────
async function loadGames(query = '', genre = '') {
  const grid = document.getElementById('games-grid');
  grid.innerHTML = `<div class="loading-row" style="grid-column:1/-1">⏳ Cargando juegos...</div>`;

  try {
    let url = `/games?page_size=9&ordering=-rating`;
    if (query) url += `&search=${encodeURIComponent(query)}`;
    if (genre) url += `&genres=${genre}`;

    const data = await fetchRAWG(url);
    const games = data.results;

    if (!games?.length) {
      grid.innerHTML = `<div class="loading-row" style="grid-column:1/-1">No se encontraron juegos.</div>`;
      return;
    }

    grid.innerHTML = games.map(game => {
      const rating = game.rating ? `★ ${game.rating.toFixed(1)}` : 'N/A';
      const genre = game.genres?.[0]?.name || 'N/A';
      const img = game.background_image;

      return `
        <div class="game-card" onclick="openGameModal(${game.id})">
          ${img
            ? `<img class="game-img" src="${img}" alt="${game.name}" loading="lazy">`
            : `<div class="game-img-placeholder">🎮</div>`
          }
          <div class="game-info">
            <div class="game-title">${game.name}</div>
            <div class="game-meta">
              <span class="game-rating">${rating}</span>
              <span class="game-genre">${genre}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

  } catch (err) {
    grid.innerHTML = `<div class="error-row" style="grid-column:1/-1">⚠️ ${err.message}</div>`;
  }
}

function searchGames() {
  const query = document.getElementById('game-input').value.trim();
  loadGames(query, currentGenre);
}

function filterGames(chip, genre) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentGenre = genre;
  loadGames(document.getElementById('game-input').value.trim(), genre);
}

// ─── GAME MODAL ───────────────────────────────────────────────────────────────
async function openGameModal(gameId) {
  const modal = document.getElementById('game-modal');
  const body = document.getElementById('modal-body');
  modal.classList.remove('hidden');
  body.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">⏳ Cargando...</div>`;

  try {
    const game = await fetchRAWG(`/games/${gameId}`);

    const genres = game.genres?.map(g => `<span class="modal-genre">${g.name}</span>`).join('') || '';
    const desc = game.description_raw?.slice(0, 300) + '...' || 'Sin descripción disponible.';

    body.innerHTML = `
      ${game.background_image
        ? `<img class="modal-img" src="${game.background_image}" alt="${game.name}">`
        : ''
      }
      <div class="modal-info">
        <div class="modal-title">${game.name}</div>
        <div class="modal-rating">★ ${game.rating?.toFixed(1) || 'N/A'} · ${game.ratings_count?.toLocaleString() || 0} reseñas</div>
        <div class="modal-genres">${genres}</div>
        <div class="modal-desc">${desc}</div>
      </div>
    `;
  } catch (err) {
    body.innerHTML = `<div class="error-row" style="padding:20px">⚠️ ${err.message}</div>`;
  }
}

function closeModal() {
  document.getElementById('game-modal').classList.add('hidden');
}

// ─── ENTER en buscador ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('game-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') searchGames();
  });
});

// ─── INIT ─────────────────────────────────────────────────────────────────────
async function init() {
  // Cargar todo en paralelo
  await Promise.allSettled([
    loadStandings(),
    loadFixtures(),
    loadLiveMatches(),
    loadScorers(),
    loadLeagueStats(),
    loadGames(),
  ]);
}

init();
