/* ===================================
   TASK 6 — API INTEGRATION PROJECT
   GitHub Explorer — JavaScript
   Fetch API, Loading State, Error Handling
   =================================== */

document.addEventListener('DOMContentLoaded', () => {
  initGitHubExplorer();
});

function initGitHubExplorer() {
  // DOM Elements
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const contentArea = document.getElementById('contentArea');
  const quickChips = document.querySelectorAll('.quick-chip');

  // GitHub API base URL
  const API_BASE = 'https://api.github.com';

  // Language color map for repo cards
  const langColors = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572a5',
    Java: '#b07219',
    'C++': '#f34b7d',
    C: '#555555',
    'C#': '#178600',
    Go: '#00add8',
    Rust: '#dea584',
    Ruby: '#701516',
    PHP: '#4f5d95',
    Swift: '#f05138',
    Kotlin: '#a97bff',
    Dart: '#00b4ab',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Shell: '#89e051',
    Vue: '#41b883',
    Svelte: '#ff3e00',
    Lua: '#000080',
    R: '#198ce7',
    Scala: '#c22d40',
    Elixir: '#6e4a7e',
    Haskell: '#5e5086',
    Perl: '#0298c3',
    Jupyter: '#da5b0b',
    default: '#6b6b80'
  };

  /* ---------- Event Listeners ---------- */

  searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) searchUser(query);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const query = searchInput.value.trim();
      if (query) searchUser(query);
    }
  });

  // Quick search chips
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const username = chip.dataset.user;
      searchInput.value = username;
      searchUser(username);
    });
  });

  /* ---------- Core Search Function ---------- */

  async function searchUser(username) {
    showLoading();

    try {
      // Fetch user profile and repos in parallel
      const [userResponse, reposResponse] = await Promise.all([
        fetch(`${API_BASE}/users/${username}`),
        fetch(`${API_BASE}/users/${username}/repos?sort=updated&per_page=30`)
      ]);

      if (!userResponse.ok) {
        if (userResponse.status === 404) {
          throw new Error(`User "${username}" not found. Please check the username and try again.`);
        } else if (userResponse.status === 403) {
          throw new Error('API rate limit exceeded. Please wait a moment and try again.');
        }
        throw new Error(`Failed to fetch user data (HTTP ${userResponse.status}).`);
      }

      const userData = await userResponse.json();
      const reposData = await reposResponse.json();

      renderProfile(userData, reposData);

    } catch (error) {
      showError(error.message, username);
    }
  }

  /* ---------- Loading State ---------- */

  function showLoading() {
    contentArea.innerHTML = `
      <div class="loading-container">
        <div class="spinner"></div>
        <p>Fetching from GitHub API...</p>
      </div>
    `;
  }

  /* ---------- Error State ---------- */

  function showError(message, username) {
    contentArea.innerHTML = `
      <div class="error-container">
        <div class="error-icon">😕</div>
        <h3>Something went wrong</h3>
        <p>${escapeHtml(message)}</p>
        <button class="btn-retry" id="retryBtn">↻ Try Again</button>
      </div>
    `;

    document.getElementById('retryBtn').addEventListener('click', () => {
      if (username) searchUser(username);
    });
  }

  /* ---------- Render User Profile ---------- */

  function renderProfile(user, repos) {
    const profileHTML = `
      <div class="profile-card">
        <div class="profile-banner"></div>
        <div class="profile-body">
          <div class="profile-avatar">
            <img src="${user.avatar_url}" alt="${escapeHtml(user.login)}'s avatar" id="profile-avatar-img">
          </div>
          <div class="profile-info">
            <h2>${escapeHtml(user.name || user.login)}</h2>
            <div class="username">@${escapeHtml(user.login)}</div>
            ${user.bio ? `<p class="bio">${escapeHtml(user.bio)}</p>` : ''}
            <div class="profile-meta">
              ${user.location ? `<span class="profile-meta-item">📍 ${escapeHtml(user.location)}</span>` : ''}
              ${user.company ? `<span class="profile-meta-item">🏢 ${escapeHtml(user.company)}</span>` : ''}
              ${user.blog ? `<a href="${user.blog.startsWith('http') ? user.blog : 'https://' + user.blog}" target="_blank" rel="noopener" class="profile-meta-item">🔗 Website</a>` : ''}
              ${user.twitter_username ? `<a href="https://twitter.com/${user.twitter_username}" target="_blank" rel="noopener" class="profile-meta-item">🐦 @${escapeHtml(user.twitter_username)}</a>` : ''}
              <span class="profile-meta-item">📅 Joined ${formatDate(user.created_at)}</span>
            </div>
            <div class="profile-stats">
              <div class="profile-stat">
                <div class="number">${formatNumber(user.public_repos)}</div>
                <div class="label">Repos</div>
              </div>
              <div class="profile-stat">
                <div class="number">${formatNumber(user.followers)}</div>
                <div class="label">Followers</div>
              </div>
              <div class="profile-stat">
                <div class="number">${formatNumber(user.following)}</div>
                <div class="label">Following</div>
              </div>
              <div class="profile-stat">
                <div class="number">${formatNumber(user.public_gists)}</div>
                <div class="label">Gists</div>
              </div>
            </div>
            <a href="${user.html_url}" target="_blank" rel="noopener" class="profile-link">
              View on GitHub →
            </a>
          </div>
        </div>
      </div>
    `;

    const reposHTML = repos.length > 0 ? `
      <div class="repos-header">
        <h3>📂 Repositories</h3>
        <span class="repos-count">${repos.length} repos loaded</span>
      </div>
      <div class="repos-grid">
        ${repos.map(repo => renderRepoCard(repo)).join('')}
      </div>
    ` : '';

    contentArea.innerHTML = profileHTML + reposHTML;
  }

  /* ---------- Render Repo Card ---------- */

  function renderRepoCard(repo) {
    const langColor = langColors[repo.language] || langColors.default;
    const updatedAgo = timeAgo(repo.updated_at);
    const topics = repo.topics || [];

    return `
      <div class="repo-card">
        <div class="repo-card-header">
          <a href="${repo.html_url}" target="_blank" rel="noopener" class="repo-name">${escapeHtml(repo.name)}</a>
          <span class="repo-visibility">${repo.private ? '🔒 Private' : 'Public'}</span>
        </div>
        ${repo.description ? `<p class="repo-desc">${escapeHtml(repo.description)}</p>` : '<p class="repo-desc" style="color:var(--clr-text-muted);font-style:italic;">No description provided</p>'}
        ${topics.length > 0 ? `
          <div class="repo-topics">
            ${topics.slice(0, 5).map(t => `<span class="topic-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
        ` : ''}
        <div class="repo-meta">
          ${repo.language ? `
            <span class="repo-meta-item">
              <span class="lang-dot" style="background:${langColor}"></span>
              ${escapeHtml(repo.language)}
            </span>
          ` : ''}
          <span class="repo-meta-item">⭐ ${formatNumber(repo.stargazers_count)}</span>
          <span class="repo-meta-item">🔀 ${formatNumber(repo.forks_count)}</span>
          <span class="repo-meta-item">Updated ${updatedAgo}</span>
        </div>
      </div>
    `;
  }

  /* ---------- Helper Functions ---------- */

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function timeAgo(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    if (months < 12) return `${months}mo ago`;
    return `${years}y ago`;
  }
}
