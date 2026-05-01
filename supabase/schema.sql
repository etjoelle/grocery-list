-- Lists owned by each user
create table lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  type text not null check (type in ('grocery', 'recipe')),
  created_at timestamptz default now()
);

-- Items within a list
create table list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid references lists(id) on delete cascade not null,
  name text not null,
  checked boolean default false,
  created_at timestamptz default now()
);

-- Master catalog of grocery items for autocomplete
create table grocery_items (
  id uuid primary key default gen_random_uuid(),
  name text unique not null
);

-- Row Level Security
alter table lists enable row level security;
alter table list_items enable row level security;
alter table grocery_items enable row level security;

-- Users can only access their own lists
create policy "lists: own rows" on lists
  for all using (auth.uid() = user_id);

-- Users can access items belonging to their lists
create policy "list_items: own rows" on list_items
  for all using (
    exists (
      select 1 from lists where lists.id = list_items.list_id and lists.user_id = auth.uid()
    )
  );

-- Anyone authenticated can read the grocery catalog
create policy "grocery_items: authenticated read" on grocery_items
  for select using (auth.role() = 'authenticated');

-- Seed grocery items catalog
insert into grocery_items (name) values
  ('Apples'), ('Avocados'), ('Bananas'), ('Bell Peppers'), ('Blueberries'),
  ('Broccoli'), ('Butter'), ('Carrots'), ('Celery'), ('Cheddar Cheese'),
  ('Cherry Tomatoes'), ('Chicken Breast'), ('Chicken Thighs'), ('Cilantro'),
  ('Coffee'), ('Cream Cheese'), ('Cucumber'), ('Eggs'), ('Flour'),
  ('Garlic'), ('Ginger'), ('Grapes'), ('Greek Yogurt'), ('Ground Beef'),
  ('Heavy Cream'), ('Honey'), ('Jalapeños'), ('Kale'), ('Lemons'),
  ('Lettuce'), ('Limes'), ('Milk'), ('Mozzarella'), ('Mushrooms'),
  ('Oat Milk'), ('Oats'), ('Olive Oil'), ('Onions'), ('Orange Juice'),
  ('Oranges'), ('Parmesan'), ('Parsley'), ('Pasta'), ('Potatoes'),
  ('Rice'), ('Salmon'), ('Shrimp'), ('Sour Cream'), ('Soy Sauce'),
  ('Spinach'), ('Strawberries'), ('Sugar'), ('Sweet Potatoes'), ('Tomatoes'),
  ('Tuna'), ('Vanilla Extract'), ('White Wine'), ('Whole Milk'), ('Zucchini'),
  ('Bacon'), ('Basil'), ('Bay Leaves'), ('Black Beans'), ('Black Pepper'),
  ('Bread'), ('Breadcrumbs'), ('Brie'), ('Brown Sugar'), ('Capers'),
  ('Cayenne Pepper'), ('Chickpeas'), ('Chili Powder'), ('Chocolate Chips'),
  ('Cinnamon'), ('Coconut Milk'), ('Cornstarch'), ('Cream'), ('Cumin'),
  ('Dijon Mustard'), ('Dill'), ('Edamame'), ('Feta Cheese'), ('Fish Sauce'),
  ('Frozen Peas'), ('Ground Pork'), ('Ham'), ('Heavy Whipping Cream'),
  ('Hot Sauce'), ('Italian Sausage'), ('Kidney Beans'), ('Lentils'),
  ('Maple Syrup'), ('Mayo'), ('Mint'), ('Nutmeg'), ('Paprika'),
  ('Peanut Butter'), ('Pecorino'), ('Pine Nuts'), ('Pork Chops'),
  ('Prosciutto'), ('Quinoa'), ('Red Onion'), ('Red Wine'), ('Rosemary'),
  ('Salt'), ('Sesame Oil'), ('Shallots'), ('Sriracha'), ('Thyme'),
  ('Tofu'), ('Tortillas'), ('Turkey'), ('Turmeric'), ('White Vinegar'),
  ('Worcestershire Sauce'), ('Yogurt');
