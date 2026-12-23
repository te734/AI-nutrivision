import type { Goal, MealCategory, RecipeItem } from '../components/types';

export interface RecipeVersionSpec {
  id: string;
  label: string;
  calFactor: number;
  proFactor: number;
  carbFactor: number;
  fatFactor: number;
  fibFactor: number;
  prepDelta: number;
  goals: Goal[];
  note: string;
}

export const RECIPE_VERSIONS: RecipeVersionSpec[] = [
  {
    id: 'classic',
    label: 'Classic',
    calFactor: 1.0,
    proFactor: 1.0,
    carbFactor: 1.0,
    fatFactor: 1.0,
    fibFactor: 1.0,
    prepDelta: 0,
    goals: ['maintain', 'weight_gain'],
    note: 'Traditional balanced homestyle preparation',
  },
  {
    id: 'high-protein',
    label: 'High-Protein',
    calFactor: 1.08,
    proFactor: 1.55,
    carbFactor: 0.85,
    fatFactor: 0.9,
    fibFactor: 1.1,
    prepDelta: 4,
    goals: ['weight_gain', 'weight_loss', 'post_pregnancy', 'maintain'],
    note: 'Boosted with lean protein, lentils, eggs, paneer, or Greek yogurt',
  },
  {
    id: 'low-oil',
    label: 'Low-Oil',
    calFactor: 0.78,
    proFactor: 1.0,
    carbFactor: 0.95,
    fatFactor: 0.5,
    fibFactor: 1.15,
    prepDelta: -2,
    goals: ['weight_loss', 'diabetes', 'maintain'],
    note: 'Minimal cold-pressed oil using steaming and non-stick tempering',
  },
  {
    id: 'air-fryer',
    label: 'Air-Fryer',
    calFactor: 0.82,
    proFactor: 1.05,
    carbFactor: 0.92,
    fatFactor: 0.55,
    fibFactor: 1.05,
    prepDelta: -6,
    goals: ['weight_loss', 'maintain', 'skin_glow'],
    note: 'Crisped in hot circulated air with a light spice mist',
  },
  {
    id: 'baked',
    label: 'Baked',
    calFactor: 0.86,
    proFactor: 1.05,
    carbFactor: 0.94,
    fatFactor: 0.68,
    fibFactor: 1.1,
    prepDelta: 8,
    goals: ['weight_loss', 'maintain', 'pregnancy'],
    note: 'Gentle oven-baked finish preserving herbs and micronutrients',
  },
  {
    id: 'vegan-lean',
    label: 'Vegan / Lean',
    calFactor: 0.84,
    proFactor: 0.95,
    carbFactor: 1.0,
    fatFactor: 0.65,
    fibFactor: 1.45,
    prepDelta: 0,
    goals: ['weight_loss', 'skin_glow', 'diabetes', 'maintain'],
    note: '100% plant-forward build packed with vegetables and legumes',
  },
  {
    id: 'diabetic-friendly',
    label: 'Diabetic-Friendly',
    calFactor: 0.8,
    proFactor: 1.25,
    carbFactor: 0.62,
    fatFactor: 0.85,
    fibFactor: 1.6,
    prepDelta: 2,
    goals: ['diabetes', 'weight_loss', 'maintain'],
    note: 'Low-GI complex grains and extra fiber to steady post-meal glucose',
  },
  {
    id: 'weight-loss',
    label: 'Weight-Loss',
    calFactor: 0.72,
    proFactor: 1.18,
    carbFactor: 0.72,
    fatFactor: 0.55,
    fibFactor: 1.5,
    prepDelta: -2,
    goals: ['weight_loss', 'diabetes'],
    note: 'High-volume, lower-calorie portion with crisp greens',
  },
  {
    id: 'weight-gain',
    label: 'Weight-Gain',
    calFactor: 1.38,
    proFactor: 1.42,
    carbFactor: 1.35,
    fatFactor: 1.32,
    fibFactor: 1.05,
    prepDelta: 5,
    goals: ['weight_gain', 'post_pregnancy', 'pregnancy'],
    note: 'Nutrient-dense generous serving enriched with nuts, seeds, or ghee',
  },
  {
    id: 'quick-15',
    label: 'Quick 15-Minute',
    calFactor: 0.94,
    proFactor: 1.02,
    carbFactor: 0.96,
    fatFactor: 0.9,
    fibFactor: 1.0,
    prepDelta: -12,
    goals: ['maintain', 'weight_loss', 'skin_glow'],
    note: 'Fast weeknight shortcut using pre-soaked or quick-cooking staples',
  },
  {
    id: 'one-pot',
    label: 'One-Pot',
    calFactor: 0.98,
    proFactor: 1.08,
    carbFactor: 1.0,
    fatFactor: 0.92,
    fibFactor: 1.2,
    prepDelta: 3,
    goals: ['maintain', 'pregnancy', 'post_pregnancy', 'diabetes'],
    note: 'Minimal cleanup simmer marrying grains, aromatics, and protein',
  },
  {
    id: 'meal-prep',
    label: 'Meal-Prep',
    calFactor: 0.96,
    proFactor: 1.15,
    carbFactor: 0.92,
    fatFactor: 0.88,
    fibFactor: 1.25,
    prepDelta: 10,
    goals: ['weight_loss', 'weight_gain', 'maintain', 'diabetes'],
    note: 'Holds texture and flavor for up to 4 chilled workweek portions',
  },
];

interface BaseDishTuple {
  name: string;
  cat: MealCategory;
  kcal: number;
  pro: number;
  carb: number;
  fat: number;
  fib: number;
  grams: number;
  prep: number;
  allergens: string[];
  ingredients: string[];
}

