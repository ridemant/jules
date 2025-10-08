$(document).ready(function() {
    // --- SELECTORS ---
    const $drawer = $('sl-drawer.mobile-sidebar');
    const $mobileMenuButton = $('.mobile-menu-button');
    const $menuLinks = $('.sidebar-nav a'); // Select all menu links
    const $contentPanel = $('.content');
    const $breadcrumb = $('.main-breadcrumb');
    const $pageTitle = $('.header-title');
    const $themeSwitch = $('sl-switch');
    const $html = $('html');

    // --- EVENT LISTENERS ---

    // 1. Toggle mobile sidebar (drawer)
    $mobileMenuButton.on('click', () => {
        $drawer[0].show();
    });

    // 2. Handle menu item clicks (delegated to the nav container)
    $('.sidebar-nav').on('click', 'a', function(e) {
        e.preventDefault();
        const targetId = $(this).attr('href');

        if (!targetId || !targetId.startsWith('#')) return;

        // Update URL hash, which will trigger the 'hashchange' event
        window.location.hash = targetId;
    });

    // 3. Handle hash changes (the single source of truth for view changes)
    $(window).on('hashchange', function() {
        const hash = window.location.hash || '#view-home'; // Default to home
        loadViewFromHash(hash);
    }).trigger('hashchange'); // Trigger on initial load

    // 4. Theme switcher
    $themeSwitch.on('sl-change', function() {
        if ($(this).prop('checked')) {
            $html.addClass('sl-theme-dark').removeClass('sl-theme-light');
        } else {
            $html.addClass('sl-theme-light').removeClass('sl-theme-dark');
        }
    });

    // --- FUNCTIONS ---

    /**
     * Loads a content view into the main panel based on the target ID.
     * @param {string} targetId - The ID of the content template to load (e.g., "#view-profile").
     * @param {jQuery} $activeLink - The jQuery object for the activated link.
     */
    function loadView(targetId, $activeLink) {
        // Hide all views first
        $('.content-view').addClass('hidden');

        const $targetView = $(targetId);

        if ($targetView.length) {
            // If the view is a placeholder with no content, add a default message
            if ($targetView.is(':empty')) {
                const viewName = $activeLink.text().trim();
                $targetView.html(`
                    <sl-card>
                        <div slot="header">Contenido para: ${viewName}</div>
                        Este es un placeholder. El contenido para esta vista aún no ha sido implementado.
                    </sl-card>
                `);
            }
            $targetView.removeClass('hidden');

            // Update title and breadcrumb
            updateHeader($activeLink);
        } else {
            // Fallback for non-existent views
            $contentPanel.html(`<h2>Error</h2><p>La vista solicitada no existe.</p>`);
        }
    }

    /**
     * Updates the header title and breadcrumb based on the active link.
     * @param {jQuery} $activeLink - The jQuery object for the activated link.
     */
    function updateHeader($activeLink) {
        const viewName = $activeLink.text().trim();
        $pageTitle.text(viewName);

        // Build breadcrumb
        $breadcrumb.empty();
        const path = [];
        path.push(viewName);

        // Traverse up the tree to find parent items
        let current = $activeLink.closest('sl-tree-item');
        while (current.length > 0) {
            let parentTreeItem = current.parent().closest('sl-tree-item');
            if (parentTreeItem.length > 0) {
                // Get the text of the parent, excluding children's text
                const parentText = parentTreeItem.contents().filter(function() {
                    return this.nodeType === 3; // Node.TEXT_NODE
                }).text().trim();
                if(parentText) path.unshift(parentText);
            }
            current = parentTreeItem;
        }

        path.forEach(item => {
            $breadcrumb.append(`<sl-breadcrumb-item>${item}</sl-breadcrumb-item>`);
        });
    }

    /**
     * Sets the 'active' attribute on the correct menu item based on the target ID.
     * @param {string} targetId - The href attribute of the active link (e.g., "#view-profile").
     */
    function updateActiveMenuItem(targetId) {
        // Remove active state from all items in both trees
        $('sl-tree-item').removeAttr('active');

        // Find all links corresponding to the hash (one in desktop, one in mobile)
        const $activeLinks = $(`.sidebar-nav a[href="${targetId}"]`);
        if ($activeLinks.length) {
            // Add active state to all their containers
            $activeLinks.closest('sl-tree-item').attr('active', true);

            // Ensure all parent tree items are expanded
            $activeLinks.parents('sl-tree-item').each(function() {
                $(this).prop('expanded', true);
            });
            // Return only the first link for getting text content
            return $activeLinks.first();
        }
        return null;
    }

    /**
     * Reads the current URL hash and loads the corresponding view.
     */
    function loadViewFromHash(hash) {
        const $activeLink = updateActiveMenuItem(hash);

        if ($activeLink) {
            loadView(hash, $activeLink);
        } else {
            // If hash is invalid or empty, load default view
            const $homeLink = $(`.sidebar-nav a[href="#view-home"]`);
            loadView('#view-home', $homeLink.length ? $homeLink : $('<a>').text('Home'));
            updateActiveMenuItem('#view-home');
        }

        // Close drawer on mobile after selection
        if (window.innerWidth <= 992 && $drawer.prop('open')) {
            $drawer[0].hide();
        }
    }

    // --- INITIALIZATION ---
    // Initial check for theme switch state
    if ($themeSwitch.prop('checked')) {
         $html.addClass('sl-theme-dark');
    } else {
         $html.addClass('sl-theme-light');
    }
});