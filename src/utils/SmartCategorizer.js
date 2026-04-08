const CATEGORY_KEYWORDS = {
  Transport:     ['uber', 'lyft', 'taxi', 'cab', 'bus', 'train', 'metro', 'flight', 'gas', 'fuel', 'petrol', 'toll', 'parking', 'ola'],
  Food:          ['dinner', 'lunch', 'breakfast', 'brunch', 'restaurant', 'burger', 'pizza', 'coffee', 'cafe', 'groceries', 'food', 'sushi', 'biryani', 'snack', 'tea', 'bakery', 'swiggy', 'zomato'],
  Entertainment: ['movie', 'cinema', 'club', 'drinks', 'party', 'concert', 'game', 'golf', 'bar', 'pub', 'tickets', 'sport', 'netflix', 'spotify', 'amazon', 'disney', 'show', 'theatre', 'arcade'],
  Accommodation: ['hotel', 'airbnb', 'rent', 'motel', 'hostel', 'stay', 'booking', 'oyo'],
  Utilities:     ['wifi', 'internet', 'electricity', 'water', 'phone', 'bill', 'subscription', 'gas', 'maintenance'],
};

export function categorizeExpense(description) {
  const lower = description.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return cat;
  }
  return 'Other';
}