// 195 UN-recognized countries with 2 authentic iconic dishes each
const COUNTRY_DISHES: [string, string, MealCategory, string, MealCategory][] = [
  ['Afghanistan', 'Kabuli Pulao', 'lunch', 'Mantu Dumplings', 'dinner'],
  ['Albania', 'Tavë Kosi', 'lunch', 'Byrek with Spinach', 'breakfast'],
  ['Algeria', 'Couscous with Vegetables', 'lunch', 'Shakshuka', 'breakfast'],
  ['Andorra', 'Escudella Stew', 'dinner', 'Trinxat', 'lunch'],
  ['Angola', 'Moamba de Galinha', 'lunch', 'Funge & Greens', 'dinner'],
  ['Antigua and Barbuda', 'Fungee and Pepperpot', 'lunch', 'Ducana', 'snack'],
  ['Argentina', 'Chimichurri Grilled Steak', 'dinner', 'Spinach Empanadas', 'snack'],
  ['Armenia', 'Khorovats Skewers', 'dinner', 'Lavash Herb Wrap', 'lunch'],
  ['Australia', 'Avocado Sourdough Toast', 'breakfast', 'Barramundi & Greens', 'dinner'],
  ['Austria', 'Tafelspitz', 'lunch', 'Apple Strudel Oats', 'breakfast'],
  ['Azerbaijan', 'Plov with Herbs', 'lunch', 'Qutab Flatbread', 'snack'],
  ['Bahamas', 'Conch Salad', 'lunch', 'Peas and Rice', 'dinner'],
  ['Bahrain', 'Machboos Rice', 'lunch', 'Balaleet Vermicelli', 'breakfast'],
  ['Bangladesh', 'Masoor Dal Khichuri', 'lunch', 'Bhapa Ilish Fish', 'dinner'],
  ['Barbados', 'Cou-Cou & Flying Fish', 'lunch', 'Roasted Breadfruit Bowl', 'dinner'],
  ['Belarus', 'Draniki Potato Pancakes', 'breakfast', 'Borscht Beet Soup', 'dinner'],
  ['Belgium', 'Mussels & Herbs', 'dinner', 'Endive Gratin', 'lunch'],
  ['Belize', 'Rice and Beans Bowl', 'lunch', 'Ceviche Tostada', 'snack'],
  ['Benin', 'Kuli-Kuli Peanut Salad', 'snack', 'Amiwo Cornmeal Bowl', 'lunch'],
  ['Bhutan', 'Ema Datshi Chili Cheese', 'lunch', 'Red Rice & Buckwheat', 'dinner'],
  ['Bolivia', 'Quinoa Vegetable Soup', 'lunch', 'Salteñas Bowl', 'snack'],
  ['Bosnia and Herzegovina', 'Ćevapi Lean Plate', 'dinner', 'Pita Zeljanica', 'lunch'],
  ['Botswana', 'Seswaa Shredded Beef', 'lunch', 'Sorghum Porridge', 'breakfast'],
  ['Brazil', 'Feijoada Black Bean Bowl', 'lunch', 'Açaí Berry Bowl', 'breakfast'],
  ['Brunei', 'Ambuyat Herb Dip', 'lunch', 'Grilled Satay Skewers', 'dinner'],
  ['Bulgaria', 'Shopska Salad', 'lunch', 'Banitsa Spinach Bake', 'breakfast'],
  ['Burkina Faso', 'Riz Gras', 'lunch', 'Millet Porridge', 'breakfast'],
  ['Burundi', 'Boko Boko Wheat Stew', 'dinner', 'Beans & Plantain', 'lunch'],
  ['Cabo Verde', 'Cachupa Bean Stew', 'lunch', 'Grilled Tuna Plate', 'dinner'],
  ['Cambodia', 'Fish Amok', 'dinner', 'Kuy Teav Noodle Soup', 'breakfast'],
  ['Cameroon', 'Ndolé Bitterleaf Stew', 'lunch', 'Grilled Tilapia & Greens', 'dinner'],
  ['Canada', 'Salmon Maple Quinoa Bowl', 'dinner', 'Oatmeal Berry Pancakes', 'breakfast'],
  ['Central African Republic', 'Kanda Meatballs', 'dinner', 'Cassava Leaf Stew', 'lunch'],
  ['Chad', 'Daraba Okra Stew', 'lunch', 'Millet Boule', 'breakfast'],
  ['Chile', 'Cazuela Vegetable Broth', 'dinner', 'Pebre Quinoa Salad', 'lunch'],
  ['China', 'Steamed Ginger Dim Sum', 'breakfast', 'Vegetable Stir-Fry Tofu', 'dinner'],
  ['Colombia', 'Arepa with Avocado', 'breakfast', 'Sancocho Herb Soup', 'lunch'],
  ['Comoros', 'Langouste Vanilla Salad', 'dinner', 'Coconut Rice & Lentils', 'lunch'],
  ['Congo', 'Moambe Chicken', 'lunch', 'Saka-Saka Greens', 'dinner'],
  ['Costa Rica', 'Gallo Pinto', 'breakfast', 'Casado Power Plate', 'lunch'],
  ['Côte d’Ivoire', 'Attiéké & Grilled Fish', 'lunch', 'Kedjenou Chicken Stew', 'dinner'],
  ['Croatia', 'Grilled Sea Bream', 'dinner', 'Štrukli Cottage Bake', 'breakfast'],
  ['Cuba', 'Ropa Vieja', 'lunch', 'Moros y Cristianos', 'dinner'],
  ['Cyprus', 'Grilled Halloumi Salad', 'lunch', 'Tahini Chickpea Mezze', 'snack'],
  ['Czechia', 'Svickova Root Sauce', 'lunch', 'Kulajda Mushroom Soup', 'dinner'],
  ['DR Congo', 'Pondu Cassava Greens', 'lunch', 'Liboke Herb Fish', 'dinner'],
  ['Denmark', 'Smørrebrød Rye Toast', 'breakfast', 'Nordic Salmon Salad', 'lunch'],
  ['Djibouti', 'Skoudehkaris Spiced Rice', 'lunch', 'Lahoh Flatbread', 'breakfast'],
  ['Dominica', 'Callaloo Greens Soup', 'lunch', 'Mountain Chicken Stew', 'dinner'],
  ['Dominican Republic', 'La Bandera Plate', 'lunch', 'Mangu Plantain Mash', 'breakfast'],
  ['Ecuador', 'Locro de Papa', 'lunch', 'Shrimp Citrus Ceviche', 'dinner'],
  ['Egypt', 'Koshari Lentil Bowl', 'lunch', 'Ful Medames', 'breakfast'],
  ['El Salvador', 'Pupusa Bean Cakes', 'breakfast', 'Curtido Slaw Bowl', 'lunch'],
  ['Equatorial Guinea', 'Succotash Bean Stew', 'lunch', 'Pepper Soup', 'dinner'],
  ['Eritrea', 'Injera & Shiro', 'lunch', 'Kitcha Fit-Fit', 'breakfast'],
  ['Estonia', 'Rye Porridge & Berries', 'breakfast', 'Baked Baltic Herring', 'dinner'],
  ['Eswatini', 'Sishwala Corn Mash', 'lunch', 'Umncushu Bean Mix', 'dinner'],
  ['Ethiopia', 'Misir Wat Red Lentils', 'lunch', 'Gomen Collard Greens', 'dinner'],
  ['Fiji', 'Kokoda Coconut Fish', 'lunch', 'Taro & Greens Bowl', 'dinner'],
  ['Finland', 'Karelian Rye Pie', 'breakfast', 'Lohikeitto Salmon Soup', 'dinner'],
  ['France', 'Ratatouille Herb Bake', 'dinner', 'Salade Niçoise', 'lunch'],
  ['Gabon', 'Nyembwe Chicken Stew', 'lunch', 'Grilled Plantain Salad', 'snack'],
  ['Gambia', 'Domoda Peanut Stew', 'lunch', 'Benachin Jollof', 'dinner'],
  ['Georgia', 'Lobio Kidney Bean Stew', 'lunch', 'Khachapuri Light', 'breakfast'],
  ['Germany', 'Sauerkraut & Bratwurst Lean', 'dinner', 'Bircher Muesli', 'breakfast'],
  ['Ghana', 'Waakye Rice & Beans', 'lunch', 'Kelewele Spiced Plantain', 'snack'],
  ['Greece', 'Greek Horiatiki Salad', 'lunch', 'Spanakopita Spinach', 'breakfast'],
  ['Grenada', 'Oil Down Vegetable Pot', 'lunch', 'Nutmeg Oat Porridge', 'breakfast'],
  ['Guatemala', 'Pepián Chicken Stew', 'lunch', 'Black Bean Chilaquiles', 'breakfast'],
  ['Guinea', 'Mafé Vegetable Stew', 'lunch', 'Fonio Grain Bowl', 'dinner'],
  ['Guinea-Bissau', 'Caldo de Mancarra', 'lunch', 'Jollof Rice Plate', 'dinner'],
  ['Guyana', 'Pepperpot Lean Stew', 'dinner', 'Dhal Puri Flatbread', 'lunch'],
  ['Haiti', 'Soup Joumou Squash', 'lunch', 'Griot & Pikliz Slaw', 'dinner'],
  ['Honduras', 'Baleada Bean Wrap', 'breakfast', 'Sopa de Caracol', 'dinner'],
  ['Hungary', 'Goulash Light Stew', 'dinner', 'Lecsó Pepper Medley', 'lunch'],
  ['Iceland', 'Skyr Berry Bowl', 'breakfast', 'Arctic Char & Dill', 'dinner'],
  ['India', 'Dal Tadka & Brown Rice', 'lunch', 'Masala Oats Upma', 'breakfast'],
  ['Indonesia', 'Gado-Gado Peanut Salad', 'lunch', 'Nasi Goreng Cauliflower', 'dinner'],
  ['Iran', 'Ghormeh Sabzi Herbs', 'dinner', 'Mirza Ghasemi Eggplant', 'lunch'],
  ['Iraq', 'Masgouf Grilled Fish', 'dinner', 'Tashreeb Chickpea Bowl', 'lunch'],
  ['Ireland', 'Irish Soda Bread & Eggs', 'breakfast', 'Colcannon Kale Mash', 'dinner'],
  ['Israel', 'Shakshuka Herb Skillet', 'breakfast', 'Sabich Roasted Eggplant', 'lunch'],
  ['Italy', 'Panzanella Tomato Salad', 'lunch', 'Minestrone Vegetable Soup', 'dinner'],
  ['Jamaica', 'Jerk Chicken & Mango', 'dinner', 'Ackee & Callaloo Bowl', 'breakfast'],
  ['Japan', 'Miso Glazed Salmon', 'dinner', 'Soba Edamame Bowl', 'lunch'],
  ['Jordan', 'Mansaf Herb Rice', 'lunch', 'Mujadara Lentil Rice', 'dinner'],
  ['Kazakhstan', 'Beshbarmak Lean Broth', 'lunch', 'Kurt Herb Salad', 'snack'],
  ['Kenya', 'Sukuma Wiki & Ugali', 'dinner', 'Githeri Maize & Beans', 'lunch'],
  ['Kiribati', 'Grilled Reef Fish & Lime', 'dinner', 'Coconut Papaya Bowl', 'breakfast'],
  ['Kuwait', 'Jireesh Cracked Wheat', 'lunch', 'Margoog Vegetable Stew', 'dinner'],
  ['Kyrgyzstan', 'Lagman Hand-Pulled Bowl', 'lunch', 'Borsok Oat Puffs', 'snack'],
  ['Laos', 'Larb Herb Lettuce Wrap', 'lunch', 'Green Papaya Salad', 'snack'],
  ['Latvia', 'Grey Peas & Herbs', 'lunch', 'Rye Yogurt Parfait', 'breakfast'],
  ['Lebanon', 'Tabbouleh Parsley Salad', 'lunch', 'Fattoush Chickpea Bowl', 'dinner'],
  ['Lesotho', 'Papa & Moroho Greens', 'lunch', 'Bean Samp Stew', 'dinner'],
  ['Liberia', 'Cassava Leaf Stew', 'lunch', 'Jollof Millet Bowl', 'dinner'],
  ['Libya', 'Bazeen Barley Bowl', 'lunch', 'Shorba Libiya Soup', 'dinner'],
  ['Liechtenstein', 'Käsknöpfle Light', 'lunch', 'Ribel Cornmeal Bowl', 'breakfast'],
  ['Lithuania', 'Šaltibarščiai Cold Beet', 'lunch', 'Cepelinai Lean Bake', 'dinner'],
  ['Luxembourg', 'Bouneschlupp Bean Soup', 'lunch', 'Gromperekichelcher', 'snack'],
  ['Madagascar', 'Romazava Greens Broth', 'dinner', 'Ravitoto & Rice', 'lunch'],
  ['Malawi', 'Nsima & Chambo Fish', 'lunch', 'Peanut Greens Relish', 'dinner'],
  ['Malaysia', 'Nasi Lemak Light', 'breakfast', 'Hainanese Chicken Bowl', 'lunch'],
  ['Maldives', 'Mas Huni Tuna Coconut', 'breakfast', 'Garudhiya Fish Broth', 'dinner'],
  ['Mali', 'Tiguadege Peanut Stew', 'lunch', 'Fonio Millet Porridge', 'breakfast'],
  ['Malta', 'Kapunata Vegetable Stew', 'dinner', 'Ftira Tuna Salad', 'lunch'],
  ['Marshall Islands', 'Grilled Tuna & Breadfruit', 'dinner', 'Pandanus Fruit Salad', 'breakfast'],
  ['Mauritania', 'Thieboudienne Fish Rice', 'lunch', 'Couscous Herb Bowl', 'dinner'],
  ['Mauritius', 'Dholl Puri Wrap', 'lunch', 'Rougaille Tomato Fish', 'dinner'],
  ['Mexico', 'Black Bean Tacos', 'lunch', 'Huevos Rancheros', 'breakfast'],
  ['Micronesia', 'Taro & Coconut Greens', 'lunch', 'Seared Mahi-Mahi', 'dinner'],
  ['Moldova', 'Mămăligă & Cottage Cheese', 'breakfast', 'Zeamă Chicken Broth', 'dinner'],
  ['Monaco', 'Barbagiuan Swiss Chard', 'snack', 'Socca Chickpea Flatbread', 'lunch'],
  ['Mongolia', 'Tsuivan Herb Noodles', 'lunch', 'Bansh Steamed Dumplings', 'dinner'],
  ['Montenegro', 'Kačamak Buckwheat', 'breakfast', 'Grilled Trout & Chard', 'dinner'],
  ['Morocco', 'Chickpea Tagine', 'dinner', 'Harira Lentil Soup', 'lunch'],
  ['Mozambique', 'Piri-Piri Grilled Chicken', 'dinner', 'Matapa Peanut Greens', 'lunch'],
  ['Myanmar', 'Mohinga Noodle Soup', 'breakfast', 'Lahpet Tea Leaf Salad', 'lunch'],
  ['Namibia', 'Oshifima & Spinach', 'lunch', 'Kapana Lean Grill', 'dinner'],
  ['Nauru', 'Coconut Fish Salad', 'lunch', 'Grilled Snapper Plate', 'dinner'],
  ['Nepal', 'Dal Bhat Tarkari', 'lunch', 'Buckwheat Dhido Bowl', 'dinner'],
  ['Netherlands', 'Stamppot Kale Mash', 'dinner', 'Smoked Mackerel Rye', 'lunch'],
  ['New Zealand', 'Kumara Quinoa Salad', 'lunch', 'Green-Lipped Mussel Pot', 'dinner'],
  ['Nicaragua', 'Gallo Pinto & Avocado', 'breakfast', 'Vigorón Cabbage Bowl', 'lunch'],
  ['Niger', 'Djerma Vegetable Stew', 'lunch', 'Millet Couscous', 'dinner'],
  ['Nigeria', 'Jollof Rice & Lean Chicken', 'lunch', 'Moi Moi Bean Pudding', 'breakfast'],
  ['North Korea', 'Pyongyang Naengmyeon', 'lunch', 'Tofu & Bean Sprout Soup', 'dinner'],
  ['North Macedonia', 'Tavče Gravče Beans', 'lunch', 'Ajvar & Eggs Toast', 'breakfast'],
  ['Norway', 'Gravlax & Crisp Rye', 'breakfast', 'Baked Cod & Root Veg', 'dinner'],
  ['Oman', 'Shuwa Spiced Lamb Lean', 'dinner', 'Mushaltat Whole Wheat', 'breakfast'],
  ['Pakistan', 'Chana Masala Bowl', 'lunch', 'Seekh Kebab Plate', 'dinner'],
  ['Palau', 'Taro Leaf Soup', 'lunch', 'Lime Tuna Poke', 'dinner'],
  ['Palestine', 'Musakhan Sumac Chicken', 'dinner', 'Maqluba Cauliflower Rice', 'lunch'],
  ['Panama', 'Sancocho Cilantro Soup', 'lunch', 'Patacones & Black Beans', 'snack'],
  ['Papua New Guinea', 'Mumu Sweet Potato Pot', 'dinner', 'Coconut Greens Bowl', 'lunch'],
  ['Paraguay', 'Sopa Paraguaya Corn', 'lunch', 'Chipa Cheese Bites', 'snack'],
  ['Peru', 'Quinoa Chaufa', 'dinner', 'Lomo Saltado Bowl', 'lunch'],
  ['Philippines', 'Chicken Tinola Soup', 'dinner', 'Sinigang Tamarind Broth', 'lunch'],
  ['Poland', 'Pierogi Cottage & Herb', 'lunch', 'Żurek Sour Rye Soup', 'dinner'],
  ['Portugal', 'Caldo Verde Kale Soup', 'dinner', 'Grilled Sardines & Lemon', 'lunch'],
  ['Qatar', 'Majboos Spiced Rice', 'lunch', 'Thareed Vegetable Pot', 'dinner'],
  ['Romania', 'Ciorbă de Legume', 'lunch', 'Sarmale Lean Cabbage', 'dinner'],
  ['Russia', 'Buckwheat Grechka Bowl', 'breakfast', 'Beetroot Borscht', 'dinner'],
  ['Rwanda', 'Isombe Cassava Leaves', 'lunch', 'Ibihaza Squash & Beans', 'dinner'],
  ['Saint Kitts and Nevis', 'Saltfish & Plantain', 'breakfast', 'Roasted Breadfruit Stew', 'lunch'],
  ['Saint Lucia', 'Green Fig & Saltfish', 'lunch', 'Callaloo Herb Broth', 'dinner'],
  ['Saint Vincent', 'Roasted Breadfruit & Fish', 'lunch', 'Pelau Bean Rice', 'dinner'],
  ['Samoa', 'Oka Coconut Tuna', 'lunch', 'Palusami Taro Leaves', 'dinner'],
  ['San Marino', 'Piadina Herb Wrap', 'lunch', 'Fagioli Bean Soup', 'dinner'],
  ['São Tomé and Príncipe', 'Calulu Herb Fish', 'dinner', 'Cachupa Bean Pot', 'lunch'],
  ['Saudi Arabia', 'Kabsa Spiced Rice', 'lunch', 'Jareesh Oat & Wheat', 'dinner'],
  ['Senegal', 'Yassa Lemon Chicken', 'dinner', 'Thieboudienne Light', 'lunch'],
  ['Serbia', 'Gibanica Spinach Pie', 'breakfast', 'Prebranac Baked Beans', 'lunch'],
  ['Seychelles', 'Octopus Coconut Curry', 'dinner', 'Mango Tuna Salad', 'lunch'],
  ['Sierra Leone', 'Groundnut Stew', 'lunch', 'Okra & Brown Rice', 'dinner'],
  ['Singapore', 'Hainanese Poached Chicken', 'lunch', 'Yong Tau Foo Broth', 'dinner'],
  ['Slovakia', 'Kapustnica Cabbage Soup', 'dinner', 'Bryndzové Halušky Light', 'lunch'],
  ['Slovenia', 'Jota Bean & Kraut Stew', 'lunch', 'Buckwheat Štruklji', 'breakfast'],
  ['Solomon Islands', 'Poached Fish & Sweet Potato', 'dinner', 'Coconut Slippery Cabbage', 'lunch'],
  ['Somalia', 'Canjeero Crepe & Honey', 'breakfast', 'Bariis Iskukaris Rice', 'lunch'],
  ['South Africa', 'Chakalaka Bean Relish', 'lunch', 'Bobotie Lean Bake', 'dinner'],
  ['South Korea', 'Kimchi Tofu Jjigae', 'dinner', 'Bibimbap Harvest Bowl', 'lunch'],
  ['South Sudan', 'Kisra & Bamia Okra', 'lunch', 'Ful Bean Stew', 'breakfast'],
  ['Spain', 'Gazpacho Tomato Soup', 'lunch', 'Tortilla Española', 'breakfast'],
  ['Sri Lanka', 'Kola Kenda Herb Porridge', 'breakfast', 'Jackfruit Polos Curry', 'dinner'],
  ['Sudan', 'Shahan Ful Bowl', 'breakfast', 'Molokhia Greens Stew', 'lunch'],
  ['Suriname', 'Pom Root Vegetable Bake', 'dinner', 'Mokti Alesi Rice', 'lunch'],
  ['Sweden', 'Nordic Crisp Rye & Egg', 'breakfast', 'Baked Salmon & Dill', 'dinner'],
  ['Switzerland', 'Bircher Apple Muesli', 'breakfast', 'Rösti & Greens Plate', 'dinner'],
  ['Syria', 'Fattoush Pita Salad', 'lunch', 'Kibbeh Baked Lentils', 'dinner'],
  ['Tajikistan', 'Qurutob Herb Salad', 'lunch', 'Osh Palov Rice', 'dinner'],
  ['Tanzania', 'Ugali & Dagaa Fish', 'dinner', 'Maharage Coconut Beans', 'lunch'],
  ['Thailand', 'Tom Yum Herb Soup', 'dinner', 'Som Tum Papaya Salad', 'lunch'],
  ['Timor-Leste', 'Ikan Sabuko Fish', 'dinner', 'Batar Da’an Corn Beans', 'lunch'],
  ['Togo', 'Aykumè Corn & Greens', 'lunch', 'Gboma Dessi Spinach', 'dinner'],
  ['Tonga', 'Ota Ika Citrus Fish', 'lunch', 'Lu Pulu Taro Parcel', 'dinner'],
  ['Trinidad and Tobago', 'Chana & Doubles Light', 'breakfast', 'Callaloo & Crab', 'lunch'],
  ['Tunisia', 'Lablabi Chickpea Soup', 'breakfast', 'Ojja Tomato Pepper', 'dinner'],
  ['Turkey', 'Menemen Tomato Eggs', 'breakfast', 'Mercimek Lentil Soup', 'lunch'],
  ['Turkmenistan', 'Dograma Herb Broth', 'lunch', 'Işlekli Lean Flatbread', 'dinner'],
  ['Tuvalu', 'Coconut Tuna Bowl', 'lunch', 'Breadfruit & Lime Greens', 'dinner'],
  ['Uganda', 'Rolex Veggie Chapati', 'breakfast', 'Luwombo Peanut Stew', 'lunch'],
  ['Ukraine', 'Red Borscht & Dill', 'lunch', 'Vareniki Cottage Cheese', 'dinner'],
  ['United Arab Emirates', 'Machboos Lean Chicken', 'lunch', 'Balaleet Saffron Oats', 'breakfast'],
  ['United Kingdom', 'Oat Porridge & Berries', 'breakfast', 'Baked Cod & Peas', 'dinner'],
  ['United States', 'Quinoa Power Bowl', 'lunch', 'Grilled Salmon & Asparagus', 'dinner'],
  ['Uruguay', 'Chivito Lean Salad', 'lunch', 'Pumpkin Herb Soup', 'dinner'],
  ['Uzbekistan', 'Mastava Rice Soup', 'dinner', 'Achichuk Tomato Salad', 'lunch'],
  ['Vanuatu', 'Lap Lap Root Bake', 'dinner', 'Tuluk Herb Parcel', 'lunch'],
  ['Vatican City', 'Roman Artichoke Salad', 'lunch', 'Cacio e Pepe Wholewheat', 'dinner'],
  ['Venezuela', 'Pabellón Criollo Bowl', 'lunch', 'Reina Pepiada Arepa', 'breakfast'],
  ['Vietnam', 'Pho Herb Broth', 'lunch', 'Fresh Spring Rolls', 'snack'],
  ['Yemen', 'Saltah Fenugreek Stew', 'dinner', 'Foul Spiced Beans', 'breakfast'],
  ['Zambia', 'Ifisashi Peanut Greens', 'lunch', 'Nshima & Grilled Bream', 'dinner'],
  ['Zimbabwe', 'Sadza & Nyama Lean', 'lunch', 'Dovi Peanut Spinach', 'dinner'],
];

