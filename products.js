/*
  VELORA PRODUCT CATALOGUE
  This is the file to edit when adding or updating products.

  Put product photographs in images/products/ and enter the exact path in `image`.
  Use a number for a confirmed price, or null to display "Price on request".
  Categories are flexible: Hoodies, T-shirts, Trousers, Sets, Knitwear, Accessories, etc.
  Do not add customer details or private order information here.
*/
window.VELORA_PRODUCTS = [
  {
    id: "essential-hoodie",
    name: "The Essential Hoodie",
    category: "Hoodies",
    price: null,
    description: "Product details are being finalised. Contact VELORA to enquire about available colours, sizing and ordering.",
    image: "images/products/product-placeholder.svg",
    tag: "CORE PIECE",
    availability: "Available",
    colours: [
      { name: "Black", hex: "#202020" },
      { name: "Oat", hex: "#d6cbbb" },
      { name: "Stone", hex: "#aaa69e" }
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"]
  },
  {
    id: "core-tee",
    name: "Velora Core Tee",
    category: "T-shirts",
    price: 18.99,
    description: "A considered everyday staple with understated VELORA chest branding. Choose your colour and size, then enquire directly with VELORA.",
    image: "images/products/velora-core-tee-burgundy.webp",
    tag: "CORE COLLECTION",
    availability: "Available by enquiry",
    colours: [
      { name: "Burgundy", hex: "#70263e", image: "images/products/velora-core-tee-burgundy.webp" },
      { name: "Red", hex: "#d71930", image: "images/products/velora-core-tee-red.webp" },
      { name: "Marl Grey", hex: "#aaa9a6", image: "images/products/velora-core-tee-marl-grey.webp" },
      { name: "Cream", hex: "#eee6cd", image: "images/products/velora-core-tee-cream.webp" },
      { name: "Black", hex: "#171717", image: "images/products/velora-core-tee-black.webp" },
      { name: "White", hex: "#f7f7f4", image: "images/products/velora-core-tee-white.webp" },
      { name: "Blue", hex: "#1456a4", image: "images/products/velora-core-tee-blue.webp" },
      { name: "Navy", hex: "#202944", image: "images/products/velora-core-tee-navy.webp" }
    ],
    sizes: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "form-tracksuit",
    name: "The Form Tracksuit",
    category: "Tracksuits",
    price: null,
    description: "Product details are being finalised. Contact VELORA to enquire about the set, available colours, sizing and ordering.",
    image: "images/products/product-placeholder.svg",
    tag: "THE SET",
    availability: "Available",
    colours: [
      { name: "Black", hex: "#191919" },
      { name: "Marl Grey", hex: "#898989" },
      { name: "Oat", hex: "#d6cbbb" }
    ],
    sizes: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "studio-layer",
    name: "The Studio Layer",
    category: "Other",
    price: null,
    description: "Product details are being finalised. Contact VELORA to enquire about available options, sizing and ordering.",
    image: "images/products/product-placeholder.svg",
    tag: "COMING SOON",
    availability: "Coming soon",
    colours: [
      { name: "Charcoal", hex: "#44413e" },
      { name: "Ecru", hex: "#e4ddcf" }
    ],
    sizes: ["S", "M", "L", "XL"]
  }
];
