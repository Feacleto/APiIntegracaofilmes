// Configuração da API TasteDive
const API_KEY = '1061183-aplicaca-1E1802DB';
const API_BASE_URL = 'https://tastedive.com/api/similar';

// Filmes em destaque para carregar inicialmente
const FEATURED_MOVIES = [
    'The Matrix',
    'Inception',
    'Interstellar',
    'Pulp Fiction',
    'The Shawshank Redemption',
    'Forrest Gump'
];

// Elementos do DOM
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchMessage = document.getElementById('searchMessage');
const featuredMovies = document.getElementById('featuredMovies');
const resultsSection = document.getElementById('resultsSection');
const searchResults = document.getElementById('searchResults');

// Inicializar a página
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedMovies();
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

// Carregar filmes em destaque
async function loadFeaturedMovies() {
    featuredMovies.innerHTML = '<div class="loading">Carregando filmes em destaque...</div>';
    
    try {
        const movies = [];
        
        // Buscar recomendações para cada filme em destaque
        for (const movieTitle of FEATURED_MOVIES) {
            try {
                const response = await fetchFromTasteDive(movieTitle);
                
                if (response && response.Similar && response.Similar.Info) {
                    // Adicionar o filme pesquisado como destaque
                    const movieInfo = response.Similar.Info[0];
                    if (movieInfo) {
                        movies.push({
                            name: movieInfo.Name,
                            type: movieInfo.Type,
                            wUrl: movieInfo.wUrl || '',
                            wTeaser: movieInfo.wTeaser || 'Filme em destaque'
                        });
                    }
                }
            } catch (error) {
                console.error(`Erro ao carregar ${movieTitle}:`, error);
            }
        }
        
        // Exibir os filmes em destaque
        if (movies.length > 0) {
            displayMovies(movies, featuredMovies);
        } else {
            featuredMovies.innerHTML = '<div class="empty-state"><h3>Nenhum filme em destaque disponível</h3></div>';
        }
    } catch (error) {
        console.error('Erro ao carregar filmes em destaque:', error);
        featuredMovies.innerHTML = '<div class="empty-state"><h3>Erro ao carregar filmes</h3><p>Tente novamente mais tarde</p></div>';
    }
}

// Realizar busca
async function performSearch() {
    const query = searchInput.value.trim();
    
    if (!query) {
        searchMessage.textContent = 'Por favor, digite um nome de filme';
        searchMessage.classList.add('error');
        return;
    }
    
    searchMessage.textContent = 'Buscando...';
    searchMessage.classList.remove('error', 'success');
    searchResults.innerHTML = '<div class="loading">Carregando resultados...</div>';
    resultsSection.style.display = 'block';
    
    try {
        const response = await fetchFromTasteDive(query);
        
        if (!response || !response.Similar) {
            throw new Error('Resposta inválida da API');
        }
        
        const movies = [];
        
        // Adicionar o filme pesquisado
        if (response.Similar.Info && response.Similar.Info.length > 0) {
            const movieInfo = response.Similar.Info[0];
            movies.push({
                name: movieInfo.Name,
                type: movieInfo.Type,
                wUrl: movieInfo.wUrl || '',
                wTeaser: movieInfo.wTeaser || 'Filme relacionado'
            });
        }
        
        // Adicionar filmes recomendados
        if (response.Similar.Results && response.Similar.Results.length > 0) {
            response.Similar.Results.forEach(movie => {
                movies.push({
                    name: movie.Name,
                    type: movie.Type,
                    wUrl: movie.wUrl || '',
                    wTeaser: movie.wTeaser || 'Filme relacionado'
                });
            });
        }
        
        if (movies.length > 0) {
            displayMovies(movies, searchResults);
            searchMessage.textContent = `${movies.length} resultado(s) encontrado(s)`;
            searchMessage.classList.add('success');
            searchMessage.classList.remove('error');
        } else {
            searchResults.innerHTML = '<div class="empty-state"><h3>Nenhum resultado encontrado</h3><p>Tente buscar por outro filme</p></div>';
            searchMessage.textContent = 'Nenhum resultado encontrado';
            searchMessage.classList.add('error');
        }
    } catch (error) {
        console.error('Erro na busca:', error);
        searchResults.innerHTML = '<div class="empty-state"><h3>Erro na busca</h3><p>Tente novamente mais tarde</p></div>';
        searchMessage.textContent = `Erro: ${error.message}`;
        searchMessage.classList.add('error');
    }
}

// Buscar dados da API TasteDive
async function fetchFromTasteDive(query) {
    const params = new URLSearchParams({
        q: query,
        type: 'movie',
        info: 1,
        limit: 20,
        k: API_KEY
    });
    
    const url = `${API_BASE_URL}?${params.toString()}`;
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Erro ao buscar da API:', error);
        throw error;
    }
}

// Exibir filmes em grid
function displayMovies(movies, container) {
    if (movies.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>Nenhum filme disponível</h3></div>';
        return;
    }
    
    container.innerHTML = movies.map(movie => createMovieCard(movie)).join('');
}

// Criar card de filme
function createMovieCard(movie) {
    const movieTitle = escapeHtml(movie.name);
    const movieType = escapeHtml(movie.type);
    const movieDescription = escapeHtml(movie.wTeaser || 'Filme relacionado');
    const wikiUrl = movie.wUrl || '#';
    
    return `
        <div class="movie-card">
            <div class="movie-poster no-image">
                🎬
            </div>
            <div class="movie-info">
                <div class="movie-type">${movieType}</div>
                <h3 class="movie-title">${movieTitle}</h3>
                <p class="movie-description">${movieDescription}</p>
                <div class="movie-links">
                    ${wikiUrl !== '#' ? `<a href="${wikiUrl}" target="_blank" class="movie-link">Saiba Mais</a>` : ''}
                </div>
            </div>
        </div>
    `;
}

// Escapar HTML para evitar XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

