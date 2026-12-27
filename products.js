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
    id: "everyday-tee",
    name: "The Everyday Tee",
    category: "T-shirts",
    price: null,
    description: "A considered everyday staple. Contact VELORA to enquire about available colours, sizing and ordering.",
    image: "images/products/product-placeholder.svg",
    tag: "NEW ARRIVAL",
    availability: "Available",
    colours: [
      { name: "White", hex: "#f5f3ed" },
      { name: "Black", hex: "#191919" },
      { name: "Sand", hex: "#c9bba7" }
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"]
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
