// Movie Search App - Day 14
class MovieApp {
    constructor() {
        this.currentPage = 1;
        this.totalResults = 0;
        this.currentSearch = '';
        this.dummyData = this.getDummyMovies();
        
        this.initializeElements();
        this.bindEvents();
        this.showAllMovies();
    }
    
    initializeElements() {
        // Search elements
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        
        // State elements
        this.loadingState = document.getElementById('loadingState');
        this.errorState = document.getElementById('errorState');
        this.emptyState = document.getElementById('emptyState');
        this.resultsContainer = document.getElementById('resultsContainer');
        
        // Results elements
        this.resultsTitle = document.getElementById('resultsTitle');
        this.resultsCount = document.getElementById('resultsCount');
        this.moviesGrid = document.getElementById('moviesGrid');
        this.pagination = document.getElementById('pagination');
        
        // Error elements
        this.errorMessage = document.getElementById('errorMessage');
        this.retryBtn = document.getElementById('retryBtn');
        
        // Modal elements
        this.movieModal = document.getElementById('movieModal');
        this.closeModal = document.getElementById('closeModal');
        this.modalBody = document.getElementById('modalBody');
    }
    
    bindEvents() {
        // Search functionality
        this.searchBtn.addEventListener('click', () => this.searchMovies());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchMovies();
            }
        });
        
        // Retry button
        this.retryBtn.addEventListener('click', () => this.searchMovies());
        
        // Modal close
        this.closeModal.addEventListener('click', () => this.closeMovieModal());
        this.movieModal.addEventListener('click', (e) => {
            if (e.target === this.movieModal) {
                this.closeMovieModal();
            }
        });
        
        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMovieModal();
            }
        });
    }
    
    async searchMovies() {
        const query = this.searchInput.value.trim();
        
        if (!query) {
            this.showError('Please enter a movie title to search');
            return;
        }
        
        this.currentSearch = query;
        this.currentPage = 1;
        
        this.showLoading();
        this.hideError();
        
        // Simulate API delay
        setTimeout(() => {
            try {
                const data = this.searchDummyMovies(query, 1);
                this.handleSearchResults(data);
            } catch (error) {
                console.error('Search error:', error);
                this.showError('No movies found for your search.');
            }
        }, 800);
    }
    
    searchDummyMovies(query, page = 1) {
        const moviesPerPage = 10;
        const filteredMovies = this.dummyData.filter(movie => 
            movie.Title.toLowerCase().includes(query.toLowerCase()) ||
            movie.Genre.toLowerCase().includes(query.toLowerCase()) ||
            movie.Actors.toLowerCase().includes(query.toLowerCase())
        );
        
        const totalResults = filteredMovies.length;
        const startIndex = (page - 1) * moviesPerPage;
        const endIndex = startIndex + moviesPerPage;
        const pageMovies = filteredMovies.slice(startIndex, endIndex);
        
        return {
            Search: pageMovies,
            totalResults: totalResults.toString(),
            Response: 'True'
        };
    }
    
    getMovieDetails(imdbID) {
        return this.dummyData.find(movie => movie.imdbID === imdbID);
    }
    
    handleSearchResults(data) {
        this.totalResults = parseInt(data.totalResults);
        this.currentPage = 1;
        
        this.hideLoading();
        this.showResults();
        
        this.resultsTitle.textContent = `Search Results for "${this.currentSearch}"`;
        this.resultsCount.textContent = `${this.totalResults} movies found`;
        
        this.renderMovies(data.Search);
        this.renderPagination();
    }
    
    renderMovies(movies) {
        this.moviesGrid.innerHTML = '';
        
        movies.forEach(movie => {
            const movieCard = this.createMovieCard(movie);
            this.moviesGrid.appendChild(movieCard);
        });
    }
    
    createMovieCard(movie) {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.addEventListener('click', () => this.showMovieDetails(movie.imdbID));
        
        const poster = movie.Poster !== 'N/A' 
            ? `<img src="${movie.Poster}" alt="${movie.Title}" class="movie-poster">`
            : `<div class="movie-poster placeholder">🎬</div>`;
        
        card.innerHTML = `
            ${poster}
            <div class="movie-info">
                <h3 class="movie-title">${movie.Title}</h3>
                <div class="movie-year">${movie.Year}</div>
                <span class="movie-type">${movie.Type}</span>
            </div>
        `;
        
        return card;
    }
    
    async showMovieDetails(imdbID) {
        this.showLoading();
        
        // Simulate API delay
        setTimeout(() => {
            try {
                const movie = this.getMovieDetails(imdbID);
                if (movie) {
                    this.renderMovieModal(movie);
                } else {
                    this.showError('Movie details not found');
                }
                this.hideLoading();
            } catch (error) {
                console.error('Details error:', error);
                this.hideLoading();
                this.showError('Failed to load movie details');
            }
        }, 500);
    }
    
    renderMovieModal(movie) {
        const poster = movie.Poster !== 'N/A' 
            ? `<img src="${movie.Poster}" alt="${movie.Title}" class="movie-detail-poster">`
            : `<div class="movie-detail-poster placeholder">🎬</div>`;
        
        const ratings = movie.Ratings ? movie.Ratings.map(rating => `
            <div class="rating">
                <div class="rating-source">${rating.Source}</div>
                <div class="rating-value">${rating.Value}</div>
            </div>
        `).join('') : '';
        
        this.modalBody.innerHTML = `
            <div class="movie-detail">
                ${poster}
                <div class="movie-detail-info">
                    <h1>${movie.Title}</h1>
                    <div class="movie-detail-meta">
                        <span class="meta-item">Year: ${movie.Year}</span>
                        <span class="meta-item">Rated: ${movie.Rated}</span>
                        <span class="meta-item">Runtime: ${movie.Runtime}</span>
                        <span class="meta-item">Genre: ${movie.Genre}</span>
                        <span class="meta-item">Director: ${movie.Director}</span>
                        <span class="meta-item">Actors: ${movie.Actors}</span>
                    </div>
                    <div class="movie-detail-plot">
                        ${movie.Plot}
                    </div>
                    ${ratings ? `
                        <div class="movie-detail-ratings">
                            ${ratings}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        this.movieModal.classList.remove('hidden');
    }
    
    closeMovieModal() {
        this.movieModal.classList.add('hidden');
    }
    
    renderPagination() {
        if (this.totalResults <= 10) {
            this.pagination.innerHTML = '';
            return;
        }
        
        const totalPages = Math.ceil(this.totalResults / 10);
        const maxVisiblePages = 5;
        
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        let paginationHTML = '';
        
        // Previous button
        if (this.currentPage > 1) {
            paginationHTML += `<button class="pagination-btn" data-page="${this.currentPage - 1}">Previous</button>`;
        }
        
        // Page numbers
        for (let i = startPage; i <= endPage; i++) {
            const isActive = i === this.currentPage;
            paginationHTML += `<button class="pagination-btn ${isActive ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }
        
        // Next button
        if (this.currentPage < totalPages) {
            paginationHTML += `<button class="pagination-btn" data-page="${this.currentPage + 1}">Next</button>`;
        }
        
        this.pagination.innerHTML = paginationHTML;
        
        // Bind pagination events
        this.pagination.addEventListener('click', (e) => {
            if (e.target.classList.contains('pagination-btn')) {
                const page = parseInt(e.target.dataset.page);
                this.goToPage(page);
            }
        });
    }
    
    async goToPage(page) {
        this.currentPage = page;
        this.showLoading();
        
        // Simulate API delay
        setTimeout(() => {
            try {
                const data = this.searchDummyMovies(this.currentSearch, page);
                this.renderMovies(data.Search);
                this.renderPagination();
                this.hideLoading();
                
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } catch (error) {
                console.error('Pagination error:', error);
                this.hideLoading();
                this.showError('Failed to load page');
            }
        }, 600);
    }
    
    showLoading() {
        this.loadingState.classList.remove('hidden');
        this.hideError();
        this.hideResults();
        this.hideEmptyState();
    }
    
    hideLoading() {
        this.loadingState.classList.add('hidden');
    }
    
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorState.classList.remove('hidden');
        this.hideLoading();
        this.hideResults();
        this.hideEmptyState();
    }
    
    hideError() {
        this.errorState.classList.add('hidden');
    }
    
    showResults() {
        this.resultsContainer.classList.remove('hidden');
        this.hideError();
        this.hideEmptyState();
    }
    
    hideResults() {
        this.resultsContainer.classList.add('hidden');
    }
    
    showEmptyState() {
        this.emptyState.classList.remove('hidden');
        this.hideError();
        this.hideResults();
    }
    
    hideEmptyState() {
        this.emptyState.classList.add('hidden');
    }

    showAllMovies() {
        this.currentSearch = '';
        this.totalResults = this.dummyData.length;
        this.currentPage = 1;
        
        this.hideEmptyState();
        this.showResults();
        
        this.resultsTitle.textContent = 'All Movies';
        this.resultsCount.textContent = `${this.totalResults} movies available`;
        
        this.renderMovies(this.dummyData);
        this.renderPagination();
    }

    getDummyMovies() {
        return [
            {
                imdbID: 'tt0068646',
                Title: 'The Godfather',
                Year: '1972',
                Rated: 'R',
                Released: '24 Mar 1972',
                Runtime: '175 min',
                Genre: 'Crime, Drama',
                Director: 'Francis Ford Coppola',
                Writer: 'Mario Puzo, Francis Ford Coppola',
                Actors: 'Marlon Brando, Al Pacino, James Caan',
                Plot: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
                Language: 'English, Italian, Latin',
                Country: 'United States',
                Awards: 'Won 3 Oscars. 24 wins & 30 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '9.2/10' },
                    { Source: 'Rotten Tomatoes', Value: '97%' },
                    { Source: 'Metacritic', Value: '100/100' }
                ],
                Type: 'movie'
            },
            {
                imdbID: 'tt0468569',
                Title: 'The Dark Knight',
                Year: '2008',
                Rated: 'PG-13',
                Released: '18 Jul 2008',
                Runtime: '152 min',
                Genre: 'Action, Crime, Drama',
                Director: 'Christopher Nolan',
                Writer: 'Jonathan Nolan, Christopher Nolan, David S. Goyer',
                Actors: 'Christian Bale, Heath Ledger, Aaron Eckhart',
                Plot: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
                Language: 'English, Mandarin',
                Country: 'United States, United Kingdom',
                Awards: 'Won 2 Oscars. 163 wins & 163 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '9.0/10' },
                    { Source: 'Rotten Tomatoes', Value: '94%' },
                    { Source: 'Metacritic', Value: '84/100' }
                ],
                Type: 'movie'
            },
            {
                imdbID: 'tt0110912',
                Title: 'Pulp Fiction',
                Year: '1994',
                Rated: 'R',
                Released: '14 Oct 1994',
                Runtime: '154 min',
                Genre: 'Crime, Drama',
                Director: 'Quentin Tarantino',
                Writer: 'Quentin Tarantino, Roger Avary',
                Actors: 'John Travolta, Uma Thurman, Samuel L. Jackson',
                Plot: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
                Language: 'English, Spanish, French',
                Country: 'United States',
                Awards: 'Won 1 Oscar. 70 wins & 75 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzViMjE3YzI5MjljXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '8.9/10' },
                    { Source: 'Rotten Tomatoes', Value: '92%' },
                    { Source: 'Metacritic', Value: '94/100' }
                ],
                Type: 'movie'
            },
            {
                imdbID: 'tt0120737',
                Title: 'The Lord of the Rings: The Fellowship of the Ring',
                Year: '2001',
                Rated: 'PG-13',
                Released: '19 Dec 2001',
                Runtime: '178 min',
                Genre: 'Action, Adventure, Drama',
                Director: 'Peter Jackson',
                Writer: 'J.R.R. Tolkien, Fran Walsh, Philippa Boyens',
                Actors: 'Elijah Wood, Ian McKellen, Orlando Bloom',
                Plot: 'A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.',
                Language: 'English, Sindarin',
                Country: 'New Zealand, United States',
                Awards: 'Won 4 Oscars. 30 wins & 124 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BN2EyZjM3NzUtNWUzMi00MTgxLWI0NTctMzY4M2VlOTdjZWRiXkEyXkFqcGdeQXVyNDUzOTQ5MjY@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '8.8/10' },
                    { Source: 'Rotten Tomatoes', Value: '91%' },
                    { Source: 'Metacritic', Value: '92/100' }
                ],
                Type: 'movie'
            },
            {
                imdbID: 'tt0050083',
                Title: '12 Angry Men',
                Year: '1957',
                Rated: 'Approved',
                Released: '10 Apr 1957',
                Runtime: '96 min',
                Genre: 'Crime, Drama',
                Director: 'Sidney Lumet',
                Writer: 'Reginald Rose',
                Actors: 'Henry Fonda, Lee J. Cobb, Martin Balsam',
                Plot: 'The jury in a New York City murder trial is frustrated by a single member whose skeptical caution forces them to more carefully consider the evidence before jumping to a hasty verdict.',
                Language: 'English',
                Country: 'United States',
                Awards: 'Nominated for 3 Oscars. 17 wins & 20 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BMWU4N2FjNzYtNTVkNC00NzQ0LTg0MjAtYTJlMjFhNGUxZDFmXkEyXkFqcGdeQXVyNjc1NTYyMjg@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '9.0/10' },
                    { Source: 'Rotten Tomatoes', Value: '100%' },
                    { Source: 'Metacritic', Value: '96/100' }
                ],
                Type: 'movie'
            },
            {
                imdbID: 'tt0167260',
                Title: 'The Lord of the Rings: The Return of the King',
                Year: '2003',
                Rated: 'PG-13',
                Released: '17 Dec 2003',
                Runtime: '201 min',
                Genre: 'Action, Adventure, Drama',
                Director: 'Peter Jackson',
                Writer: 'J.R.R. Tolkien, Fran Walsh, Philippa Boyens',
                Actors: 'Elijah Wood, Viggo Mortensen, Ian McKellen',
                Plot: 'Gandalf and Aragorn lead the World of Men against Sauron\'s army to draw his gaze from Frodo and Sam as they approach Mount Doom with the One Ring.',
                Language: 'English, Quenya, Old English, Sindarin',
                Country: 'New Zealand, United States',
                Awards: 'Won 11 Oscars. 204 wins & 124 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BNzA5ZDNlZWMtM2NhNS00NDJjLTk4NDItYTRmY2EwMWZlMTY3XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '8.9/10' },
                    { Source: 'Rotten Tomatoes', Value: '93%' },
                    { Source: 'Metacritic', Value: '94/100' }
                ],
                Type: 'movie'
            },
            {
                imdbID: 'tt0071562',
                Title: 'The Godfather Part II',
                Year: '1974',
                Rated: 'R',
                Released: '18 Dec 1974',
                Runtime: '202 min',
                Genre: 'Crime, Drama',
                Director: 'Francis Ford Coppola',
                Writer: 'Francis Ford Coppola, Mario Puzo',
                Actors: 'Al Pacino, Robert De Niro, Robert Duvall',
                Plot: 'The early life and career of Vito Corleone in 1920s New York City is portrayed, while his son, Michael, expands and tightens his grip on the family crime syndicate.',
                Language: 'English, Italian, Spanish, Latin, Sicilian',
                Country: 'United States',
                Awards: 'Won 6 Oscars. 11 wins & 20 nominations total',
                Poster: 'https://m.media-amazon.com/images/M/MV5BMWMwMGQzZTItY2JlNC00OWZiLWIyMDctNDk2ZDQ2YjRjMWQ0XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
                Ratings: [
                    { Source: 'Internet Movie Database', Value: '9.0/10' },
                    { Source: 'Rotten Tomatoes', Value: '96%' },
                    { Source: 'Metacritic', Value: '90/100' }
                ],
                Type: 'movie'
            }
        ];
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MovieApp();
});
