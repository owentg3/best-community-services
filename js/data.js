// Demo data only. No real services, people, prices, or reviews.
// IDs mirror the approved scope (six categories, WBS 1.4.2 - 1.4.7).

export const categories = [
  {
    slug: "event-spaces",
    name: "Event Spaces",
    desc: "Reserve a community hall or outdoor space for your gathering.",
    image: "assets/placeholder-event-spaces.svg",
    wbs: "1.4.2",
    items: [
      {
        id: "downtown-hall",
        name: "Downtown Community Hall",
        location: "12 Main St, Ames",
        capacity: 120,
        capacityUnit: "people",
        price: 150,
        unit: "/ event",
        rating: 4.7,
        desc: "A bright, flexible hall with tables, chairs, and a small stage.",
        amenities: ["Tables & chairs", "Kitchenette", "Small stage", "Wi-Fi"],
      },
      {
        id: "riverside-pavilion",
        name: "Riverside Pavilion",
        location: "8 River Rd, Ames",
        capacity: 60,
        capacityUnit: "people",
        price: 80,
        unit: "/ event",
        rating: 4.4,
        desc: "Covered outdoor pavilion beside the river, great for picnics.",
        amenities: ["Covered seating", "BBQ grills", "Restrooms", "Parking"],
      },
      {
        id: "northside-room",
        name: "Northside Meeting Room",
        location: "300 Oak Ave, Ames",
        capacity: 25,
        capacityUnit: "people",
        price: 0,
        unit: "/ event",
        rating: 4.2,
        desc: "Quiet meeting room for classes and small community groups.",
        amenities: ["Projector", "Whiteboard", "Wi-Fi"],
      },
    ],
  },
  {
    slug: "equipment",
    name: "Equipment Rental",
    desc: "Rent tables, chairs, sound, and event gear.",
    image: "assets/placeholder-equipment.svg",
    wbs: "1.4.3",
    items: [
      {
        id: "folding-tables",
        name: "Folding Tables (10)",
        location: "Equipment Depot",
        capacity: null,
        price: 40,
        unit: "/ rental",
        rating: 4.5,
        desc: "Ten sturdy six-foot folding tables delivered to your venue.",
        amenities: ["Delivery", "Setup available"],
      },
      {
        id: "pa-system",
        name: "PA System",
        location: "Equipment Depot",
        capacity: null,
        price: 75,
        unit: "/ rental",
        rating: 4.8,
        desc: "Speaker, microphone, and mixer for speeches and music.",
        amenities: ["Wireless mic", "Bluetooth", "Delivery"],
      },
      {
        id: "chair-set",
        name: "Chair Set (50)",
        location: "Equipment Depot",
        capacity: null,
        price: 60,
        unit: "/ rental",
        rating: 4.3,
        desc: "Fifty stackable chairs suitable for indoor or outdoor use.",
        amenities: ["Delivery", "Stackable"],
      },
    ],
  },
  {
    slug: "catering",
    name: "Catering",
    desc: "Order meals and refreshments for your event.",
    image: "assets/placeholder-catering.svg",
    wbs: "1.4.4",
    items: [
      {
        id: "community-lunch",
        name: "Community Lunch",
        location: "Community Kitchen",
        capacity: null,
        price: 12,
        unit: "/ person",
        rating: 4.6,
        desc: "Hot lunch with a vegetarian option, delivered to your event.",
        amenities: ["Vegetarian option", "Delivery", "Compostable plates"],
      },
      {
        id: "coffee-pastries",
        name: "Morning Coffee & Pastries",
        location: "Community Kitchen",
        capacity: null,
        price: 6,
        unit: "/ person",
        rating: 4.4,
        desc: "Fresh coffee, tea, and a selection of pastries.",
        amenities: ["Tea & coffee", "Delivery", "Gluten-free option"],
      },
      {
        id: "vegetarian-dinner",
        name: "Vegetarian Dinner",
        location: "Community Kitchen",
        capacity: null,
        price: 15,
        unit: "/ person",
        rating: 4.7,
        desc: "Seasonal vegetarian dinner with dessert.",
        amenities: ["Vegan option", "Delivery", "Serves hot"],
      },
    ],
  },
  {
    slug: "classes",
    name: "Classes",
    desc: "Join community workshops and classes.",
    image: "assets/placeholder-classes.svg",
    wbs: "1.4.5",
    items: [
      {
        id: "beginner-pottery",
        name: "Beginner Pottery",
        location: "Craft Studio",
        capacity: 12,
        capacityUnit: "people",
        price: 35,
        unit: "/ class",
        rating: 4.9,
        desc: "Four-week pottery basics; all materials included.",
        amenities: ["Materials included", "Beginner friendly", "Wheel access"],
      },
      {
        id: "cooking-basics",
        name: "Cooking Basics",
        location: "Community Kitchen",
        capacity: 16,
        capacityUnit: "people",
        price: 25,
        unit: "/ class",
        rating: 4.5,
        desc: "Hands-on class covering affordable, healthy home cooking.",
        amenities: ["Ingredients included", "Take-home recipes"],
      },
    ],
  },
  {
    slug: "home-care",
    name: "Home Care",
    desc: "Request help around the home.",
    image: "assets/placeholder-home-care.svg",
    wbs: "1.4.6",
    items: [
      {
        id: "light-housekeeping",
        name: "Light Housekeeping",
        location: "In-home",
        capacity: null,
        price: 30,
        unit: "/ visit",
        rating: 4.7,
        desc: "Two hours of cleaning and tidying in your home.",
        amenities: ["Vetted helpers", "Supplies provided"],
      },
      {
        id: "grocery-run",
        name: "Grocery Run",
        location: "In-home",
        capacity: null,
        price: 15,
        unit: "/ visit",
        rating: 4.4,
        desc: "Pickup and delivery of essential groceries.",
        amenities: ["Same-day option", "Contactless drop-off"],
      },
    ],
  },
  {
    slug: "transportation",
    name: "Transportation",
    desc: "Arrange rides to appointments and events.",
    image: "assets/placeholder-transportation.svg",
    wbs: "1.4.7",
    items: [
      {
        id: "appointment-ride",
        name: "Ride to Appointment",
        location: "Local area",
        capacity: 4,
        capacityUnit: "people",
        price: 10,
        unit: "/ trip",
        rating: 4.6,
        desc: "Round-trip ride to a medical or social appointment.",
        amenities: ["Door-to-door", "Wheelchair accessible on request"],
      },
      {
        id: "group-shuttle",
        name: "Group Shuttle",
        location: "Local area",
        capacity: 12,
        capacityUnit: "people",
        price: 40,
        unit: "/ trip",
        rating: 4.2,
        desc: "Shuttle for up to twelve people to a community event.",
        amenities: ["Driver included", "Multiple stops"],
      },
    ],
  },
];

export const featuredSlugs = ["event-spaces", "equipment", "catering"];

export function findCategory(slug) {
  return categories.find((category) => category.slug === slug) || null;
}

export function findItem(categorySlug, itemId) {
  const category = findCategory(categorySlug);
  if (!category) return null;
  return category.items.find((item) => item.id === itemId) || null;
}

export function money(value) {
  const amount = Number(value) || 0;
  return amount === 0 ? "Free" : "$" + amount.toFixed(2);
}

export function ratingLabel(rating) {
  return "\u2605 " + Number(rating).toFixed(1) + " (demo)";
}

export function dateLabel(iso) {
  if (!iso) return "Date not set";
  const date = new Date(iso + "T00:00:00");
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
