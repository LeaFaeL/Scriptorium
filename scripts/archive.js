/* ============================================
   ARCHIVE PAGE - SEARCH AND FILTER FUNCTIONALITY
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    const archiveGrid = document.getElementById('archiveGrid');
    const archiveItems = Array.from(document.querySelectorAll('.archive-item'));

    // Filter and search function
    function filterAndSort() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCategory = categoryFilter.value;
        const sortBy = sortFilter.value;

        // Filter items
        let filteredItems = archiveItems.filter(item => {
            const title = item.querySelector('.archive-item-title').textContent.toLowerCase();
            const description = item.querySelector('.archive-item-description').textContent.toLowerCase();
            const category = item.getAttribute('data-category');

            const matchesSearch = title.includes(searchTerm) || description.includes(searchTerm);
            const matchesCategory = !selectedCategory || category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        // Sort items
        if (sortBy === 'recent') {
            // Keep original order (most recent first)
            filteredItems.sort((a, b) => archiveItems.indexOf(a) - archiveItems.indexOf(b));
        } else if (sortBy === 'oldest') {
            // Reverse order
            filteredItems.reverse();
        } else if (sortBy === 'title') {
            // Sort alphabetically by title
            filteredItems.sort((a, b) => {
                const titleA = a.querySelector('.archive-item-title').textContent;
                const titleB = b.querySelector('.archive-item-title').textContent;
                return titleA.localeCompare(titleB);
            });
        }

        // Clear and re-render
        archiveGrid.innerHTML = '';
        
        if (filteredItems.length === 0) {
            archiveGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--secondary-color); padding: 40px;">Nenhum item encontrado.</p>';
        } else {
            filteredItems.forEach(item => {
                archiveGrid.appendChild(item.cloneNode(true));
            });
        }

        // Re-attach event listeners to cloned items
        attachButtonListeners();
    }

    // Event listeners
    searchInput.addEventListener('input', filterAndSort);
    categoryFilter.addEventListener('change', filterAndSort);
    sortFilter.addEventListener('change', filterAndSort);

    // Initial attachment
    attachButtonListeners();

    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});