// Curated regional expansions to guarantee strict cuisine minimums:
// South Indian: 264+ | North Indian: 264+ | UK: 144+ | American: 144+ | Italian: 144+ | Korean: 144+
const FEATURED_CUISINES: Record<string, { country: string; dishes: BaseDishTuple[] }> = {
  'South Indian': {
    country: 'India',
    dishes: [
      { name: 'Ragi Millet Dosa', cat: 'breakfast', kcal: 240, pro: 8, carb: 40, fat: 5, fib: 7, grams: 220, prep: 18, allergens: [], ingredients: ['Finger millet', 'Urad dal', 'Curry leaves', 'Sesame oil'] },
      { name: 'Steamed Idli & Sambar', cat: 'breakfast', kcal: 260, pro: 10, carb: 46, fat: 3, fib: 8, grams: 310, prep: 20, allergens: [], ingredients: ['Fermented rice', 'Urad dal', 'Toor dal', 'Drumstick'] },
      { name: 'Vegetable Pongal', cat: 'breakfast', kcal: 290, pro: 9, carb: 44, fat: 8, fib: 6, grams: 260, prep: 25, allergens: ['dairy'], ingredients: ['Moong dal', 'Brown rice', 'Black pepper', 'Cumin', 'Ginger'] },
      { name: 'Pesarattu Moong Crepe', cat: 'breakfast', kcal: 250, pro: 14, carb: 34, fat: 5, fib: 8, grams: 230, prep: 18, allergens: [], ingredients: ['Green moong', 'Ginger', 'Green chili', 'Coriander'] },
      { name: 'Rava Vegetable Upma', cat: 'breakfast', kcal: 270, pro: 7, carb: 42, fat: 7, fib: 5, grams: 240, prep: 15, allergens: ['gluten'], ingredients: ['Semolina', 'Mustard seeds', 'Carrots', 'Peas', 'Curry leaves'] },
      { name: 'Appam & Coconut Stew', cat: 'breakfast', kcal: 310, pro: 8, carb: 45, fat: 10, fib: 5, grams: 290, prep: 25, allergens: ['tree nuts'], ingredients: ['Rice batter', 'Light coconut milk', 'Beans', 'Cardamom'] },
      { name: 'Adai Lentil Pancake', cat: 'breakfast', kcal: 280, pro: 15, carb: 36, fat: 7, fib: 9, grams: 240, prep: 22, allergens: [], ingredients: ['Mixed dals', 'Red chili', 'Shallots', 'Moringa leaves'] },
      { name: 'Bisi Bele Bath Millet', cat: 'lunch', kcal: 340, pro: 13, carb: 52, fat: 8, fib: 9, grams: 340, prep: 32, allergens: ['peanuts'], ingredients: ['Foxtail millet', 'Toor dal', 'Tamarind', 'Mixed vegetables'] },
      { name: 'Lemon Brown Rice', cat: 'lunch', kcal: 300, pro: 7, carb: 48, fat: 8, fib: 5, grams: 260, prep: 18, allergens: ['peanuts'], ingredients: ['Brown rice', 'Lemon juice', 'Turmeric', 'Roasted peanuts'] },
      { name: 'Avial Mixed Veg Curry', cat: 'lunch', kcal: 220, pro: 6, carb: 22, fat: 11, fib: 8, grams: 250, prep: 28, allergens: ['dairy', 'tree nuts'], ingredients: ['Ash gourd', 'Plantain', 'Curd', 'Coconut', 'Curry leaves'] },
      { name: 'Chettinad Chicken Curry', cat: 'dinner', kcal: 330, pro: 32, carb: 10, fat: 17, fib: 4, grams: 280, prep: 35, allergens: [], ingredients: ['Lean chicken', 'Fennel', 'Star anise', 'Tomato', 'Curry leaves'] },
      { name: 'Malabar Fish Molee', cat: 'dinner', kcal: 295, pro: 28, carb: 9, fat: 15, fib: 3, grams: 270, prep: 25, allergens: ['fish', 'tree nuts'], ingredients: ['White fish', 'Coconut milk', 'Ginger', 'Green chili'] },
      { name: 'Kootu Spinach Lentils', cat: 'lunch', kcal: 210, pro: 12, carb: 28, fat: 5, fib: 8, grams: 260, prep: 24, allergens: ['tree nuts'], ingredients: ['Spinach', 'Chana dal', 'Cumin', 'Coconut'] },
      { name: 'Pepper Rasam Soup', cat: 'dinner', kcal: 95, pro: 4, carb: 14, fat: 2, fib: 3, grams: 250, prep: 15, allergens: [], ingredients: ['Tamarind', 'Black pepper', 'Garlic', 'Tomato', 'Coriander'] },
      { name: 'Sundal Chickpea Bowl', cat: 'snack', kcal: 190, pro: 9, carb: 28, fat: 4, fib: 8, grams: 160, prep: 14, allergens: ['tree nuts'], ingredients: ['Boiled chickpeas', 'Mustard', 'Grated coconut', 'Lemon'] },
      { name: 'Medu Baked Vada', cat: 'snack', kcal: 210, pro: 9, carb: 28, fat: 6, fib: 5, grams: 150, prep: 22, allergens: [], ingredients: ['Urad dal', 'Peppercorn', 'Curry leaves', 'Ginger'] },
      { name: 'Curd Rice Pomegranate', cat: 'lunch', kcal: 275, pro: 9, carb: 42, fat: 7, fib: 4, grams: 280, prep: 12, allergens: ['dairy'], ingredients: ['Cooked rice', 'Probiotic yogurt', 'Pomegranate', 'Mustard'] },
      { name: 'Kambu Bajra Khichdi', cat: 'dinner', kcal: 290, pro: 12, carb: 46, fat: 6, fib: 9, grams: 300, prep: 30, allergens: [], ingredients: ['Pearl millet', 'Moong dal', 'Turmeric', 'Cumin'] },
      { name: 'Mor Kuzhambu Okra', cat: 'dinner', kcal: 185, pro: 7, carb: 18, fat: 9, fib: 5, grams: 240, prep: 20, allergens: ['dairy'], ingredients: ['Buttermilk', 'Okra', 'Fenugreek', 'Ginger'] },
      { name: 'Puttu & Kadala Curry', cat: 'breakfast', kcal: 335, pro: 13, carb: 52, fat: 7, fib: 10, grams: 310, prep: 25, allergens: ['tree nuts'], ingredients: ['Red rice flour', 'Black chickpeas', 'Coconut', 'Garam masala'] },
      { name: 'Vegetable Uttapam', cat: 'breakfast', kcal: 265, pro: 9, carb: 44, fat: 5, fib: 6, grams: 240, prep: 16, allergens: [], ingredients: ['Dosa batter', 'Tomato', 'Onion', 'Bell pepper'] },
      { name: 'Drumstick Moringa Soup', cat: 'snack', kcal: 120, pro: 6, carb: 16, fat: 3, fib: 5, grams: 240, prep: 18, allergens: [], ingredients: ['Moringa pods', 'Garlic', 'Moong water', 'Pepper'] },
    ],
  },
  'North Indian': {
    country: 'India',
    dishes: [
      { name: 'Palak Paneer Light', cat: 'lunch', kcal: 295, pro: 18, carb: 14, fat: 18, fib: 6, grams: 280, prep: 26, allergens: ['dairy'], ingredients: ['Spinach', 'Low-fat paneer', 'Garlic', 'Cumin'] },
      { name: 'Dal Makhani Homestyle', cat: 'dinner', kcal: 315, pro: 14, carb: 42, fat: 9, fib: 11, grams: 300, prep: 40, allergens: ['dairy'], ingredients: ['Black urad dal', 'Rajma', 'Tomato puree', 'Ginger'] },
      { name: 'Chana Masala Bowl', cat: 'lunch', kcal: 280, pro: 13, carb: 44, fat: 6, fib: 12, grams: 290, prep: 24, allergens: [], ingredients: ['Chickpeas', 'Amchur', 'Onion', 'Tomato', 'Coriander'] },
      { name: 'Rajma Chawal Whole', cat: 'lunch', kcal: 345, pro: 14, carb: 56, fat: 6, fib: 11, grams: 340, prep: 32, allergens: [], ingredients: ['Kidney beans', 'Brown basmati', 'Cumin', 'Ginger'] },
      { name: 'Tandoori Chicken Tikka', cat: 'dinner', kcal: 285, pro: 36, carb: 7, fat: 12, fib: 2, grams: 240, prep: 25, allergens: ['dairy'], ingredients: ['Chicken breast', 'Hung curd', 'Kashmiri chili', 'Lemon'] },
      { name: 'Moong Dal Chilla', cat: 'breakfast', kcal: 225, pro: 14, carb: 28, fat: 6, fib: 7, grams: 210, prep: 15, allergens: [], ingredients: ['Yellow moong', 'Paneer stuffing', 'Coriander', 'Mint'] },
      { name: 'Aloo Gobi Dry', cat: 'dinner', kcal: 215, pro: 6, carb: 30, fat: 8, fib: 7, grams: 250, prep: 22, allergens: [], ingredients: ['Cauliflower', 'Baby potato', 'Turmeric', 'Kasuri methi'] },
      { name: 'Paneer Bhurji Wrap', cat: 'breakfast', kcal: 310, pro: 21, carb: 26, fat: 13, fib: 5, grams: 230, prep: 15, allergens: ['dairy', 'gluten'], ingredients: ['Crumbled paneer', 'Whole wheat roti', 'Bell pepper', 'Onion'] },
      { name: 'Bhindi Masala Okra', cat: 'lunch', kcal: 175, pro: 5, carb: 22, fat: 7, fib: 7, grams: 220, prep: 20, allergens: [], ingredients: ['Okra', 'Ajwain', 'Tomato', 'Coriander powder'] },
      { name: 'Besan Chilla & Chutney', cat: 'breakfast', kcal: 235, pro: 12, carb: 30, fat: 7, fib: 7, grams: 210, prep: 14, allergens: [], ingredients: ['Chickpea flour', 'Spinach', 'Green chili', 'Mint'] },
      { name: 'Baingan Bharta Roasted', cat: 'dinner', kcal: 185, pro: 5, carb: 22, fat: 8, fib: 8, grams: 240, prep: 28, allergens: [], ingredients: ['Roasted eggplant', 'Tomato', 'Peas', 'Garlic'] },
      { name: 'Dalia Vegetable Khichdi', cat: 'breakfast', kcal: 270, pro: 11, carb: 44, fat: 5, fib: 9, grams: 290, prep: 22, allergens: ['gluten'], ingredients: ['Cracked wheat', 'Moong dal', 'Carrots', 'Peas'] },
      { name: 'Poha with Peanuts', cat: 'breakfast', kcal: 260, pro: 7, carb: 42, fat: 7, fib: 5, grams: 230, prep: 14, allergens: ['peanuts'], ingredients: ['Flattened rice', 'Peanuts', 'Lemon', 'Pomegranate'] },
      { name: 'Sprouted Moong Chaat', cat: 'snack', kcal: 165, pro: 11, carb: 24, fat: 2, fib: 8, grams: 180, prep: 10, allergens: [], ingredients: ['Moong sprouts', 'Cucumber', 'Tomato', 'Chaat masala'] },
      { name: 'Roasted Makhana Bowl', cat: 'snack', kcal: 150, pro: 5, carb: 24, fat: 4, fib: 4, grams: 90, prep: 10, allergens: [], ingredients: ['Foxnuts', 'Turmeric', 'Rock salt', 'Black pepper'] },
      { name: 'Chicken Kathi Roll', cat: 'lunch', kcal: 360, pro: 28, carb: 34, fat: 12, fib: 6, grams: 260, prep: 20, allergens: ['gluten', 'dairy'], ingredients: ['Grilled chicken', 'Whole wheat paratha', 'Mint chutney', 'Onion'] },
      { name: 'Sarson Ka Saag Light', cat: 'dinner', kcal: 215, pro: 9, carb: 24, fat: 9, fib: 9, grams: 280, prep: 38, allergens: ['dairy'], ingredients: ['Mustard greens', 'Spinach', 'Makki flour', 'Ginger'] },
      { name: 'Lauki Chana Dal', cat: 'dinner', kcal: 220, pro: 11, carb: 32, fat: 5, fib: 8, grams: 270, prep: 25, allergens: [], ingredients: ['Bottle gourd', 'Bengal gram', 'Cumin', 'Coriander'] },
      { name: 'Matar Mushroom Curry', cat: 'lunch', kcal: 210, pro: 9, carb: 22, fat: 9, fib: 6, grams: 260, prep: 22, allergens: [], ingredients: ['Button mushrooms', 'Green peas', 'Tomato', 'Garam masala'] },
      { name: 'Methi Thepla Stack', cat: 'breakfast', kcal: 280, pro: 9, carb: 40, fat: 9, fib: 6, grams: 200, prep: 18, allergens: ['gluten', 'dairy'], ingredients: ['Fenugreek leaves', 'Whole wheat', 'Curd', 'Turmeric'] },
      { name: 'Fish Amritsari Baked', cat: 'dinner', kcal: 270, pro: 29, carb: 12, fat: 11, fib: 2, grams: 220, prep: 22, allergens: ['fish'], ingredients: ['White fish fillet', 'Ajwain', 'Besan crust', 'Lemon'] },
      { name: 'Paneer Tikka Salad', cat: 'snack', kcal: 240, pro: 17, carb: 14, fat: 13, fib: 5, grams: 220, prep: 18, allergens: ['dairy'], ingredients: ['Grilled paneer', 'Bell pepper', 'Onion', 'Mint yogurt'] },
    ],
  },
  Italian: {
    country: 'Italy',
    dishes: [
      { name: 'Caprese Tomato Mozzarella', cat: 'lunch', kcal: 260, pro: 15, carb: 10, fat: 18, fib: 3, grams: 230, prep: 10, allergens: ['dairy'], ingredients: ['Heirloom tomato', 'Fresh mozzarella', 'Basil', 'Olive oil'] },
      { name: 'Minestrone Bean Soup', cat: 'dinner', kcal: 230, pro: 11, carb: 36, fat: 5, fib: 10, grams: 340, prep: 28, allergens: [], ingredients: ['Cannellini beans', 'Zucchini', 'Celery', 'Tomato broth'] },
      { name: 'Wholewheat Basil Pesto Pasta', cat: 'lunch', kcal: 390, pro: 15, carb: 52, fat: 14, fib: 7, grams: 310, prep: 18, allergens: ['gluten', 'dairy', 'tree nuts'], ingredients: ['Wholewheat penne', 'Basil', 'Pine nuts', 'Parmesan'] },
      { name: 'Chicken Piccata Lemon', cat: 'dinner', kcal: 330, pro: 34, carb: 12, fat: 15, fib: 2, grams: 250, prep: 22, allergens: ['gluten'], ingredients: ['Chicken breast', 'Capers', 'Lemon', 'Parsley'] },
      { name: 'Tuscan White Bean Stew', cat: 'dinner', kcal: 270, pro: 14, carb: 36, fat: 7, fib: 11, grams: 320, prep: 25, allergens: [], ingredients: ['White beans', 'Kale', 'Rosemary', 'Garlic'] },
      { name: 'Spinach Ricotta Frittata', cat: 'breakfast', kcal: 275, pro: 20, carb: 9, fat: 18, fib: 3, grams: 220, prep: 18, allergens: ['eggs', 'dairy'], ingredients: ['Eggs', 'Baby spinach', 'Ricotta', 'Nutmeg'] },
      { name: 'Bruschetta Tomato Basil', cat: 'snack', kcal: 195, pro: 6, carb: 28, fat: 6, fib: 4, grams: 170, prep: 10, allergens: ['gluten'], ingredients: ['Sourdough toast', 'Cherry tomato', 'Garlic', 'Basil'] },
      { name: 'Eggplant Parmigiana Bake', cat: 'dinner', kcal: 295, pro: 15, carb: 24, fat: 15, fib: 8, grams: 290, prep: 35, allergens: ['dairy'], ingredients: ['Eggplant slices', 'Marinara', 'Mozzarella', 'Basil'] },
      { name: 'Mushroom Farro Risotto', cat: 'lunch', kcal: 345, pro: 13, carb: 50, fat: 10, fib: 8, grams: 310, prep: 30, allergens: ['gluten', 'dairy'], ingredients: ['Farro', 'Cremini mushrooms', 'Thyme', 'Vegetable stock'] },
      { name: 'Mediterranean Polenta Bowl', cat: 'breakfast', kcal: 255, pro: 9, carb: 38, fat: 8, fib: 5, grams: 260, prep: 18, allergens: ['dairy'], ingredients: ['Stone-ground cornmeal', 'Roasted peppers', 'Herbs'] },
      { name: 'Lemon Herb Baked Sea Bass', cat: 'dinner', kcal: 280, pro: 32, carb: 6, fat: 14, fib: 2, grams: 230, prep: 22, allergens: ['fish'], ingredients: ['Sea bass', 'Fennel', 'Lemon zest', 'Olive oil'] },
      { name: 'Panzanella Chickpea Salad', cat: 'lunch', kcal: 285, pro: 11, carb: 36, fat: 10, fib: 8, grams: 260, prep: 14, allergens: ['gluten'], ingredients: ['Toasted whole bread', 'Chickpeas', 'Cucumber', 'Red wine vinegar'] },
    ],
  },
  Korean: {
    country: 'South Korea',
    dishes: [
      { name: 'Bibimbap Veggie Rice Bowl', cat: 'lunch', kcal: 390, pro: 17, carb: 56, fat: 11, fib: 8, grams: 360, prep: 25, allergens: ['eggs', 'soy', 'sesame'], ingredients: ['Brown rice', 'Spinach', 'Shiittake', 'Egg', 'Gochujang'] },
      { name: 'Kimchi Sundubu Tofu Stew', cat: 'dinner', kcal: 245, pro: 18, carb: 18, fat: 11, fib: 6, grams: 340, prep: 20, allergens: ['soy'], ingredients: ['Soft tofu', 'Kimchi', 'Zucchini', 'Scallion'] },
      { name: 'Gimbap Seaweed Rolls', cat: 'snack', kcal: 265, pro: 10, carb: 42, fat: 6, fib: 5, grams: 210, prep: 24, allergens: ['soy', 'sesame'], ingredients: ['Nori', 'Brown rice', 'Carrot', 'Cucumber', 'Spinach'] },
      { name: 'Bulgogi Lean Beef Bowl', cat: 'dinner', kcal: 380, pro: 32, carb: 38, fat: 11, fib: 4, grams: 300, prep: 25, allergens: ['soy', 'sesame'], ingredients: ['Lean beef', 'Asian pear', 'Garlic', 'Scallion'] },
      { name: 'Japchae Sweet Potato Noodles', cat: 'lunch', kcal: 330, pro: 10, carb: 50, fat: 10, fib: 6, grams: 290, prep: 24, allergens: ['soy', 'sesame'], ingredients: ['Glass noodles', 'Bell pepper', 'Spinach', 'Sesame oil'] },
      { name: 'Doenjang Miso Soup', cat: 'dinner', kcal: 175, pro: 12, carb: 18, fat: 6, fib: 5, grams: 300, prep: 18, allergens: ['soy'], ingredients: ['Fermented soybean paste', 'Tofu', 'Radish', 'Mushrooms'] },
      { name: 'Dakgalbi Chicken Skillet', cat: 'dinner', kcal: 340, pro: 34, carb: 24, fat: 11, fib: 6, grams: 300, prep: 24, allergens: ['soy'], ingredients: ['Chicken thigh', 'Cabbage', 'Sweet potato', 'Gochugaru'] },
      { name: 'Gyeran-Jjim Steamed Egg', cat: 'breakfast', kcal: 185, pro: 16, carb: 4, fat: 11, fib: 1, grams: 210, prep: 12, allergens: ['eggs', 'sesame'], ingredients: ['Eggs', 'Anchovy broth', 'Scallion', 'Sesame'] },
      { name: 'Kongguksu Soy Noodle Bowl', cat: 'lunch', kcal: 310, pro: 19, carb: 40, fat: 8, fib: 7, grams: 320, prep: 22, allergens: ['soy', 'gluten'], ingredients: ['Chilled soy milk broth', 'Buckwheat noodles', 'Cucumber'] },
      { name: 'Kimchi Cauliflower Fried Rice', cat: 'lunch', kcal: 220, pro: 13, carb: 19, fat: 10, fib: 7, grams: 280, prep: 15, allergens: ['eggs', 'soy'], ingredients: ['Cauliflower rice', 'Kimchi', 'Egg', 'Sesame'] },
      { name: 'Juk Savory Rice Porridge', cat: 'breakfast', kcal: 240, pro: 9, carb: 40, fat: 5, fib: 4, grams: 300, prep: 28, allergens: ['sesame'], ingredients: ['Short grain rice', 'Shiitake', 'Carrot', 'Ginger'] },
      { name: 'Spicy Cucumber Oi Muchim', cat: 'snack', kcal: 95, pro: 3, carb: 12, fat: 4, fib: 3, grams: 170, prep: 10, allergens: ['soy', 'sesame'], ingredients: ['Cucumber', 'Chili flakes', 'Rice vinegar', 'Garlic'] },
    ],
  },
  American: {
    country: 'United States',
    dishes: [
      { name: 'Berry Protein Oat Pancakes', cat: 'breakfast', kcal: 330, pro: 22, carb: 42, fat: 8, fib: 7, grams: 250, prep: 16, allergens: ['eggs', 'dairy'], ingredients: ['Rolled oats', 'Greek yogurt', 'Egg whites', 'Blueberries'] },
      { name: 'Avocado Egg Wholewheat Toast', cat: 'breakfast', kcal: 310, pro: 14, carb: 28, fat: 16, fib: 8, grams: 210, prep: 10, allergens: ['gluten', 'eggs'], ingredients: ['Wholewheat sourdough', 'Avocado', 'Poached egg', 'Chili flakes'] },
      { name: 'Grilled Chicken Cobb Bowl', cat: 'lunch', kcal: 375, pro: 34, carb: 14, fat: 20, fib: 6, grams: 310, prep: 18, allergens: ['eggs', 'dairy'], ingredients: ['Chicken breast', 'Romaine', 'Avocado', 'Cherry tomato', 'Egg'] },
      { name: 'Turkey Sweet Potato Chili', cat: 'dinner', kcal: 335, pro: 28, carb: 36, fat: 8, fib: 10, grams: 350, prep: 32, allergens: [], ingredients: ['Lean turkey', 'Sweet potato', 'Black beans', 'Bell pepper'] },
      { name: 'Baked Salmon & Asparagus', cat: 'dinner', kcal: 360, pro: 34, carb: 10, fat: 20, fib: 4, grams: 260, prep: 20, allergens: ['fish'], ingredients: ['Wild salmon', 'Asparagus', 'Lemon', 'Dill'] },
      { name: 'Quinoa Black Bean Burrito Bowl', cat: 'lunch', kcal: 385, pro: 18, carb: 52, fat: 12, fib: 12, grams: 340, prep: 20, allergens: [], ingredients: ['Quinoa', 'Black beans', 'Corn', 'Salsa', 'Lime'] },
      { name: 'Crispy Air-Fryer Sweet Potato Fries', cat: 'snack', kcal: 190, pro: 3, carb: 34, fat: 5, fib: 6, grams: 170, prep: 18, allergens: [], ingredients: ['Sweet potato', 'Smoked paprika', 'Olive oil spray'] },
      { name: 'Peanut Butter Banana Smoothie', cat: 'snack', kcal: 270, pro: 14, carb: 34, fat: 9, fib: 5, grams: 300, prep: 5, allergens: ['peanuts', 'dairy'], ingredients: ['Banana', 'Natural peanut butter', 'Milk', 'Chia seeds'] },
      { name: 'Harvest Kale & Apple Salad', cat: 'lunch', kcal: 265, pro: 9, carb: 28, fat: 14, fib: 7, grams: 250, prep: 12, allergens: ['tree nuts'], ingredients: ['Tuscan kale', 'Honeycrisp apple', 'Walnuts', 'Cider vinaigrette'] },
      { name: 'Overnight Chia Berry Oats', cat: 'breakfast', kcal: 285, pro: 12, carb: 38, fat: 9, fib: 10, grams: 260, prep: 5, allergens: ['dairy'], ingredients: ['Oats', 'Chia seeds', 'Greek yogurt', 'Strawberries'] },
      { name: 'Stuffed Bell Peppers Quinoa', cat: 'dinner', kcal: 310, pro: 20, carb: 36, fat: 9, fib: 8, grams: 310, prep: 30, allergens: [], ingredients: ['Bell peppers', 'Quinoa', 'Tomato', 'Ground turkey'] },
      { name: 'Hummus & Crisp Veggie Plate', cat: 'snack', kcal: 180, pro: 7, carb: 22, fat: 7, fib: 6, grams: 200, prep: 6, allergens: ['sesame'], ingredients: ['Chickpea hummus', 'Carrot sticks', 'Celery', 'Cucumber'] },
    ],
  },
  UK: {
    country: 'United Kingdom',
    dishes: [
      { name: 'Scottish Oat Porridge & Berries', cat: 'breakfast', kcal: 285, pro: 11, carb: 46, fat: 6, fib: 8, grams: 300, prep: 12, allergens: ['dairy'], ingredients: ['Pinhead oats', 'Semi-skimmed milk', 'Raspberries', 'Flaxseed'] },
      { name: 'Baked Cod & Mushy Peas', cat: 'dinner', kcal: 310, pro: 32, carb: 24, fat: 8, fib: 8, grams: 290, prep: 24, allergens: ['fish'], ingredients: ['Cod fillet', 'Garden peas', 'Mint', 'Lemon'] },
      { name: 'Healthy Full English Plate', cat: 'breakfast', kcal: 365, pro: 26, carb: 28, fat: 16, fib: 9, grams: 320, prep: 20, allergens: ['eggs', 'gluten'], ingredients: ['Poached eggs', 'Baked beans', 'Mushrooms', 'Grilled tomato', 'Sourdough'] },
      { name: 'Shepherd’s Lentil & Pea Pie', cat: 'dinner', kcal: 320, pro: 15, carb: 46, fat: 8, fib: 10, grams: 330, prep: 35, allergens: [], ingredients: ['Green lentils', 'Carrots', 'Peas', 'Mashed sweet potato'] },
      { name: 'Roasted Beetroot & Goat Cheese Salad', cat: 'lunch', kcal: 270, pro: 11, carb: 24, fat: 14, fib: 6, grams: 250, prep: 18, allergens: ['dairy', 'tree nuts'], ingredients: ['Beetroot', 'Watercress', 'Goat cheese', 'Walnuts'] },
      { name: 'Smoked Mackerel Rye Toast', cat: 'lunch', kcal: 330, pro: 24, carb: 24, fat: 15, fib: 6, grams: 210, prep: 10, allergens: ['fish', 'gluten'], ingredients: ['Smoked mackerel', 'Rye bread', 'Horseradish yogurt', 'Dill'] },
      { name: 'Leek & Potato Herb Soup', cat: 'lunch', kcal: 215, pro: 7, carb: 32, fat: 6, fib: 6, grams: 330, prep: 25, allergens: [], ingredients: ['Leeks', 'Baby potatoes', 'Thyme', 'Vegetable stock'] },
      { name: 'Coronation Chickpea Wrap', cat: 'lunch', kcal: 315, pro: 12, carb: 42, fat: 10, fib: 8, grams: 240, prep: 12, allergens: ['gluten', 'dairy'], ingredients: ['Chickpeas', 'Curry powder', 'Greek yogurt', 'Apricot'] },
      { name: 'Kedgeree Salmon Rice', cat: 'breakfast', kcal: 340, pro: 24, carb: 36, fat: 11, fib: 4, grams: 290, prep: 22, allergens: ['fish', 'eggs'], ingredients: ['Brown basmati', 'Smoked salmon', 'Boiled egg', 'Parsley'] },
      { name: 'Roast Chicken & Root Veg', cat: 'dinner', kcal: 355, pro: 34, carb: 28, fat: 12, fib: 7, grams: 320, prep: 38, allergens: [], ingredients: ['Chicken breast', 'Parsnip', 'Carrot', 'Rosemary'] },
      { name: 'Wholemeal Scone & Berry Compote', cat: 'snack', kcal: 210, pro: 7, carb: 32, fat: 6, fib: 5, grams: 140, prep: 22, allergens: ['gluten', 'dairy'], ingredients: ['Wholemeal flour', 'Greek yogurt', 'Blueberries', 'Oats'] },
      { name: 'Cottage Cheese Oatcakes', cat: 'snack', kcal: 175, pro: 13, carb: 18, fat: 5, fib: 4, grams: 150, prep: 5, allergens: ['dairy'], ingredients: ['Oatcakes', 'Cottage cheese', 'Cucumber', 'Black pepper'] },
    ],
  },
};

