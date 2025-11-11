const API_KEY = "de1a489f3959415886868139d1c301f6";
const API_URL = `https://newsapi.org/v2/top-headlines?category=general&apiKey=${API_KEY}`;

let newsContainer;
let loading;
let errorDiv;
let refreshBtn;
let newsModal;
let closeModal;

// Función para obtener las noticias de la API
async function fetchNews() {
  try {
    loading.classList.remove("hidden");
    errorDiv.classList.add("hidden");
    newsContainer.innerHTML = "";

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(
        `Error HTTP: ${response.status} - ${response.statusText}`
      );
    }

    const data = await response.json();

    if (!data.articles || data.articles.length === 0) {
      throw new Error("No hay noticias disponibles en este momento.");
    }

    displayNews(data.articles);
  } catch (error) {
    handleError(error);
  } finally {
    loading.classList.add("hidden");
  }
}

// Función para mostrar las noticias en la página
function displayNews(articles) {
  newsContainer.innerHTML = "";

  articles.forEach((article, index) => {
    const newsCard = document.createElement("div");
    newsCard.className = "news-card";
    newsCard.setAttribute("data-index", index);

    if (!article.urlToImage) return;

    const image = `<img src="${article.urlToImage}" alt="${article.title}" class="news-image">`;

    const author = article.author
      ? `<p class="news-author">Por: ${article.author}</p>`
      : "";
    const date = article.publishedAt
      ? `<p class="news-date">${formatDate(article.publishedAt)}</p>`
      : "";

    newsCard.innerHTML = `
      ${image}
      <div class="news-content">
        <h2 class="news-title">${article.title || "Sin título"}</h2>
        ${author}
        ${date}
        <p class="news-description">${
          article.description || "Sin descripción disponible."
        }</p>
        <button class="read-more-btn">Leer más</button>
      </div>
    `;

    const titleElement = newsCard.querySelector(".news-title");
    const readMoreBtn = newsCard.querySelector(".read-more-btn");

    titleElement.addEventListener("click", (e) => {
      e.stopPropagation();
      showFullArticle(article);
    });
    readMoreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showFullArticle(article);
    });

    newsContainer.appendChild(newsCard);
  });
}

// Función para mostrar el artículo completo en el modal
function showFullArticle(article) {
  if (!newsModal) return;

  const modalTitle = document.getElementById("modalTitle");
  const modalAuthor = document.getElementById("modalAuthor");
  const modalDate = document.getElementById("modalDate");
  const modalContent = document.getElementById("modalContent");
  const modalLink = document.getElementById("modalLink");
  const modalImage = document.getElementById("modalImage");

  if (modalTitle) {
    modalTitle.textContent = article.title || "Sin título";
  }
  if (modalAuthor) {
    modalAuthor.textContent = article.author
      ? `Por: ${article.author}`
      : "Autor no disponible";
  }
  if (modalDate) {
    modalDate.textContent = article.publishedAt
      ? `Publicado: ${formatDate(article.publishedAt)}`
      : "";
  }
  if (modalContent) {
    modalContent.textContent =
      article.content || article.description || "Contenido no disponible.";
  }
  if (modalLink) {
    modalLink.href = article.url || "#";
  }

  if (modalImage) {
    if (article.urlToImage) {
      modalImage.src = article.urlToImage;
      modalImage.alt = article.title || "Imagen de noticia";
      modalImage.style.display = "block";
      modalImage.onerror = function () {
        this.src = "https://via.placeholder.com/800x450?text=Sin+Imagen";
      };
    } else {
      modalImage.src = "https://via.placeholder.com/800x450?text=Sin+Imagen";
      modalImage.alt = article.title || "Imagen de noticia";
      modalImage.style.display = "block";
    }
  }

  newsModal.classList.remove("hidden");
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Función para manejar errores
function handleError(error) {
  errorDiv.classList.remove("hidden");

  let errorMessage = "Error al cargar las noticias: ";
  errorMessage += error.message || "Error desconocido";

  errorDiv.textContent = errorMessage;
  newsContainer.innerHTML = "";
}

// Inicializar cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  newsContainer = document.getElementById("newsContainer");
  loading = document.getElementById("loading");
  errorDiv = document.getElementById("error");
  refreshBtn = document.getElementById("refreshBtn");
  newsModal = document.getElementById("newsModal");
  closeModal = document.querySelector(".close");

  if (newsModal) {
    newsModal.classList.add("hidden");
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      fetchNews();
    });
  }

  if (closeModal) {
    closeModal.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (newsModal) {
        newsModal.classList.add("hidden");
      }
    });
  }

  if (newsModal) {
    newsModal.addEventListener("click", (event) => {
      if (event.target === newsModal) {
        event.stopPropagation();
        newsModal.classList.add("hidden");
      }
    });
  }

  const modalContent = document.querySelector(".modal-content");
  if (modalContent) {
    modalContent.addEventListener("click", (event) => {
      event.stopPropagation();
    });
  }

  fetchNews();
});
