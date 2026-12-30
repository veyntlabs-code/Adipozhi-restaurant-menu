import bcrypt from "bcryptjs";
import fs from "fs";
import crypto from "crypto";

const generateId = () => crypto.randomBytes(12).toString("hex");

const categories = [
  "SOUPS",
  "EGG SPECIAL",
  "VEG STARTERS",
  "NON VEG STARTERS - CHICKEN",
  "NON VEG STARTERS - MUTTON",
  "NON VEG STARTERS - BEEF",
  "NON VEG STARTERS - SEA FOODS",
  "ARABIAN STARTERS",
  "ARABIAN SPICY'S",
  "PULAOS",
  "BIRIYANI'S",
  "FAMILY PACK (ONLY PARCEL)",
  "CHETTINADU MASALAS",
  "INDIAN GRAVY & MASALA",
  "CHINESE RICE / NOODLES",
  "INDIAN BREADS",
  "SPECIAL ITEMS",
  "PAROTTA VARIETIES",
  "SHAWARMA",
  "FRESH JUICE",
  "MOJITO",
  "ICE CREAMS",
];

// Map renamed category labels back to existing IDs when re-seeding an existing data.json
const legacyCategoryAliases = {
  "NON VEG STARTERS - CHICKEN": "NON-VEG STARTERS — CHICKEN",
  "NON VEG STARTERS - MUTTON": "NON-VEG STARTERS — MUTTON",
  "NON VEG STARTERS - BEEF": "NON-VEG STARTERS — BEEF",
  "NON VEG STARTERS - SEA FOODS": "NON-VEG STARTERS — SEAFOODS",
  "FAMILY PACK (ONLY PARCEL)": "FAMILY PACK — ONLY PARCEL",
};

const categoryDefaultImages = {
  "SOUPS": "/menu-items/01-soups/chicken-manchow-soup.webp",
  "EGG SPECIAL": "/menu-items/02-egg-special/egg-mass.webp",
  "VEG STARTERS": "/menu-items/03-veg-starters/paneer-65.webp",
  "NON VEG STARTERS - CHICKEN": "/menu-items/04-non-veg-starters-chicken/chicken-65-b-b-l.webp",
  "NON VEG STARTERS - MUTTON": "/menu-items/05-non-veg-starters-mutton/mutton-chukka.webp",
  "NON VEG STARTERS - BEEF": "/menu-items/06-non-veg-starters-beef/beef-chukka.webp",
  "NON VEG STARTERS - SEA FOODS": "/menu-items/07-non-veg-starters-seafood/prawn-pepper-fry.webp",
  "ARABIAN STARTERS": "/menu-items/08-arabian-starters/al-faham-h-f.webp",
  "ARABIAN SPICY'S": "/menu-items/09-arabian-spicy-specials/chicken-tikka.webp",
  "PULAOS": "/menu-items/10-pulaos/chicken-pulao.webp",
  "BIRIYANI'S": "/menu-items/11-biriyanis/chicken-dum-biriyani.webp",
  "FAMILY PACK (ONLY PARCEL)": "/menu-items/12-family-pack-only-parcel/half-bucket-chicken-biriyani.webp",
  "CHETTINADU MASALAS": "/menu-items/13-chettinadu-masalas/chicken-chettinadu-masala.webp",
  "INDIAN GRAVY & MASALA": "/menu-items/14-indian-gravy-and-masala/paneer-butter-masala.webp",
  "CHINESE RICE / NOODLES": "/menu-items/15-chinese-rice-and-noodles/chicken-rice-noodles.webp",
  "INDIAN BREADS": "/menu-items/16-indian-breads/butter-naan.webp",
  "SPECIAL ITEMS": "/menu-items/04-non-veg-starters-chicken/chicken-maharaja.webp",
  "PAROTTA VARIETIES": "/menu-items/18-parotta-varieties/parotta-1-pc.webp",
  "SHAWARMA": "/adipozhi-rose-logo.jpg",
  "FRESH JUICE": "/menu-items/19-fresh-juice/lemon-mint.webp",
  "MOJITO": "/menu-items/20-mojito/blue-curacao.webp",
  "ICE CREAMS": "/menu-items/21-ice-creams/butterscotch.webp",
};