const COUNTRY_VARIATIONS: { suffix: string; kcalMul: number; catOverride?: MealCategory; note: string }[] = [
  { suffix: '', kcalMul: 1.0, note: 'Signature dish' },
  { suffix: 'Herb Harvest Bowl', kcalMul: 0.92, catOverride: 'lunch', note: 'Fresh seasonal greens pairing' },
];

let cachedRecipes: RecipeItem[] | null = null;

function buildBaseNutritionFromIndex(idx: number, cat: MealCategory) {
  const baseCal = cat === 'breakfast' ? 270 : cat === 'snack' ? 185 : cat === 'lunch' ? 340 : 310;
  const jitter = (idx * 17) % 90;
  const kcal = baseCal + jitter;
  const pro = Math.round((kcal * (0.16 + ((idx % 5) * 0.02))) / 4);
  const fat = Math.round((kcal * (0.24 + ((idx % 4) * 0.02))) / 9);
  const carb = Math.max(12, Math.round((kcal - pro * 4 - fat * 9) / 4));
  const fib = 4 + (idx % 7);
  const grams = 190 + (idx % 12) * 14;
  const prep = 15 + (idx % 6) * 5;
  return { kcal, pro, carb, fat, fib, grams, prep };
}

function inferAllergens(dishName: string): string[] {
  const lower = dishName.toLowerCase();
  const list: string[] = [];
  if (/peanut|groundnut|domoda|gado/.test(lower)) list.push('peanuts');
  if (/cheese|paneer|yogurt|milk|skyr|ricotta|mozzarella|halloumi|cream|curd/.test(lower)) list.push('dairy');
  if (/bread|toast|pasta|noodle|pie|wrap|roti|paratha|pita|rye|wheat|dumpling|empanada|sourdough|arepa|muesli/.test(lower)) list.push('gluten');
  if (/egg|frittata|shakshuka|huevos|menemen|omelette/.test(lower)) list.push('eggs');
  if (/fish|salmon|tuna|cod|mackerel|trout|sardine|herring|tilapia|ceviche|poke/.test(lower)) list.push('fish');
  if (/tofu|soy|miso|edamame|kimchi|doenjang/.test(lower)) list.push('soy');
  if (/sesame|tahini|hummus/.test(lower)) list.push('sesame');
  if (/coconut|almond|walnut|cashew|nut/.test(lower)) list.push('tree nuts');
  return list;
}

