"use client";

import React, { useState } from "react";

type MenuItem = {
  id: number;
  name: string;
  price: number;
  isVeg: boolean;
  tags: string[];
  desc: string;
};

type Restaurant = {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  time: string;
  offer: string;
  image: string;
  menu: MenuItem[];
};

const RESTAURANTS: Restaurant[] = [
  {
    id: 1,
    name: "Royal Hyderabadi Biryani",
    cuisine: "Biryani, Mughlai, Kebabs",
    rating: 4.5,
    time: "30 mins",
    offer: "50% OFF up to ₹100",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80",
    menu: [
      { id: 101, name: "Chicken Dum Biryani", price: 260, isVeg: false, tags: ["spicy", "filling", "biryani", "non-veg"], desc: "Aromatic basmati rice slow-cooked with marinated chicken." },
      { id: 102, name: "Paneer Tikka Biryani", price: 230, isVeg: true, tags: ["spicy", "veg", "biryani", "paneer"], desc: "Char-grilled paneer cubes layered with saffron rice." },
      { id: 103, name: "Double Ka Meetha", price: 110, isVeg: true, tags: ["sweet", "dessert", "veg", "cheap"], desc: "Traditional Hyderabadi bread pudding with dry fruits." },
    ],
  },
  {
    id: 2,
    name: "Udupi Tiffin Room",
    cuisine: "South Indian, Dosa, Filter Coffee",
    rating: 4.7,
    time: "20 mins",
    offer: "FREE Delivery",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&q=80",
    menu: [
      { id: 201, name: "Ghee Roast Masala Dosa", price: 120, isVeg: true, tags: ["crispy", "veg", "south indian", "budget", "light"], desc: "Crispy golden dosa roasted in pure ghee with potato masala." },
      { id: 202, name: "Idli Vada Combo (2+1)", price: 90, isVeg: true, tags: ["healthy", "veg", "light", "budget", "cheap"], desc: "Steamed fluffy idlis and crispy medu vada with sambar." },
      { id: 203, name: "Filter Kaapi", price: 50, isVeg: true, tags: ["coffee", "drink", "veg", "cheap", "rainy"], desc: "Authentic South Indian frothy decoction coffee." },
    ],
  },
  {
    id: 3,
    name: "Crust & Fire Woodfired Pizza",
    cuisine: "Pizza, Italian, Garlic Bread",
    rating: 4.3,
    time: "35 mins",
    offer: "₹125 OFF above ₹299",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80",
    menu: [
      { id: 301, name: "Margherita Basil Pizza", price: 249, isVeg: true, tags: ["cheesy", "veg", "pizza", "italian"], desc: "San Marzano tomato sauce, fresh mozzarella, sweet basil." },
      { id: 302, name: "Spicy Peri-Peri Chicken Pizza", price: 329, isVeg: false, tags: ["spicy", "cheesy", "pizza", "non-veg"], desc: "Grilled peri-peri chicken, jalapeños, red paprika." },
      { id: 303, name: "Cheesy Garlic Breadsticks", price: 149, isVeg: true, tags: ["cheesy", "snack", "veg", "budget"], desc: "Freshly baked dough stuffed with mozzarella and herbs." },
    ],
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedRest, setSelectedRest] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<{ item: MenuItem; qty: number }[]>([]);
  const [orderStatus, setOrderStatus] = useState<number | null>(null);

  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("UPI (GPay / PhonePe)");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState<{ item: MenuItem; restName: string; reason: string } | null>(null);

  const handleAiRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    const query = aiPrompt.toLowerCase();
    if (!query.trim()) return;

    const budgetMatch = query.match(/\d+/);
    const maxBudget = budgetMatch ? parseInt(budgetMatch[0], 10) : 1000;
    const wantsVeg = query.includes("veg") && !query.includes("non-veg");

    let bestMatch: { item: MenuItem; restName: string; score: number } | null = null;

    RESTAURANTS.forEach((rest) => {
      rest.menu.forEach((item) => {
        if (item.price > maxBudget) return;
        if (wantsVeg && !item.isVeg) return;

        let score = 1;
        item.tags.forEach((tag) => {
          if (query.includes(tag)) score += 3;
        });
        if (query.includes(item.name.toLowerCase())) score += 5;

        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { item, restName: rest.name, score };
        }
      });
    });

    if (bestMatch) {
      const found = bestMatch as { item: MenuItem; restName: string; score: number };
      setAiSuggestion({
        item: found.item,
        restName: found.restName,
        reason: `Matches your craving within ₹${maxBudget} from ${found.restName}`,
      });
    } else {
      setAiSuggestion({
        item: RESTAURANTS[1].menu[1],
        restName: RESTAURANTS[1].name,
        reason: "Best budget-friendly pick under ₹100!",
      });
    }
  };

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "HACK50") {
      setDiscount(50);
    } else {
      alert("Try code: HACK50 for ₹50 OFF!");
    }
  };

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === id ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const itemTotal = cart.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  const gst = Math.round(itemTotal * 0.05);
  const deliveryFee = itemTotal > 0 ? 30 : 0;
  const grandTotal = Math.max(0, itemTotal + gst + deliveryFee - (itemTotal > 0 ? discount : 0));

  const placeOrder = () => {
    setOrderStatus(0);
    setCart([]);
    setDiscount(0);
    setCoupon("");
    setTimeout(() => setOrderStatus(1), 3000);
    setTimeout(() => setOrderStatus(2), 7000);
    setTimeout(() => setOrderStatus(3), 12000);
  };

  const filteredRestaurants = RESTAURANTS.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(search.toLowerCase());
    const matchesVeg = !vegOnly || r.menu.some((m) => m.isVeg);
    return matchesSearch && matchesVeg;
  });

  const trackingSteps = [
    "Order Confirmed by Restaurant",
    "Chef is Preparing Your Food",
    "Delivery Partner Picked Up Order",
    "Delivered! Enjoy Your Meal",
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-20 bg-white shadow-sm px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div
          onClick={() => {
            setSelectedRest(null);
            setOrderStatus(null);
          }}
          className="cursor-pointer flex items-center gap-2"
        >
          <span className="text-2xl font-extrabold italic text-red-600">zomato</span>
          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">
            AI EDITION
          </span>
        </div>

        <input
          type="text"
          placeholder="Search restaurant or cuisine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"
        />

        <button
          onClick={() => setVegOnly(!vegOnly)}
          className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
            vegOnly
              ? "bg-green-600 text-white border-green-600"
              : "bg-white text-gray-700 border-gray-300"
          }`}
        >
          {vegOnly ? "✓ Pure Veg Active" : "Pure Veg Only"}
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-r from-red-600 to-orange-500 p-5 rounded-2xl text-white mb-6 shadow-md">
            <h2 className="font-bold text-lg mb-1">✨ AI Craving & Budget Finder</h2>
            <p className="text-xs text-red-100 mb-3">
              Try typing: &ldquo;spicy veg under 250&rdquo; or &ldquo;light breakfast under 150&rdquo;
            </p>
            <form onSubmit={handleAiRecommend} className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="What are you craving & what's your budget?"
                className="flex-1 px-4 py-2 rounded-xl text-gray-900 bg-white text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-xl text-sm font-bold transition"
              >
                Ask AI
              </button>
            </form>

            {aiSuggestion && (
              <div className="mt-4 bg-white text-gray-900 p-4 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-xs font-bold text-orange-600 uppercase">
                    {aiSuggestion.reason}
                  </span>
                  <h3 className="font-bold text-base">
                    {aiSuggestion.item.name} — ₹{aiSuggestion.item.price}
                  </h3>
                  <p className="text-xs text-gray-500">{aiSuggestion.item.desc}</p>
                </div>
                <button
                  onClick={() => addToCart(aiSuggestion.item)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-700"
                >
                  + Add Pick
                </button>
              </div>
            )}
          </div>

          {orderStatus !== null && (
            <div className="bg-white p-6 rounded-2xl shadow-md border border-green-200 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-green-700">Live Order Status</h2>
                <button
                  onClick={() => setOrderStatus(null)}
                  className="text-sm text-gray-500 underline"
                >
                  Close Tracker
                </button>
              </div>
              <div className="space-y-3">
                {trackingSteps.map((step, index) => (
                  <div key={step} className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index <= orderStatus
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {index <= orderStatus ? "✓" : index + 1}
                    </div>
                    <span
                      className={
                        index <= orderStatus ? "font-semibold text-gray-900" : "text-gray-400"
                      }
                    >
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!selectedRest ? (
            <>
              <h1 className="text-2xl font-bold mb-4">Best Food Near You</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredRestaurants.map((rest) => (
                  <div
                    key={rest.id}
                    onClick={() => setSelectedRest(rest)}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer border border-gray-100"
                  >
                    <div className="relative h-44 w-full">
                      <img
                        src={rest.image}
                        alt={rest.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded">
                        {rest.offer}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-center">
                        <h2 className="font-bold text-lg">{rest.name}</h2>
                        <span className="bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded">
                          {rest.rating} ★
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{rest.cuisine}</p>
                      <p className="text-xs text-gray-400 mt-2">Delivery in {rest.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div>
              <button
                onClick={() => setSelectedRest(null)}
                className="mb-4 text-sm font-semibold text-red-600 hover:underline"
              >
                ← Back to all restaurants
              </button>
              <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
                <h1 className="text-2xl font-bold">{selectedRest.name}</h1>
                <p className="text-gray-500 text-sm">{selectedRest.cuisine}</p>
                <div className="flex gap-4 mt-2 text-xs font-semibold text-gray-600">
                  <span>★ {selectedRest.rating} Rating</span>
                  <span>• {selectedRest.time}</span>
                  <span className="text-blue-600">• {selectedRest.offer}</span>
                </div>
              </div>

              <h2 className="text-lg font-bold mb-3">Menu</h2>
              <div className="space-y-4">
                {selectedRest.menu
                  .filter((m) => !vegOnly || m.isVeg)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center border border-gray-100"
                    >
                      <div>
                        <span
                          className={`inline-block w-3 h-3 rounded-full mr-2 ${
                            item.isVeg ? "bg-green-600" : "bg-red-600"
                          }`}
                        />
                        <span className="font-bold">{item.name}</span>
                        <p className="text-sm font-semibold text-gray-700 mt-1">₹{item.price}</p>
                        <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => addToCart(item)}
                        className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 font-bold rounded-lg hover:bg-red-600 hover:text-white transition"
                      >
                        + ADD
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm h-fit sticky top-24 border border-gray-100">
          <h2 className="text-xl font-bold mb-4">Your Cart</h2>
          {cart.length === 0 ? (
            <p className="text-sm text-gray-400">Your cart is empty. Add food from a menu or ask the AI Finder!</p>
          ) : (
            <>
              <div className="space-y-3 border-b pb-4">
                {cart.map(({ item, qty }) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-gray-500">₹{item.price * qty}</p>
                    </div>
                    <div className="flex items-center gap-2 border rounded-lg px-2 py-1">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-600 font-bold px-1"
                      >
                        -
                      </button>
                      <span className="font-semibold">{qty}</span>
                      <button
                        onClick={() => addToCart(item)}
                        className="text-green-600 font-bold px-1"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Promo code (HACK50)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="flex-1 border rounded-lg px-3 py-1.5 text-xs uppercase"
                />
                <button
                  onClick={applyCoupon}
                  className="bg-gray-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                >
                  Apply
                </button>
              </div>

              <div className="mt-4">
                <label className="text-xs font-bold text-gray-500 block mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-xs font-semibold bg-gray-50"
                >
                  <option>UPI (GPay / PhonePe / Paytm)</option>
                  <option>Cash on Delivery</option>
                  <option>Credit / Debit Card</option>
                </select>
              </div>

              <div className="space-y-2 text-sm mt-4 text-gray-600">
                <div className="flex justify-between">
                  <span>Item Total</span>
                  <span>₹{itemTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span>₹{gst}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₹{deliveryFee}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 font-semibold">
                    <span>Promo Discount (HACK50)</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base text-gray-900 pt-2 border-t">
                  <span>To Pay</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={placeOrder}
                className="w-full mt-5 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition"
              >
                Pay ₹{grandTotal} via {paymentMethod.split(" ")[0]}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}