const menuData = [
  // 1. SOUPS (6)
  { cat: "SOUPS", name: "Veg Clear Soup", price: 60, type: "VEG", description: "Light clear vegetable broth, clean and soothing.", image: "/menu-items/01-soups/veg-clear-soup.webp" },
  { cat: "SOUPS", name: "Hot & Sour Veg Soup", price: 80, type: "VEG", description: "Tangy, spicy vegetable soup with bold flavours.", image: "/menu-items/01-soups/hot-and-sour-veg-soup.webp" },
  { cat: "SOUPS", name: "Hot & Sour Chicken Soup", price: 100, type: "NON_VEG", description: "Tangy, spicy chicken soup with bold flavours.", image: "/menu-items/01-soups/hot-and-sour-chicken-soup.webp" },
  { cat: "SOUPS", name: "Sweet Corn Veg Soup", price: 80, type: "VEG", description: "Sweet corn soup with tender vegetables.", image: "/menu-items/01-soups/sweet-corn-veg-soup.webp" },
  { cat: "SOUPS", name: "Sweet Corn Chicken Soup", price: 100, type: "NON_VEG", description: "Sweet corn soup with tender chicken pieces.", image: "/menu-items/01-soups/sweet-corn-chicken-soup.webp" },
  { cat: "SOUPS", name: "Chicken Manchow Soup", price: 140, type: "NON_VEG", description: "Spicy chicken Manchow soup with crispy noodles.", image: "/menu-items/01-soups/chicken-manchow-soup.webp" },

  // 2. EGG SPECIAL (7)
  { cat: "EGG SPECIAL", name: "Boiled Egg", price: 15, type: "EGG", description: "Plain boiled egg, simple and protein-rich.", image: "/menu-items/02-egg-special/boiled-egg.webp" },
  { cat: "EGG SPECIAL", name: "Egg Mass", price: 50, type: "EGG", description: "Spicy egg masala in rich onion gravy.", image: "/menu-items/02-egg-special/egg-mass.webp" },
  { cat: "EGG SPECIAL", name: "Omelette", price: 25, type: "EGG", description: "Fluffy omelette made with lightly seasoned eggs.", image: "/menu-items/02-egg-special/omelette.webp" },
  { cat: "EGG SPECIAL", name: "Half Boil", price: 20, type: "EGG", description: "Half-boiled egg with soft, runny centre.", image: "/menu-items/02-egg-special/half-boil.webp" },
  { cat: "EGG SPECIAL", name: "Podi Mass", price: 50, type: "EGG", description: "Spicy podi egg masala, bold and aromatic.", image: "/menu-items/02-egg-special/podi-mass.webp" },
  { cat: "EGG SPECIAL", name: "Full Boil", price: 20, type: "EGG", description: "Fully boiled egg, firm, simple, protein-rich.", image: "/menu-items/02-egg-special/full-boil.webp" },
  { cat: "EGG SPECIAL", name: "Kalakki", price: 20, type: "EGG", description: "Soft kalakki egg, creamy, spicy, and silky.", image: "/menu-items/02-egg-special/kalakki.webp" },

  // 3. VEG STARTERS (7)
  { cat: "VEG STARTERS", name: "Gobi 65", price: 130, type: "VEG", image: "/menu-items/03-veg-starters/gobi-65.webp" },
  { cat: "VEG STARTERS", name: "Gobi Manjurian Dry", price: 160, type: "VEG", image: "/menu-items/03-veg-starters/gobi-manchurian-dry.webp" },
  { cat: "VEG STARTERS", name: "Mushroom 65", price: 140, type: "VEG", image: "/menu-items/03-veg-starters/mushroom-65.webp" },
  { cat: "VEG STARTERS", name: "Mushroom Pepper Fry", price: 170, type: "VEG", image: "/menu-items/03-veg-starters/mushroom-pepper-fry.webp" },
  { cat: "VEG STARTERS", name: "Paneer 65", price: 170, type: "VEG", image: "/menu-items/03-veg-starters/paneer-65.webp" },
  { cat: "VEG STARTERS", name: "French Fries", price: 80, type: "VEG", image: "/menu-items/03-veg-starters/french-fries.webp" },
  { cat: "VEG STARTERS", name: "Gobi Pepper Fry", price: 160, type: "VEG", image: "/menu-items/03-veg-starters/gobi-pepper-fry.webp" },

  // 4. NON VEG STARTERS - CHICKEN (12)
  { cat: "NON VEG STARTERS - CHICKEN", name: "Chicken 65 B / B.L", price: "150/190", type: "NON_VEG", featured: true, image: "/menu-items/04-non-veg-starters-chicken/chicken-65-b-b-l.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Chicken Manjurian Dry", price: 230, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/chicken-manchurian-dry.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Kaadai 65", price: 160, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/kaadai-65.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Garlic Chicken Dry", price: 240, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/garlic-chicken-dry.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Chicken Lollipop", price: 200, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/chicken-lollipop.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Ginger Chicken Dry", price: 240, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/ginger-chicken-dry.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Chicken Chukka", price: 170, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/chicken-chukka.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Dragon Chicken", price: 250, type: "NON_VEG", spicy: true, image: "/menu-items/04-non-veg-starters-chicken/dragon-chicken.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Kaadai Chukka", price: 185, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/kaadai-chukka.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Lemon Chicken", price: 250, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/lemon-chicken.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Chilly Chicken Dry", price: 230, type: "NON_VEG", spicy: true, image: "/menu-items/04-non-veg-starters-chicken/chilly-chicken-dry.webp" },
  { cat: "NON VEG STARTERS - CHICKEN", name: "Honey Chicken", price: 260, type: "NON_VEG", image: "/menu-items/04-non-veg-starters-chicken/honey-chicken.webp" },

  // 5. NON VEG STARTERS - MUTTON (3)
  { cat: "NON VEG STARTERS - MUTTON", name: "Mutton Chukka", price: 290, type: "NON_VEG", featured: true, image: "/menu-items/05-non-veg-starters-mutton/mutton-chukka.webp" },
  { cat: "NON VEG STARTERS - MUTTON", name: "Mutton Kola Urundai (2 Pcs)", price: 80, type: "NON_VEG", image: "/menu-items/05-non-veg-starters-mutton/mutton-kola-urundai-2-pcs.webp" },
  { cat: "NON VEG STARTERS - MUTTON", name: "Mutton Varutha Kari", price: 290, type: "NON_VEG", image: "/menu-items/05-non-veg-starters-mutton/mutton-varutha-kari.webp" },

  // 6. NON VEG STARTERS - BEEF (2)
  { cat: "NON VEG STARTERS - BEEF", name: "Beef Chukka", price: 220, type: "NON_VEG", image: "/menu-items/06-non-veg-starters-beef/beef-chukka.webp" },
  { cat: "NON VEG STARTERS - BEEF", name: "Beef Tawa Fry", price: 210, type: "NON_VEG", image: "/menu-items/06-non-veg-starters-beef/beef-tawa-fry.webp" },

  // 7. NON VEG STARTERS - SEA FOODS (8)
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Crispy Prawn", price: 250, type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/crispy-prawn.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Nethili Fish Fry", price: 160, type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/nethili-fish-fry.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Prawn Pepper Fry", price: 260, type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/prawn-pepper-fry.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Kulambu Meen", price: "Seasonal Price", type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/kulambu-meen.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Fish Finger", price: 210, type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/fish-finger.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Fish Tawa Fry", price: "Seasonal Price", type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/fish-tawa-fry.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Crab Lolipop", price: 230, type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/crab-lollipop.webp" },
  { cat: "NON VEG STARTERS - SEA FOODS", name: "Fish Fry", price: "Seasonal Price", type: "NON_VEG", image: "/menu-items/07-non-veg-starters-seafood/fish-fry.webp" },

  // 8. ARABIAN STARTERS (8)
  { cat: "ARABIAN STARTERS", name: "Grill Q/H/F", price: "140/250/480", type: "NON_VEG", image: "/menu-items/08-arabian-starters/grill-q-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "Tandoori Q/H/F", price: "140/250/480", type: "NON_VEG", image: "/menu-items/08-arabian-starters/tandoori-q-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "Grill Pepper H/F", price: "280/540", type: "NON_VEG", image: "/menu-items/08-arabian-starters/grill-pepper-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "BBQ Q/H/F", price: "160/280/530", type: "NON_VEG", image: "/menu-items/08-arabian-starters/bbq-q-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "Al-Faham H/F", price: "260/500", type: "NON_VEG", image: "/menu-items/08-arabian-starters/al-faham-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "BBQ Pepper Q/H/F", price: "180/300/550", type: "NON_VEG", image: "/menu-items/08-arabian-starters/bbq-pepper-q-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "Peri Peri Al-Faham H/F", price: "280/540", type: "NON_VEG", spicy: true, image: "/menu-items/08-arabian-starters/peri-peri-al-faham-h-f.webp" },
  { cat: "ARABIAN STARTERS", name: "Fish BBQ", price: "Seasonal Price", type: "NON_VEG", image: "/menu-items/08-arabian-starters/fish-bbq.webp" },

  // 9. ARABIAN SPICY'S (8)
  { cat: "ARABIAN SPICY'S", name: "Paneer Tikka", price: 240, type: "VEG", image: "/menu-items/09-arabian-spicy-specials/paneer-tikka.webp" },
  { cat: "ARABIAN SPICY'S", name: "Reshmi Kabab", price: 270, type: "NON_VEG", image: "/menu-items/09-arabian-spicy-specials/reshmi-kabab.webp" },
  { cat: "ARABIAN SPICY'S", name: "Chicken Tikka", price: 220, type: "NON_VEG", image: "/menu-items/09-arabian-spicy-specials/chicken-tikka.webp" },
  { cat: "ARABIAN SPICY'S", name: "Tangri Kabab", price: 270, type: "NON_VEG", image: "/menu-items/09-arabian-spicy-specials/tangri-kabab.webp" },
  { cat: "ARABIAN SPICY'S", name: "Hariyali Kabab", price: 260, type: "NON_VEG", image: "/menu-items/09-arabian-spicy-specials/hariyali-kabab.webp" },
  { cat: "ARABIAN SPICY'S", name: "Malai Chicken Tikka", price: 270, type: "NON_VEG", image: "/menu-items/09-arabian-spicy-specials/malai-chicken-tikka.webp" },
  { cat: "ARABIAN SPICY'S", name: "Kalimirich Tikka", price: 260, type: "NON_VEG", image: "/menu-items/09-arabian-spicy-specials/kalimirich-tikka.webp" },
  { cat: "ARABIAN SPICY'S", name: "Acharya Chicken Tikka", price: 270, type: "NON_VEG", spicy: true, image: "/menu-items/09-arabian-spicy-specials/acharya-chicken-tikka.webp" },

  // 10. PULAOS (4)
  { cat: "PULAOS", name: "Veg Pulao", price: 160, type: "VEG", image: "/menu-items/10-pulaos/veg-pulao.webp" },
  { cat: "PULAOS", name: "Chicken Pulao", price: 220, type: "NON_VEG", image: "/menu-items/10-pulaos/chicken-pulao.webp" },
  { cat: "PULAOS", name: "Mushroom Pulao", price: 200, type: "VEG", image: "/menu-items/10-pulaos/mushroom-pulao.webp" },
  { cat: "PULAOS", name: "Mutton Pulao", price: 260, type: "NON_VEG", image: "/menu-items/10-pulaos/mutton-pulao.webp" },

  // 11. BIRIYANI'S (9)
  { cat: "BIRIYANI'S", name: "Egg Biriyani", price: 180, type: "EGG", image: "/menu-items/11-biriyanis/egg-biriyani.webp" },
  { cat: "BIRIYANI'S", name: "Chicken 65 Briyani", price: 250, type: "NON_VEG", image: "/menu-items/11-biriyanis/chicken-65-biriyani.webp" },
  { cat: "BIRIYANI'S", name: "Chicken Dum Briyani", price: 220, type: "NON_VEG", featured: true, image: "/menu-items/11-biriyanis/chicken-dum-biriyani.webp" },
  { cat: "BIRIYANI'S", name: "Beef Biriyani", price: 260, type: "NON_VEG", image: "/menu-items/11-biriyanis/beef-biriyani.webp" },
  { cat: "BIRIYANI'S", name: "Tandoori Briyani", price: 290, type: "NON_VEG" },
  { cat: "BIRIYANI'S", name: "Mutton Dum Briyani", price: 310, type: "NON_VEG", featured: true, image: "/menu-items/11-biriyanis/mutton-dum-biriyani.webp" },
  { cat: "BIRIYANI'S", name: "Kaadai Briyani", price: 270, type: "NON_VEG", image: "/menu-items/11-biriyanis/kaadai-biriyani.webp" },
  { cat: "BIRIYANI'S", name: "Plain Briyani", price: 150, type: "VEG", image: "/menu-items/11-biriyanis/plain-biriyani-kuska.webp" },
  { cat: "BIRIYANI'S", name: "Grill Briyani", price: 290, type: "NON_VEG" },

  // 12. FAMILY PACK (ONLY PARCEL) (6)
  { cat: "FAMILY PACK (ONLY PARCEL)", name: "Half Bucket Chicken Briyani (1/4KG Chicken 65 Free)", price: 1200, type: "NON_VEG", image: "/menu-items/12-family-pack-only-parcel/half-bucket-chicken-biriyani.webp" },
  { cat: "FAMILY PACK (ONLY PARCEL)", name: "Full Bucket Chicken Briyani (1/2KG Chicken 65 Free)", price: 2400, type: "NON_VEG", image: "/menu-items/12-family-pack-only-parcel/full-bucket-chicken-biriyani.webp" },
  { cat: "FAMILY PACK (ONLY PARCEL)", name: "Half Bucket Beef Briyani", price: 1400, type: "NON_VEG", image: "/menu-items/12-family-pack-only-parcel/half-bucket-beef-biriyani.webp" },
  { cat: "FAMILY PACK (ONLY PARCEL)", name: "Full Bucket Beef Briyani", price: 2800, type: "NON_VEG", image: "/menu-items/12-family-pack-only-parcel/full-bucket-beef-biriyani.webp" },
  { cat: "FAMILY PACK (ONLY PARCEL)", name: "Half Bucket Mutton Briyani", price: 1700, type: "NON_VEG", image: "/menu-items/12-family-pack-only-parcel/half-bucket-mutton-biriyani.webp" },
  { cat: "FAMILY PACK (ONLY PARCEL)", name: "Full Bucket Mutton Briyani", price: 3400, type: "NON_VEG", image: "/menu-items/12-family-pack-only-parcel/full-bucket-mutton-biriyani.webp" },

  // 13. CHETTINADU MASALAS (7)
  { cat: "CHETTINADU MASALAS", name: "Chicken Chettinadu Masala", price: 240, type: "NON_VEG", spicy: true, image: "/menu-items/13-chettinadu-masalas/chicken-chettinadu-masala.webp" },
  { cat: "CHETTINADU MASALAS", name: "Kaadai Masala", price: 230, type: "NON_VEG", image: "/menu-items/13-chettinadu-masalas/kaadai-masala.webp" },
  { cat: "CHETTINADU MASALAS", name: "Mutton Chettinadu Masala", price: 300, type: "NON_VEG", spicy: true, image: "/menu-items/13-chettinadu-masalas/mutton-chettinadu-masala.webp" },
  { cat: "CHETTINADU MASALAS", name: "Prawn Masala", price: 270, type: "NON_VEG", image: "/menu-items/13-chettinadu-masalas/prawn-masala.webp" },
  { cat: "CHETTINADU MASALAS", name: "Chicken Pepper Masala", price: 240, type: "NON_VEG", spicy: true, image: "/menu-items/13-chettinadu-masalas/chicken-pepper-masala.webp" },
  { cat: "CHETTINADU MASALAS", name: "Beef Chettinadu Masala", price: 250, type: "NON_VEG", spicy: true, image: "/menu-items/13-chettinadu-masalas/beef-chettinadu-masala.webp" },
  { cat: "CHETTINADU MASALAS", name: "Naatukozhi Masala", price: 270, type: "NON_VEG", image: "/menu-items/13-chettinadu-masalas/naatukozhi-masala.webp" },

  // 14. INDIAN GRAVY & MASALA (17)
  { cat: "INDIAN GRAVY & MASALA", name: "Gobi Manjurian Gravy", price: 170, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/gobi-manchurian-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Gobi Masala", price: 190, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/gobi-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Mushroom Manjurian Gravy", price: 180, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/mushroom-manchurian-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Paneer Kadai Masala", price: 250, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/paneer-kadai-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Paneer Manjurian Gravy", price: 210, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/paneer-manchurian-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Mushroom Kadai Masala", price: 230, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/mushroom-kadai-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Chilly Chicken Gravy", price: 240, type: "NON_VEG", spicy: true, image: "/menu-items/14-indian-gravy-and-masala/chilly-chicken-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Mixed Veg Curry", price: 250, type: "VEG", image: "/menu-items/14-indian-gravy-and-masala/mixed-veg-curry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Chicken Manjurian Gravy", price: 240, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/chicken-manchurian-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Paneer Butter Masala", price: 240, type: "VEG", featured: true, image: "/menu-items/14-indian-gravy-and-masala/paneer-butter-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Garlic Chicken Gravy", price: 250, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/garlic-chicken-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Butter Chicken Masala", price: 270, type: "NON_VEG", featured: true, image: "/menu-items/14-indian-gravy-and-masala/butter-chicken-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Ginger Chicken Gravy", price: 250, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/ginger-chicken-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Chicken Tikka Masala", price: 260, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/chicken-tikka-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Prawn Manjurian Gravy", price: 260, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/prawn-manchurian-gravy-semi-dry.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Kadai Chicken Masala", price: 230, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/kadai-chicken-masala.webp" },
  { cat: "INDIAN GRAVY & MASALA", name: "Murugai Chicken Masala", price: 270, type: "NON_VEG", image: "/menu-items/14-indian-gravy-and-masala/murugai-chicken-masala.webp" },

  // 15. CHINESE RICE / NOODLES (10)
  { cat: "CHINESE RICE / NOODLES", name: "Veg Rice / Noodles", price: 170, type: "VEG", image: "/menu-items/15-chinese-rice-and-noodles/veg-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Beef Rice / Noodles", price: 220, type: "NON_VEG", image: "/menu-items/15-chinese-rice-and-noodles/beef-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Paneer Rice / Noodles", price: 200, type: "VEG", image: "/menu-items/15-chinese-rice-and-noodles/paneer-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Mixed Rice / Noodles", price: 250, type: "NON_VEG", image: "/menu-items/15-chinese-rice-and-noodles/mixed-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Mushroom Rice / Noodles", price: 190, type: "VEG", image: "/menu-items/15-chinese-rice-and-noodles/mushroom-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Schezwan Chicken Rice / Noodles", price: 215, type: "NON_VEG", spicy: true, image: "/menu-items/15-chinese-rice-and-noodles/schezwan-chicken-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Egg Rice / Noodles", price: 180, type: "EGG", image: "/menu-items/15-chinese-rice-and-noodles/egg-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Schezwan Mixed Rice / Noodles", price: 255, type: "NON_VEG", spicy: true, image: "/menu-items/15-chinese-rice-and-noodles/schezwan-mixed-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Chicken Rice / Noodles", price: 200, type: "NON_VEG", image: "/menu-items/15-chinese-rice-and-noodles/chicken-rice-noodles.webp" },
  { cat: "CHINESE RICE / NOODLES", name: "Jeera Rice", price: 190, type: "VEG", image: "/menu-items/15-chinese-rice-and-noodles/jeera-rice.webp" },

  // 16. INDIAN BREADS (13)
  { cat: "INDIAN BREADS", name: "Naan", price: 50, type: "VEG", image: "/menu-items/16-indian-breads/naan.webp" },
  { cat: "INDIAN BREADS", name: "Pulkka (2 Pcs)", price: 50, type: "VEG", image: "/menu-items/16-indian-breads/pulkka-2-pcs.webp" },
  { cat: "INDIAN BREADS", name: "Butter Naan", price: 60, type: "VEG", image: "/menu-items/16-indian-breads/butter-naan.webp" },
  { cat: "INDIAN BREADS", name: "Kulcha", price: 70, type: "VEG", image: "/menu-items/16-indian-breads/kulcha.webp" },
  { cat: "INDIAN BREADS", name: "Garlic Naan", price: 70, type: "VEG", image: "/menu-items/16-indian-breads/garlic-naan.webp" },
  { cat: "INDIAN BREADS", name: "Butter Kulcha", price: 80, type: "VEG", image: "/menu-items/16-indian-breads/butter-kulcha.webp" },
  { cat: "INDIAN BREADS", name: "Mint Naan", price: 70, type: "VEG", image: "/menu-items/16-indian-breads/mint-naan.webp" },
  { cat: "INDIAN BREADS", name: "Tandoori Parotta", price: 60, type: "VEG", image: "/menu-items/16-indian-breads/tandoori-parotta.webp" },
  { cat: "INDIAN BREADS", name: "Rotti", price: 60, type: "VEG", image: "/menu-items/16-indian-breads/rotti.webp" },
  { cat: "INDIAN BREADS", name: "Stuffed Chicken Naan", price: 130, type: "NON_VEG", image: "/menu-items/16-indian-breads/stuffed-chicken-naan.webp" },
  { cat: "INDIAN BREADS", name: "Butter Rotti", price: 70, type: "VEG", image: "/menu-items/16-indian-breads/butter-rotti.webp" },
  { cat: "INDIAN BREADS", name: "Stuffed Mutton Naan", price: 150, type: "NON_VEG", image: "/menu-items/16-indian-breads/stuffed-mutton-naan.webp" },
  { cat: "INDIAN BREADS", name: "Methi Rotti", price: 80, type: "VEG", image: "/menu-items/16-indian-breads/methi-rotti.webp" },

  // 17. SPECIAL ITEMS (4)
  { cat: "SPECIAL ITEMS", name: "555 Chicken", price: 250, type: "NON_VEG", featured: true },
  { cat: "SPECIAL ITEMS", name: "Adipozhi Special Tikka", price: 450, type: "NON_VEG", featured: true },
  { cat: "SPECIAL ITEMS", name: "Chicken Maharaja", price: 260, type: "NON_VEG", featured: true, image: "/menu-items/04-non-veg-starters-chicken/chicken-maharaja.webp" },
  { cat: "SPECIAL ITEMS", name: "Adipozhi Special Poricha Kozhi", price: 550, type: "NON_VEG", featured: true },

  // 18. PAROTTA VARIETIES (7)
  { cat: "PAROTTA VARIETIES", name: "Parotta", price: 15, type: "VEG", image: "/menu-items/18-parotta-varieties/parotta-1-pc.webp" },
  { cat: "PAROTTA VARIETIES", name: "Egg Kothu Parotta", price: 130, type: "EGG", image: "/menu-items/18-parotta-varieties/egg-kothu-parotta.webp" },
  { cat: "PAROTTA VARIETIES", name: "Nool Parotta", price: 35, type: "VEG", image: "/menu-items/18-parotta-varieties/nool-parotta.webp" },
  { cat: "PAROTTA VARIETIES", name: "Chicken Kothu Parotta", price: 160, type: "NON_VEG", image: "/menu-items/18-parotta-varieties/chicken-kothu-parotta.webp" },
  { cat: "PAROTTA VARIETIES", name: "Chappathi", price: 30, type: "VEG", image: "/menu-items/18-parotta-varieties/chappathi-1-pc.webp" },
  { cat: "PAROTTA VARIETIES", name: "Beef Kothu Parotta", price: 180, type: "NON_VEG", image: "/menu-items/18-parotta-varieties/beef-kothu-parotta.webp" },
  { cat: "PAROTTA VARIETIES", name: "Mutton Kothu Parotta", price: 200, type: "NON_VEG", image: "/menu-items/18-parotta-varieties/mutton-kothu-parotta.webp" },

  // 19. SHAWARMA (2)
  { cat: "SHAWARMA", name: "Roll Shawarma", price: 80, type: "NON_VEG" },
  { cat: "SHAWARMA", name: "Plate Shawarma", price: 150, type: "NON_VEG" },

  // 20. FRESH JUICE (7)
  { cat: "FRESH JUICE", name: "Lemon", price: 60, type: "VEG", image: "/menu-items/19-fresh-juice/lemon.webp" },
  { cat: "FRESH JUICE", name: "Lemon Soda", price: 70, type: "VEG", image: "/menu-items/19-fresh-juice/lemon-soda.webp" },
  { cat: "FRESH JUICE", name: "Lemon Mint", price: 70, type: "VEG", image: "/menu-items/19-fresh-juice/lemon-mint.webp" },
  { cat: "FRESH JUICE", name: "Water Melon", price: 80, type: "VEG", image: "/menu-items/19-fresh-juice/water-melon.webp" },
  { cat: "FRESH JUICE", name: "Pine Apple", price: 90, type: "VEG", image: "/menu-items/19-fresh-juice/pine-apple.webp" },
  { cat: "FRESH JUICE", name: "Ginger Lemon", price: 75, type: "VEG" },
  { cat: "FRESH JUICE", name: "Pineapple Lemon", price: 100, type: "VEG" },

  // 21. MOJITO (6)
  { cat: "MOJITO", name: "Blue Curaçao", price: 90, type: "VEG", image: "/menu-items/20-mojito/blue-curacao.webp" },
  { cat: "MOJITO", name: "Lemon Mint", price: 90, type: "VEG", image: "/menu-items/20-mojito/lemon-mint.webp" },
  { cat: "MOJITO", name: "Red Wine", price: 90, type: "VEG", image: "/menu-items/20-mojito/red-wine.webp" },
  { cat: "MOJITO", name: "Kiwi", price: 100, type: "VEG", image: "/menu-items/20-mojito/kiwi.webp" },
  { cat: "MOJITO", name: "Green Apple", price: 110, type: "VEG", image: "/menu-items/20-mojito/green-apple.webp" },
  { cat: "MOJITO", name: "Vodka", price: 120, type: "VEG", image: "/menu-items/20-mojito/vodka.webp" },

  // 22. ICE CREAMS (6)
  { cat: "ICE CREAMS", name: "Vanilla", price: 80, type: "VEG", image: "/menu-items/21-ice-creams/vanilla.webp" },
  { cat: "ICE CREAMS", name: "Chocolate", price: 100, type: "VEG", image: "/menu-items/21-ice-creams/chocolate.webp" },
  { cat: "ICE CREAMS", name: "Butterscotch", price: 100, type: "VEG", image: "/menu-items/21-ice-creams/butterscotch.webp" },
  { cat: "ICE CREAMS", name: "Mango", price: 120, type: "VEG", image: "/menu-items/21-ice-creams/mango.webp" },
  { cat: "ICE CREAMS", name: "Strawberry", price: 100, type: "VEG", image: "/menu-items/21-ice-creams/strawberry.webp" },
  { cat: "ICE CREAMS", name: "Black Current", price: 120, type: "VEG", image: "/menu-items/21-ice-creams/black-current.webp" },
];