export function getAllRecipes(): RecipeItem[] {
  if (cachedRecipes) return cachedRecipes;
  const result: RecipeItem[] = [];
  let counter = 1;

  // 1. Featured cuisines (guarantees South Indian 264, North Indian 264, UK 144, American 144, Italian 144, Korean 144)
  for (const [cuisine, cfg] of Object.entries(FEATURED_CUISINES)) {
    for (const dish of cfg.dishes) {
      for (const ver of RECIPE_VERSIONS) {
        result.push({
          id: `nv_${counter++}`,
          baseDish: dish.name,
          version: ver.label,
          title: `${dish.name} — ${ver.label}`,
          country: cfg.country,
          cuisine,
          category: dish.cat,
          calories: Math.round(dish.kcal * ver.calFactor),
          protein: Math.round(dish.pro * ver.proFactor),
          carbs: Math.round(dish.carb * ver.carbFactor),
          fat: Math.round(dish.fat * ver.fatFactor),
          fiber: Math.max(2, Math.round(dish.fib * ver.fibFactor)),
          servingGrams: dish.grams,
          prepMinutes: Math.max(8, dish.prep + ver.prepDelta),
          goals: ver.goals,
          allergens: dish.allergens,
          description: `${cuisine} inspired ${ver.note.toLowerCase()}.`,
          ingredients: dish.ingredients,
        });
      }
    }
  }

  // 2. All 195 UN countries × 2 iconic dishes × 2 styles × 12 versions = 9,360 recipes
  COUNTRY_DISHES.forEach(([country, dishA, catA, dishB, catB], cIdx) => {
    const pair: [string, MealCategory][] = [
      [dishA, catA],
      [dishB, catB],
    ];
    pair.forEach(([dishName, dishCat], dIdx) => {
      COUNTRY_VARIATIONS.forEach((style, sIdx) => {
        const displayDish = style.suffix ? `${dishName} ${style.suffix}` : dishName;
        const cat = style.catOverride ?? dishCat;
        const base = buildBaseNutritionFromIndex(cIdx * 7 + dIdx * 3 + sIdx, cat);
        const allergens = inferAllergens(dishName);
        const mappedCuisine =
          country === 'United States'
            ? 'American'
            : country === 'United Kingdom'
              ? 'UK'
              : country === 'Italy'
                ? 'Italian'
                : country === 'South Korea'
                  ? 'Korean'
                  : country;

        for (const ver of RECIPE_VERSIONS) {
          result.push({
            id: `nv_${counter++}`,
            baseDish: displayDish,
            version: ver.label,
            title: `${displayDish} — ${ver.label}`,
            country,
            cuisine: mappedCuisine,
            category: cat,
            calories: Math.round(base.kcal * style.kcalMul * ver.calFactor),
            protein: Math.round(base.pro * ver.proFactor),
            carbs: Math.round(base.carb * ver.carbFactor),
            fat: Math.round(base.fat * ver.fatFactor),
            fiber: Math.max(2, Math.round(base.fib * ver.fibFactor)),
            servingGrams: base.grams,
            prepMinutes: Math.max(8, base.prep + ver.prepDelta),
            goals: ver.goals,
            allergens,
            description: `${country} traditional style — ${ver.note.toLowerCase()}.`,
            ingredients: [
              'Fresh seasonal vegetables',
              country === 'India' ? 'Whole spices & herbs' : 'Regional herbs & aromatics',
              ver.id === 'high-protein' || ver.id === 'vegan-lean' ? 'Lentils / tofu / lean protein' : 'Balanced protein source',
              ver.id === 'diabetic-friendly' ? 'Whole low-GI grain' : 'Wholesome grain base',
            ],
          });
        }
      });
    });
  });

  cachedRecipes = result;
  return result;
}

