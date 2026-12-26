export const MENU_CATEGORIES = [
  { id: "african", name: "African", icon: "Flame", color: "#dc2626" },
  { id: "fast-food", name: "Fast Food", icon: "Zap", color: "#f59e0b" },
  { id: "chinese", name: "Chinese", icon: "Soup", color: "#ef4444" },
  { id: "bakery", name: "Bakery", icon: "CakeSlice", color: "#a855f7" },
  { id: "pizzeria", name: "Pizzarie", icon: "Pizza", color: "#0ea5e9" },
  { id: "breakfast", name: "Breakfast", icon: "Coffee", color: "#84cc16" },
];

export const MENU_ITEMS = [
  // ── African ──
  { id: "af-01", name: "Pounded Yam with Egusi Soup", category: "african", price: 5500, description: "Freshly pounded yam served with rich egusi soup, assorted meat and stockfish", image: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&q=80", popular: true },
  { id: "af-02", name: "Amala with Ewedu & Gbegiri", category: "african", price: 4500, description: "Smooth amala served with ewedu and gbegiri soup, assorted meat", image: "https://images.unsplash.com/photo-1643484701762-a0296f0e1f9e?w=600&q=80" },
  { id: "af-03", name: "Jollof Rice with Chicken", category: "african", price: 4000, description: "Smoky party-style jollof rice with grilled chicken", image: "https://images.unsplash.com/photo-1587116861219-230ac19df100?w=600&q=80", popular: true },
  { id: "af-04", name: "Fried Rice with Turkey", category: "african", price: 4500, description: "Nigerian fried rice with vegetables and fried turkey", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80" },
  { id: "af-05", name: "Pepper Soup (Goat Meat)", category: "african", price: 5000, description: "Spicy goat meat pepper soup with aromatic herbs", image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80" },
  { id: "af-06", name: "Ofada Rice with Ayamase", category: "african", price: 4800, description: "Local ofada rice served with green pepper sauce (ayamase) and assorted proteins", image: "https://images.unsplash.com/photo-1536304993881-460e22f4aa0b?w=600&q=80" },
  { id: "af-07", name: "Semo with Ogbono Soup", category: "african", price: 5000, description: "Semolina with draw ogbono soup, ponmo, beef and saki", image: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&q=80" },
  { id: "af-08", name: "Fufu with Bitter Leaf Soup", category: "african", price: 5200, description: "Soft fufu with rich bitter leaf soup and assorted proteins", image: "https://images.unsplash.com/photo-1643484701762-a0296f0e1f9e?w=600&q=80" },
  { id: "af-09", name: "Garri with Okra Soup", category: "african", price: 4000, description: "Yellow garri served with fresh okra soup, ponmo, beef and saki", image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80" },
  { id: "af-10", name: "White Rice with Stew", category: "african", price: 3500, description: "Plain white rice with rich tomato stew and assorted proteins", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80" },

  // ── Fast Food ──
  { id: "ff-01", name: "Grilled Chicken & Chips", category: "fast-food", price: 4500, description: "Juicy grilled chicken with crispy French fries and coleslaw", image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&q=80", popular: true },
  { id: "ff-02", name: "Chicken Burger", category: "fast-food", price: 3800, description: "Crispy fried chicken fillet in a soft bun with lettuce, tomato and mayo", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", popular: true },
  { id: "ff-03", name: "Grilled Croaker Fish", category: "fast-food", price: 6000, description: "Whole croaker fish grilled to perfection with pepper sauce", image: "https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=600&q=80" },
  { id: "ff-04", name: "Chicken Shawarma", category: "fast-food", price: 3500, description: "Spiced chicken wrapped in flatbread with vegetables and garlic sauce", image: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=600&q=80" },
  { id: "ff-05", name: "Spaghetti Bolognese", category: "fast-food", price: 3200, description: "Al dente spaghetti with rich meat sauce", image: "https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=600&q=80" },
  { id: "ff-06", name: "Chicken Wings (6 pcs)", category: "fast-food", price: 3500, description: "Crispy spiced chicken wings with dipping sauce", image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&q=80" },
  { id: "ff-07", name: "French Fries", category: "fast-food", price: 1800, description: "Golden crispy fries with ketchup", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80" },
  { id: "ff-08", name: "Caesar Salad", category: "fast-food", price: 3000, description: "Fresh romaine lettuce with Caesar dressing, croutons and parmesan", image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&q=80" },
  { id: "ff-09", name: "Suya (Beef Skewers)", category: "fast-food", price: 3000, description: "Spiced grilled beef skewers with onions and yaji seasoning", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", popular: true },
  { id: "ff-10", name: "Popcorn Chicken", category: "fast-food", price: 2500, description: "Bite-sized crispy chicken pieces with dipping sauce", image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&q=80" },

  // ── Chinese ──
  { id: "ch-01", name: "Sweet & Sour Chicken", category: "chinese", price: 5500, description: "Crispy chicken in tangy sweet and sour sauce with bell peppers", image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&q=80", popular: true },
  { id: "ch-02", name: "Chicken Fried Rice", category: "chinese", price: 4000, description: "Wok-fried rice with chicken, egg, vegetables and soy sauce", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80" },
  { id: "ch-03", name: "Chow Mein Noodles", category: "chinese", price: 4500, description: "Stir-fried egg noodles with chicken and vegetables", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80" },
  { id: "ch-04", name: "Prawns in Chilli Sauce", category: "chinese", price: 7000, description: "King prawns in spicy chilli garlic sauce", image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=600&q=80" },
  { id: "ch-05", name: "Spring Rolls (4 pcs)", category: "chinese", price: 2500, description: "Crispy vegetable spring rolls with sweet chilli dip", image: "https://images.unsplash.com/photo-1548507200-aaeb643be7a1?w=600&q=80" },
  { id: "ch-06", name: "Chicken Cream Soup", category: "chinese", price: 2000, description: "Creamy chicken soup with corn and mushroom", image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80" },
  { id: "ch-07", name: "Beef in Black Bean Sauce", category: "chinese", price: 5500, description: "Tender beef slices with black bean sauce and vegetables", image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&q=80" },
  { id: "ch-08", name: "Special Fried Rice", category: "chinese", price: 4500, description: "Fried rice with prawns, chicken, egg and mixed vegetables", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80" },

  // ── Bakery ──
  { id: "bk-01", name: "Mega Bread", category: "bakery", price: 1500, description: "Our signature freshly baked bread, soft and fluffy", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80" },
  { id: "bk-02", name: "Chocolate Cake (Slice)", category: "bakery", price: 2500, description: "Rich moist chocolate cake with chocolate ganache frosting", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&q=80", popular: true },
  { id: "bk-03", name: "Meat Pie", category: "bakery", price: 1200, description: "Flaky pastry filled with seasoned minced meat and vegetables", image: "https://images.unsplash.com/photo-1621743478914-cc8a86d7e7b5?w=600&q=80", popular: true },
  { id: "bk-04", name: "Chicken Pie", category: "bakery", price: 1200, description: "Golden pastry filled with seasoned chicken and vegetables", image: "https://images.unsplash.com/photo-1621743478914-cc8a86d7e7b5?w=600&q=80" },
  { id: "bk-05", name: "Doughnuts (3 pcs)", category: "bakery", price: 1500, description: "Soft glazed ring doughnuts", image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80" },
  { id: "bk-06", name: "Sausage Roll", category: "bakery", price: 800, description: "Flaky pastry with spiced sausage filling", image: "https://images.unsplash.com/photo-1584776296944-ab6fb57b0bfe?w=600&q=80" },
  { id: "bk-07", name: "Cookies (6 pcs)", category: "bakery", price: 2000, description: "Assorted cookies - chocolate chip, oatmeal raisin, butter", image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&q=80" },
  { id: "bk-08", name: "Burger (Classic Beef)", category: "bakery", price: 3500, description: "Juicy beef patty in a sesame bun with lettuce, tomato and special sauce", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80" },

  // ── Pizzeria ──
  { id: "pz-01", name: "Chicken BBQ Pizza", category: "pizzeria", price: 6500, description: "BBQ sauce base with grilled chicken, onions, bell peppers and mozzarella", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80", popular: true },
  { id: "pz-02", name: "Vegetarian Pizza", category: "pizzeria", price: 5500, description: "Tomato base with mushrooms, peppers, onions, sweetcorn and olives", image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80" },
  { id: "pz-03", name: "Beef Pizza", category: "pizzeria", price: 6500, description: "Tomato base with seasoned ground beef, peppers and mozzarella", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80" },
  { id: "pz-04", name: "Pepperoni Pizza", category: "pizzeria", price: 6000, description: "Classic pepperoni with tomato sauce and mozzarella", image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&q=80" },

  // ── Breakfast ──
  { id: "br-01", name: "Full English Breakfast", category: "breakfast", price: 4500, description: "Eggs, bacon, sausage, baked beans, toast and grilled tomato", image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80", popular: true },
  { id: "br-02", name: "Omelette with Toast", category: "breakfast", price: 3000, description: "Three-egg omelette with cheese, peppers and onions served with toast", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&q=80" },
  { id: "br-03", name: "Pancakes with Syrup", category: "breakfast", price: 2500, description: "Fluffy pancakes stacked with maple syrup and butter", image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80" },
  { id: "br-04", name: "Club Sandwich", category: "breakfast", price: 3500, description: "Triple-decker sandwich with chicken, bacon, egg, lettuce and mayo", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80" },
  { id: "br-05", name: "Boiled Eggs & Toast", category: "breakfast", price: 2000, description: "Two soft-boiled eggs with buttered toast soldiers", image: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=600&q=80" },
  { id: "br-06", name: "French Toast", category: "breakfast", price: 2500, description: "Thick-cut bread dipped in egg and cinnamon, pan-fried golden", image: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=600&q=80" },
];