async function seed() {
  try {
    let existing = null;
    if (fs.existsSync("data.json")) {
      existing = JSON.parse(fs.readFileSync("data.json", "utf8"));
    }

    const existingRestaurant = existing?.restaurants?.[0]
      ? {
          ...existing.restaurants[0],
          logo: existing.restaurants[0].logo || "/adipozhi-logo.png",
        }
      : null;
    const restaurantId = existingRestaurant?._id || generateId();
    const now = new Date().toISOString();

    const data = {
      restaurants: [
        existingRestaurant || {
          _id: restaurantId,
          name: "Adipozhi Restaurant",
          slug: "adipozhi",
          logo: "/adipozhi-logo.png",
          description: "Authentic cuisine with rich flavors and traditional recipes passed down through generations.",
          phone: "095851 54254",
          address: "Bus stand Entrance Arch, Monday Market, Tamil Nadu 629802",
          parkingInfo: "Ample parking for cars & two-wheelers",
          openingHours: "Open Daily 11:00 AM – 11:00 PM",
          googleRating: 4.7,
          googleReviewsCount: 284,
          currency: "₹",
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
      ],
      adminusers: existing?.adminusers?.length
        ? existing.adminusers
        : await (async () => {
            const passwordHash = await bcrypt.hash("Adipozhi@2026", 12);
            return [
              {
                _id: generateId(),
                name: "Restaurant Admin",
                email: "admin@royalrestaurant.com",
                passwordHash,
                restaurantId,
                role: "ADMIN",
                createdAt: now,
                updatedAt: now,
              },
              {
                _id: generateId(),
                name: "Adipozhi Admin",
                email: "adipozhirestaurant@gmail.com",
                passwordHash,
                restaurantId,
                role: "ADMIN",
                createdAt: now,
                updatedAt: now,
              },
            ];
          })(),
      categories: [],
      menuitems: [],
    };

    const existingCatByName = new Map(
      (existing?.categories || []).map((c) => [c.name, c])
    );
    const existingItemByKey = new Map(
      (existing?.menuitems || []).map((m) => [`${m.categoryId}:${m.name.toLowerCase()}`, m])
    );

    const catMap = {};
    let catOrder = 1;
    for (const cName of categories) {
      const legacyName = legacyCategoryAliases[cName];
      const prevCat = existingCatByName.get(cName) || (legacyName ? existingCatByName.get(legacyName) : null);
      const id = prevCat?._id || generateId();
      data.categories.push({
        _id: id,
        restaurantId,
        name: cName,
        image: categoryDefaultImages[cName] || undefined,
        displayOrder: catOrder++,
        isActive: true,
        createdAt: prevCat?.createdAt || now,
        updatedAt: now,
      });
      catMap[cName] = id;
    }

    let itemOrder = 1;
    for (const item of menuData) {
      const categoryId = catMap[item.cat];
      const prevItem = existingItemByKey.get(`${categoryId}:${item.name.toLowerCase()}`);
      data.menuitems.push({
        _id: prevItem?._id || generateId(),
        restaurantId,
        categoryId,
        name: item.name,
        description: item.description || `${item.name} prepared fresh with authentic ingredients.`,
        price: item.price,
        foodType: item.type,
        isSpicy: item.spicy || false,
        isFeatured: item.featured || false,
        image: item.image || "/adipozhi-rose-logo.jpg",
        isAvailable: true,
        displayOrder: itemOrder++,
        createdAt: prevItem?.createdAt || now,
        updatedAt: now,
      });
    }

    fs.writeFileSync("data.json", JSON.stringify(data, null, 2), "utf8");
    console.log(
      `Local database 'data.json' seeded successfully! (${data.categories.length} categories, ${data.menuitems.length} items)`
    );
  } catch (err) {
    console.error("Seed error:", err);
    process.exitCode = 1;
  }
}

seed();
