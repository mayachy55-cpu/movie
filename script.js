const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// Use event delegation to handle edit and delete buttons
movieListDiv.addEventListener('click', function(event) {
    const target = event.target;
    
    // Handle the delete button
    if (target.classList.contains('delete-btn')) {
        const movieId = target.getAttribute('data-id');
        deleteMovie(movieId);
    }
    
    // Handle the edit button
    if (target.classList.contains('edit-btn')) {
        const movieId = target.getAttribute('data-id');
        const movie = allMovies.find(m => m.id.toString() === movieId);
        if (movie) {
            editMoviePrompt(movie.id, movie.title, movie.year, movie.genre);
        }
    }
});

// Modify the render function to ensure correct handling of IDs
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';
    
    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');
        
        // Make sure to handle the ID as a string, as JSON Server might return the ID as a number or a string.
        const movieId = movie.id.toString();
        
        movieElement.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button class="edit-btn" data-id="${movieId}">Edit</button>
            <button class="delete-btn" data-id="${movieId}">Delete</button>
        `;
        movieListDiv.appendChild(movieElement);
    });
}

function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            // Ensure that we are working with the correct data format
            console.log('Fetched movies:', movies);
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => console.error('Error fetching movies.', error));
}

searchInput.addEventListener('input', function() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredMovies = allMovies.filter(movie => {
        const titleMatch = movie.title.toLowerCase().includes(searchTerm);
        const genreMatch = movie.genre.toLowerCase().includes(searchTerm);
        return titleMatch || genreMatch;
    });
    renderMovies(filteredMovies);
});

form.addEventListener('submit', function(event) {
    event.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };

    console.log('Adding new movie:', newMovie);

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie),
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to add movie');
        return response.json();
    })
    .then(addedMovie => {
        console.log('Movie added successfully:', addedMovie);
        form.reset();
        fetchMovies(); // Re-fetch all movies to ensure the server-generated ID is obtained
    })
    .catch(error => console.error('Error adding movie:', error));
});

function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
    const newTitle = prompt('Enter new Title:', currentTitle);
    const newYearStr = prompt('Enter new Year:', currentYear);
    const newGenre = prompt('Enter new Genre:', currentGenre);

    if (newTitle && newYearStr && newGenre) {
        const updatedMovie = {
            title: newTitle,
            year: parseInt(newYearStr),
            genre: newGenre
        };
        updateMovie(id, updatedMovie);
    }
}

function updateMovie(movieId, updatedMovieData) {
    const url = `${API_URL}/${movieId}`;
    console.log('Updating movie at URL:', url);
    
    fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData),
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to update movie');
        return response.json();
    })
    .then(updatedMovie => {
        console.log('Movie updated successfully:', updatedMovie);
        fetchMovies();
    })
    .catch(error => console.error('Error updating movie:', error));
}

function deleteMovie(movieId) {
    if (!confirm('Are you sure you want to delete this movie?')) {
        return;
    }

    const url = `${API_URL}/${movieId}`;
    console.log('Deleting movie at URL:', url);
    
    fetch(url, {
        method: 'DELETE',
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to delete movie');
        console.log('Movie deleted successfully');
        fetchMovies();
    })
    .catch(error => console.error('Error deleting movie:', error));
}

// Loading movie
fetchMovies();