// Last path segment of a menu item link:
// '/electric-roller-cover' -> 'electric-roller-cover', '#' -> ''.
function slugFromUri(uri) {
  if (!uri) return '';

  const path = uri.split(/[?#]/)[0];
  const segments = path.split('/').filter(Boolean);

  return segments.length ? segments[segments.length - 1] : '';
}

// Product-category slugs linked from the header "Products" menu, in the
// order they appear there (depth-first, duplicates dropped). Used to keep
// lists like the store locator's display filter in line with the menu.
export default function getProductsMenuCategorySlugs(mainMenu = []) {
  const productsItem = mainMenu?.find(item =>
    item?.uri?.includes('/products/'),
  );
  const slugs = [];

  const walk = items => {
    items?.forEach(item => {
      const slug = slugFromUri(item?.uri);

      if (slug && !slugs.includes(slug)) {
        slugs.push(slug);
      }

      walk(item?.childItems?.nodes);
    });
  };

  walk(productsItem?.childItems?.nodes);

  return slugs;
}
