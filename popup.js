document.addEventListener("DOMContentLoaded", () => {
  const sortSelect = document.getElementById("sort-order");
  const container = document.getElementById("cards");

  // Load saved sort order or default to "newest"
  chrome.storage.local.get({ sortOrder: "newest" }, (result) => {
    sortSelect.value = result.sortOrder;
    renderCards(result.sortOrder);
  });

  // Update sort order when user changes selection
  sortSelect.addEventListener("change", () => {
    const newSortOrder = sortSelect.value;
    chrome.storage.local.set({ sortOrder: newSortOrder }, () => {
      renderCards(newSortOrder);
    });
  });

  function renderCards(sortOrder) {
    chrome.storage.local.get({ flashcards: [] }, (result) => {
      let cards = result.flashcards || [];
      container.innerHTML = ""; // Clear the container

      // Sort cards based on the selected order
      if (sortOrder === "newest") {
        cards = [...cards].reverse(); // Newest first (reverse since new cards are appended)
      } else if (sortOrder === "oldest") {
        cards = [...cards]; // Oldest first (original order)
      } else if (sortOrder === "alphabetical") {
        cards = [...cards].sort((a, b) => a.word.localeCompare(b.word)); // Alphabetical by word
      }

      // Render each card
      cards.forEach(({ word, meaning, synonyms }) => {
        const card = document.createElement("div");
        card.className = "card";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => {
          const updatedCards = (result.flashcards || []).filter(c => c.word !== word);
          chrome.storage.local.set({ flashcards: updatedCards }, () => {
            renderCards(sortOrder); // Re-render without reloading
          });
        };

        const wordEl = document.createElement("div");
        wordEl.className = "word";
        wordEl.textContent = word;

        const meaningEl = document.createElement("div");
        meaningEl.className = "definition";
        meaningEl.textContent = meaning;

        const synonymsEl = document.createElement("div");
        synonymsEl.className = "synonyms";
        synonymsEl.textContent = "Synonyms: " + (synonyms?.join(", ") || "None");

        card.appendChild(deleteBtn);
        card.appendChild(wordEl);
        card.appendChild(meaningEl);
        card.appendChild(synonymsEl);
        container.appendChild(card);
      });
    });
  }
});