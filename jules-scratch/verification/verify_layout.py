import os
from playwright.sync_api import sync_playwright, expect

def run_verification():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Get the absolute path to the index.html file
        file_path = os.path.abspath('index.html')

        # Go to the local HTML file
        page.goto(f'file://{file_path}')

        # Wait for the page to load and take the initial screenshot
        expect(page.locator('.header-title')).to_have_text('Home')
        page.screenshot(path='jules-scratch/verification/01_initial_view.png')

        # Find and click the "Perfil" link in the sidebar
        perfil_link = page.locator('a[href="#view-profile"]').first
        perfil_link.click()

        # Wait for the view to update by checking the header title
        expect(page.locator('.header-title')).to_have_text('Perfil')

        # Verify that the form card is visible
        expect(page.locator('#view-profile sl-card')).to_be_visible()

        # Take a screenshot of the updated view
        page.screenshot(path='jules-scratch/verification/02_profile_view.png')

        browser.close()

if __name__ == '__main__':
    run_verification()