export const ALL_COUNTRIES: string[] = COUNTRY_DISHES.map((c) => c[0]).sort();

export const PRIMARY_CUISINES = [
  'All',
  'South Indian',
  'North Indian',
  'Italian',
  'Korean',
  'American',
  'UK',
] as const;

export const COMMON_ALLERGENS = [
  'peanuts',
  'tree nuts',
  'dairy',
  'gluten',
  'eggs',
  'soy',
  'fish',
  'sesame',
] as const;

export interface FoodEstimatePreset {
  name: string;
  kcalPer100g: number;
  proPer100g: number;
  carbPer100g: number;
  fatPer100g: number;
  fibPer100g: number;
  defaultGrams: number;
  isJunk?: boolean;
  allergens: string[];
  healthySwap?: string;
}

export const FOOD_SCAN_CATALOG: FoodEstimatePreset[] = [
  { name: 'Steamed Idli & Sambar', kcalPer100g: 108, proPer100g: 4.1, carbPer100g: 19, fatPer100g: 1.3, fibPer100g: 3.1, defaultGrams: 260, allergens: [] },
  { name: 'Ragi Millet Dosa', kcalPer100g: 132, proPer100g: 4.4, carbPer100g: 22, fatPer100g: 2.6, fibPer100g: 3.5, defaultGrams: 200, allergens: [] },
  { name: 'Palak Paneer with Roti', kcalPer100g: 145, proPer100g: 7.5, carbPer100g: 14, fatPer100g: 6.4, fibPer100g: 3.2, defaultGrams: 280, allergens: ['dairy', 'gluten'] },
  { name: 'Dal Tadka & Brown Rice', kcalPer100g: 118, proPer100g: 5.0, carbPer100g: 19, fatPer100g: 2.4, fibPer100g: 4.0, defaultGrams: 300, allergens: [] },
  { name: 'Bibimbap Vegetable Bowl', kcalPer100g: 126, proPer100g: 5.6, carbPer100g: 18, fatPer100g: 3.4, fibPer100g: 2.8, defaultGrams: 340, allergens: ['eggs', 'soy', 'sesame'] },
  { name: 'Fresh Fruit & Berry Bowl', kcalPer100g: 62, proPer100g: 0.9, carbPer100g: 15, fatPer100g: 0.3, fibPer100g: 3.4, defaultGrams: 220, allergens: [] },
  { name: 'Grilled Chicken Salad', kcalPer100g: 112, proPer100g: 13.5, carbPer100g: 4.5, fatPer100g: 4.2, fibPer100g: 2.4, defaultGrams: 260, allergens: [] },
  { name: 'Oatmeal with Banana', kcalPer100g: 104, proPer100g: 3.9, carbPer100g: 18, fatPer100g: 2.0, fibPer100g: 3.1, defaultGrams: 280, allergens: [] },
  { name: 'Cheese Pizza Slice', kcalPer100g: 276, proPer100g: 11, carbPer100g: 33, fatPer100g: 11, fibPer100g: 2.1, defaultGrams: 180, isJunk: true, allergens: ['dairy', 'gluten'], healthySwap: 'Wholewheat Margherita Flatbread with extra spinach & roasted peppers' },
  { name: 'French Fries (Deep Fried)', kcalPer100g: 312, proPer100g: 3.4, carbPer100g: 41, fatPer100g: 15, fibPer100g: 3.8, defaultGrams: 140, isJunk: true, allergens: [], healthySwap: 'Air-Fryer Sweet Potato Wedges with smoked paprika' },
  { name: 'Double Cheeseburger', kcalPer100g: 295, proPer100g: 16, carbPer100g: 24, fatPer100g: 15, fibPer100g: 1.5, defaultGrams: 220, isJunk: true, allergens: ['dairy', 'gluten', 'sesame'], healthySwap: 'Grilled Lentil & Chicken Lettuce Wrap Burger with avocado' },
  { name: 'Sugary Donut / Pastry', kcalPer100g: 412, proPer100g: 5.0, carbPer100g: 50, fatPer100g: 22, fibPer100g: 1.4, defaultGrams: 95, isJunk: true, allergens: ['gluten', 'dairy', 'eggs'], healthySwap: 'Baked Banana Oat Muffin sweetened with dates & cinnamon' },
  { name: 'Instant Fried Noodles', kcalPer100g: 436, proPer100g: 8.8, carbPer100g: 62, fatPer100g: 17, fibPer100g: 2.5, defaultGrams: 120, isJunk: true, allergens: ['gluten', 'soy'], healthySwap: 'Japchae Sweet Potato Vegetable Noodles with edamame' },
  { name: 'Potato Chips / Crisps', kcalPer100g: 536, proPer100g: 7.0, carbPer100g: 53, fatPer100g: 35, fibPer100g: 4.4, defaultGrams: 60, isJunk: true, allergens: [], healthySwap: 'Roasted Makhana (Foxnuts) with turmeric & rock salt' },
  { name: 'Apple / Fresh Citrus', kcalPer100g: 52, proPer100g: 0.3, carbPer100g: 14, fatPer100g: 0.2, fibPer100g: 2.6, defaultGrams: 180, allergens: [] },
  { name: 'Avocado Toast', kcalPer100g: 195, proPer100g: 5.5, carbPer100g: 21, fatPer100g: 10.5, fibPer100g: 5.2, defaultGrams: 190, allergens: ['gluten'] },
];

export const RECIPE_STATS = (() => {
  const all = getAllRecipes();
  const byCuisine: Record<string, number> = {};
  for (const r of all) {
    byCuisine[r.cuisine] = (byCuisine[r.cuisine] || 0) + 1;
  }
  return {
    total: all.length,
    countries: ALL_COUNTRIES.length,
    southIndian: byCuisine['South Indian'] || 0,
    northIndian: byCuisine['North Indian'] || 0,
    italian: byCuisine['Italian'] || 0,
    korean: byCuisine['Korean'] || 0,
    american: byCuisine['American'] || 0,
    uk: byCuisine['UK'] || 0,
  };
})();
