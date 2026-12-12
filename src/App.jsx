import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  Compass,
  Group,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  TicketCheck,
  Trash2,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import {
  Link,
  Route,
  Routes,
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  categories,
  foodById,
  foods,
  pickupLocations,
  pickupSlots,
  restaurantById,
  restaurants,
} from "./data";
import {
  AppShell,
  EmptyState,
  FoodCard,
  PageHeading,
  Pill,
  RestaurantCard,
  SectionHeading,
  Toast,
} from "./components";

const currency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function readStorage(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.warn(`CampusLoop could not read saved ${key}; starting fresh.`, error);
    return fallback;
  }
}

function App() {
  const [cart, setCart] = useState(() => readStorage("campusloop-cart", []));
  const [orders, setOrders] = useState(() => readStorage("campusloop-orders", []));
  const [group, setGroup] = useState(() => readStorage("campusloop-group", null));
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    window.localStorage.setItem("campusloop-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    window.localStorage.setItem("campusloop-orders", JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    if (group) window.localStorage.setItem("campusloop-group", JSON.stringify(group));
    else window.localStorage.removeItem("campusloop-group");
  }, [group]);
  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const notify = (message) => setToastMessage(message);
  const addFood = (food, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((line) => line.foodId === food.id);
      if (existing) {
        return current.map((line) => line.foodId === food.id ? { ...line, quantity: line.quantity + quantity } : line);
      }
      return [...current, { foodId: food.id, quantity }];
    });
    notify(`${food.name} added to your cart`);
  };
  const setQuantity = (foodId, quantity) => {
    setCart((current) => quantity <= 0
      ? current.filter((line) => line.foodId !== foodId)
      : current.map((line) => line.foodId === foodId ? { ...line, quantity } : line));
  };
  const clearCart = () => setCart([]);
  const cartDetails = cart
    .map((line) => ({ ...line, food: foodById(line.foodId) }))
    .filter((line) => line.food);
  const cartCount = cartDetails.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cartDetails.reduce((sum, line) => sum + line.food.price * line.quantity, 0);
  const context = {
    addFood,
    cart: cartDetails,
    cartCount,
    cartTotal,
    clearCart,
    group,
    notify,
    orders,
    setGroup,
    setOrders,
    setQuantity,
  };

  return (
    <>
      <Routes>
        <Route element={<AppShell cartCount={cartCount} cartTotal={cartTotal} outletContext={context} />}>
          <Route index element={<HomePage />} />
          <Route path="budgetbites" element={<BudgetBitesPage />} />
          <Route path="campusdrop" element={<CampusDropPage />} />
          <Route path="smart-finder" element={<SmartFinderPage />} />
          <Route path="group-cart" element={<GroupCartPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:orderId" element={<TrackingPage />} />
          <Route path="outlet/:outletId" element={<RestaurantPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <Toast message={toastMessage} />
    </>
  );
}

function HomePage() {
  const { addFood } = useOutletContext();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(200);
  useEffect(() => setQuery(searchParams.get("q") || ""), [searchParams]);
  const matchingFoods = useMemo(() => foods.filter((food) => {
    const searchText = `${food.name} ${food.description} ${restaurantById(food.restaurantId)?.name}`.toLowerCase();
    return food.price <= maxPrice
      && (category === "All" || food.category === category)
      && searchText.includes(query.toLowerCase().trim());
  }), [category, maxPrice, query]);
  const budgetOptions = [100, 150, 200];
  return (
    <div className="home-page">
      <section className="hero-panel">
        <div className="hero-content">
          <div className="hero-kicker"><span className="hero-kicker-mark">✳</span> YOUR CAMPUS, YOUR CRAVINGS</div>
          <h1>Hungry? Let&apos;s make<br />campus food <span>easier.</span></h1>
          <p>Discover good food, skip the queue, and pick it up on your schedule.</p>
          <div className="hero-actions">
            <Link to="/budgetbites" className="button button-dark">Find my next bite <ArrowRight size={17} /></Link>
            <div className="hero-campus"><MapPin size={14} /><span>VIT Bhopal University</span></div>
          </div>
          <div className="hero-note">Less Waiting. Easier Pickup. Smarter Food Choices.</div>
        </div>
        <div className="hero-art">
          <div className="hero-image-frame">
            <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=90" alt="Colorful fresh campus lunch bowl" />
          </div>
          <div className="hero-sticker"><span>GOOD<br />FOOD</span><i>✳</i></div>
          <div className="hero-pickup-card"><span className="pickup-card-icon"><MapPin size={17} /></span><span><small>PICKUP MADE SIMPLE</small><strong>Choose a spot. Grab & go.</strong></span><CheckCircle2 size={18} /></div>
          <span className="hero-doodle">✳</span>
        </div>
      </section>

      <section className="category-section">
        <SectionHeading title="What are you craving?" subtitle="A little something for every campus moment." />
        <div className="category-list">
          {categories.map((item, index) => (
            <button key={item.name} className={`category-tile category-tone-${index}`} onClick={() => { setCategory(item.name); document.getElementById("popular-food")?.scrollIntoView({ behavior: "smooth" }); }}>
              <span className="category-photo"><img src={item.image} alt="" loading="lazy" /></span>
              <span className="category-label">{item.name}<ArrowUpRight size={14} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="outlets-section">
        <SectionHeading title="Campus favourites" subtitle="Local spots students keep coming back to." action={<Link to="/campusdrop" className="text-link">Pickup info <ArrowRight size={15} /></Link>} />
        <div className="restaurant-grid">
          {restaurants.slice(0, 3).map((restaurant) => <RestaurantCard key={restaurant.id} restaurant={restaurant} />)}
        </div>
      </section>

      <section className="popular-section" id="popular-food">
        <SectionHeading title="Good food, your budget" subtitle="Filter by craving or set a price cap that works for you." />
        <div className="food-filter-row">
          <div className="filter-tabs" aria-label="Food category filter">
            {["All", ...categories.map((item) => item.name)].map((item) => <Pill key={item} active={category === item} onClick={() => setCategory(item)}>{item}</Pill>)}
          </div>
          <div className="budget-tabs">
            <span>UP TO</span>
            {budgetOptions.map((price) => <Pill key={price} active={maxPrice === price} onClick={() => setMaxPrice(price)}>₹{price}</Pill>)}
          </div>
        </div>
        {query && <div className="search-result-label"><Search size={14} /> Results for “{query}” <button onClick={() => { setQuery(""); window.history.replaceState({}, "", "/"); }}>Clear</button></div>}
        {matchingFoods.length ? (
          <div className="food-grid">{matchingFoods.slice(0, 8).map((food) => <FoodCard key={food.id} food={food} onAdd={addFood} />)}</div>
        ) : (
          <EmptyState title="No bites found" description="Try another search or loosen your filters." action={<button className="button button-outline" onClick={() => { setQuery(""); setCategory("All"); setMaxPrice(200); }}>Reset filters</button>} />
        )}
      </section>
      <section className="home-cta">
        <span className="home-cta-icon"><TicketCheck size={21} /></span>
        <div><strong>Meet your food at the right place.</strong><p>Skip the crowd with CampusDrop pickup coordination.</p></div>
        <Link to="/campusdrop" className="button button-white">Explore CampusDrop <ArrowRight size={16} /></Link>
      </section>
    </div>
  );
}

function RestaurantPage() {
  const { outletId } = useParams();
  const restaurant = restaurantById(outletId);
  const { addFood } = useOutletContext();
  const [category, setCategory] = useState("All");
  if (!restaurant) return <NotFoundPage />;
  const menu = foods.filter((food) => food.restaurantId === outletId && (category === "All" || food.category === category));
  return (
    <>
      <div className="back-link-row"><Link to="/"><ArrowLeft size={15} /> All campus outlets</Link></div>
      <section className="outlet-hero">
        <img src={restaurant.image} alt="" />
        <div className="outlet-hero-shade" />
        <div className="outlet-hero-copy"><span className="eyebrow eyebrow-light"><span /> VIT BHOPAL CAMPUS OUTLET</span><h1>{restaurant.name}</h1><p>{restaurant.cuisine}</p><div className="outlet-hero-meta"><span><Star size={14} fill="currentColor" />{restaurant.rating}</span><span><Clock3 size={14} />{restaurant.time}</span><span>₹{restaurant.priceForTwo} for two</span></div></div>
        <div className="outlet-open-pill"><i /> OPEN NOW</div>
      </section>
      <section className="outlet-menu-section">
        <SectionHeading title="The menu" subtitle="Fresh picks, ready for your next campus break." />
        <div className="filter-tabs menu-tabs">{["All", "Meals", "Snacks", "Beverages", "Late Night"].map((item) => <Pill key={item} active={category === item} onClick={() => setCategory(item)}>{item}</Pill>)}</div>
        <div className="food-grid">{menu.map((food) => <FoodCard key={food.id} food={food} onAdd={addFood} />)}</div>
      </section>
    </>
  );
}

function BudgetBitesPage() {
  const { addFood, cartCount, cartTotal } = useOutletContext();
  const [budget, setBudget] = useState("150");
  const [preference, setPreference] = useState("all");
  const [category, setCategory] = useState("All");
  const maxBudget = Number(budget);
  const affordable = foods.filter((food) => food.price <= maxBudget
    && (preference === "all" || (preference === "veg" ? food.veg : !food.veg))
    && (category === "All" || food.category === category));
  const combinations = [
    { title: "The study break", note: "A warm sip + a flaky bite", ids: ["masala-chai", "samosa"] },
    { title: "The comfort lunch", note: "A filling classic, no fuss", ids: ["rajma-rice"] },
    { title: "The fresh & light", note: "A little crunch, a lot of freshness", ids: ["masala-dosa", "masala-chai"] },
  ].map((combo) => ({ ...combo, items: combo.ids.map(foodById), total: combo.ids.map(foodById).reduce((sum, food) => sum + food.price, 0) }))
    .filter((combo) => combo.total <= maxBudget && combo.items.every((food) => preference === "all" || (preference === "veg" ? food.veg : !food.veg)));
  const addCombo = (combo) => combo.items.forEach((food) => addFood(food));
  return (
    <>
      <PageHeading eyebrow="BUDGETBITES" title={<>Big cravings.<br /><span className="heading-accent">Small spend.</span></>} description="Set your limit, find something delicious, and make every rupee count." action={<div className="heading-icon-badge"><Wallet size={23} /></div>} />
      <div className="budget-control-card">
        <div className="budget-control-copy"><span className="control-icon"><Wallet size={19} /></span><div><h2>What&apos;s your budget?</h2><p>We&apos;ll find the best bites that fit.</p></div></div>
        <label className="budget-input-wrap"><span>₹</span><input type="number" min="1" max="2000" value={budget} onChange={(event) => setBudget(event.target.value)} aria-label="Maximum budget in rupees" /><small>MAX</small></label>
        <div className="budget-range"><input type="range" min="50" max="500" step="10" value={Math.min(Number(budget) || 50, 500)} onChange={(event) => setBudget(event.target.value)} aria-label="Adjust budget" /><div><span>₹50</span><span>₹500+</span></div></div>
        <div className="preference-toggle"><span>I&apos;M LOOKING FOR</span><div><Pill active={preference === "all"} onClick={() => setPreference("all")}>Anything</Pill><Pill active={preference === "veg"} onClick={() => setPreference("veg")}>Veg</Pill><Pill active={preference === "nonveg"} onClick={() => setPreference("nonveg")}>Non-veg</Pill></div></div>
      </div>
      <section className="budget-results">
        <SectionHeading title="Bites within your budget" subtitle={`${affordable.length} tasty options at or below ${currency(maxBudget || 0)}.`} action={<div className="cart-total-chip"><ShoppingBag size={15} />{cartCount} items <b>{currency(cartTotal)}</b></div>} />
        <div className="filter-tabs menu-tabs">{["All", "Meals", "Snacks", "Beverages", "Late Night"].map((item) => <Pill key={item} active={category === item} onClick={() => setCategory(item)}>{item}</Pill>)}</div>
        {affordable.length ? <div className="food-grid">{affordable.map((food) => <FoodCard key={food.id} food={food} onAdd={addFood} />)}</div> : <EmptyState title="A little over budget" description="Try increasing your limit or switching your food preference." />}
      </section>
      <section className="combo-section">
        <SectionHeading title="Affordable combos" subtitle="Small combinations, happy stomachs." />
        {combinations.length ? <div className="combo-grid">{combinations.map((combo) => (
          <article className="combo-card" key={combo.title}><span className="combo-spark">✳</span><div className="combo-item-pictures">{combo.items.map((food) => <img src={food.image} alt="" key={food.id} />)}</div><h3>{combo.title}</h3><p>{combo.note}</p><div className="combo-footer"><span>Total <strong>{currency(combo.total)}</strong></span><button className="button button-orange button-small" onClick={() => addCombo(combo)}><Plus size={15} /> Add combo</button></div></article>
        ))}</div> : <div className="inline-empty">No combos fit this budget just yet. Try adding a little more. <button onClick={() => setBudget("150")}>Set to ₹150</button></div>}
      </section>
    </>
  );
}

function CampusDropPage() {
  const { cart, cartTotal, clearCart, notify, orders, setOrders, setQuantity } = useOutletContext();
  const [location, setLocation] = useState("");
  const [slot, setSlot] = useState("");
  const [pickupConfirmed, setPickupConfirmed] = useState(false);
  const navigate = useNavigate();
  const restaurantsInCart = [...new Set(cart.map((line) => restaurantById(line.food.restaurantId)?.name).filter(Boolean))];
  const confirmPickup = () => {
    if (!location || !slot) {
      notify("Choose a pickup point and time slot first");
      return;
    }
    setPickupConfirmed(true);
    notify("Pickup selection confirmed — you’re almost there");
  };
  const placeOrder = () => {
    if (!cart.length) {
      notify("Add something tasty before placing your order");
      return;
    }
    if (!pickupConfirmed) {
      notify("Confirm your pickup point and time first");
      return;
    }
    const order = {
      id: `CL-${Date.now().toString().slice(-6)}`,
      pickupCode: String(Math.floor(1000 + Math.random() * 9000)),
      location,
      slot,
      amount: cartTotal,
      items: cart.map((line) => ({ foodId: line.food.id, quantity: line.quantity })),
      restaurantNames: restaurantsInCart,
      statusIndex: 0,
      createdAt: new Date().toISOString(),
    };
    setOrders((current) => [order, ...current]);
    clearCart();
    notify("Order placed! Your pickup code is ready.");
    navigate(`/orders/${order.id}`);
  };
  const changeCart = (foodId, quantity) => setQuantity(foodId, quantity);
  return (
    <>
      <PageHeading eyebrow="THE CAMPUSLOOP DIFFERENCE" title={<>Meet your food.<br /><span className="heading-accent">Skip the wait.</span></>} description="Choose a campus pickup point that works for you. We’ll have your order ready when you are." action={<div className="heading-icon-badge"><MapPin size={23} /></div>} />
      <div className="demo-banner"><span className="demo-banner-icon">i</span><p><strong>Demo locations for this prototype.</strong> These proposed pickup points are not officially approved VIT Bhopal facilities.</p></div>
      <div className="campusdrop-layout">
        <section className="pickup-selection">
          <div className="step-heading"><span className="step-number">01</span><div><h2>Choose your pickup point</h2><p>Pick the spot that&apos;s closest to your next stop.</p></div></div>
          <div className="location-grid">
            {pickupLocations.map((point, index) => (
              <button key={point} className={`location-card${location === point ? " selected" : ""}`} onClick={() => { setLocation(point); setPickupConfirmed(false); }}>
                <span className={`location-symbol location-symbol-${index}`}><MapPin size={19} /></span><span className="location-card-copy"><strong>{point}</strong><small>VIT Bhopal · Demo location</small></span><span className="radio-dot">{location === point && <i />}</span>
              </button>
            ))}
          </div>
          <div className="step-heading step-heading-slot"><span className="step-number">02</span><div><h2>Pick a time slot</h2><p>We&apos;ll coordinate your order around your schedule.</p></div></div>
          <div className="slot-grid">{pickupSlots.map((time) => <button key={time} className={`slot-button${slot === time ? " selected" : ""}`} onClick={() => { setSlot(time); setPickupConfirmed(false); }}><Clock3 size={14} />{time}{slot === time && <Check size={14} />}</button>)}</div>
          <div className="pickup-confirm-row">
            <div className="selection-summary">{location && slot ? <><CheckCircle2 size={17} /><span><strong>{location}</strong><small>{slot}</small></span></> : <><MapPin size={17} /><span><strong>Your pickup plan</strong><small>Select a point and time to continue</small></span></>}</div>
            <button className={`button ${pickupConfirmed ? "button-confirmed" : "button-orange"}`} onClick={confirmPickup} disabled={pickupConfirmed}>{pickupConfirmed ? <><Check size={16} /> Pickup selection confirmed</> : <>Confirm Pickup Selection <ArrowRight size={16} /></>}</button>
          </div>
        </section>
        <aside className="order-summary-card">
          <div className="summary-card-heading"><span className="summary-bag"><ShoppingBag size={18} /></span><div><h2>Your order</h2><p>{cart.length} {cart.length === 1 ? "item" : "items"} · {restaurantsInCart.join(", ") || "Campus favourites"}</p></div></div>
          {cart.length ? <>
            <div className="summary-lines">{cart.map(({ food, quantity }) => <div className="summary-item" key={food.id}><div><strong>{food.name}</strong><small>{currency(food.price)} each</small></div><div className="quantity-control"><button aria-label={`Remove one ${food.name}`} onClick={() => changeCart(food.id, quantity - 1)}>{quantity === 1 ? <Trash2 size={13} /> : <Minus size={13} />}</button><span>{quantity}</span><button aria-label={`Add one ${food.name}`} onClick={() => changeCart(food.id, quantity + 1)}><Plus size={13} /></button></div><strong>{currency(food.price * quantity)}</strong></div>)}</div>
            <div className="summary-total"><span>Item total</span><strong>{currency(cartTotal)}</strong></div>
            <div className="summary-fee"><span>CampusLoop pickup coordination</span><strong>Free</strong></div>
            <div className="summary-grand-total"><span>To pay</span><strong>{currency(cartTotal)}</strong></div>
            <button className="button button-dark summary-place-order" onClick={placeOrder}><span>Place order &amp; get pickup code</span><ArrowRight size={17} /></button>
            <p className="summary-secure"><CheckCircle2 size={13} /> Demo order · no payment needed</p>
          </> : <div className="summary-empty"><ShoppingBag size={25} /><p>Your cart is waiting for something good.</p><Link to="/" className="text-link">Browse campus food <ArrowRight size={14} /></Link></div>}
        </aside>
      </div>
      <section className="pickup-how">
        <div><span className="how-step">A</span><strong>Order ahead</strong><p>Choose your meal and a slot.</p></div><ArrowRight size={17} /><div><span className="how-step">B</span><strong>We get it ready</strong><p>Head over when it&apos;s time.</p></div><ArrowRight size={17} /><div><span className="how-step">C</span><strong>Pick up &amp; go</strong><p>Show your code. Enjoy.</p></div>
      </section>
      {orders.length > 0 && <div className="last-order-link"><span>You have {orders.length} saved order{orders.length !== 1 ? "s" : ""}.</span><Link to="/orders">View order history <ArrowRight size={14} /></Link></div>}
    </>
  );
}

const preferenceOptions = [
  { id: "spicy", label: "Something spicy", icon: "🌶" },
  { id: "healthy", label: "Healthy & fresh", icon: "🥗" },
  { id: "quick meal", label: "Quick meal", icon: "⚡" },
  { id: "snacks", label: "Snack break", icon: "🍿" },
  { id: "beverages", label: "A drink", icon: "🥤" },
];

function SmartFinderPage() {
  const { addFood } = useOutletContext();
  const [budget, setBudget] = useState("150");
  const [preference, setPreference] = useState("quick meal");
  const [hasSearched, setHasSearched] = useState(false);
  const recommendations = useMemo(() => {
    const max = Number(budget);
    return foods
      .filter((food) => food.price <= max && max > 0)
      .map((food, index) => ({ food, score: food.tags.includes(preference) ? 2 : 0, index }))
      .sort((a, b) => b.score - a.score || a.food.price - b.food.price || a.index - b.index)
      .slice(0, 3)
      .map(({ food }) => food);
  }, [budget, preference]);
  const reasonFor = (food) => {
    const label = preference === "quick meal" ? "quick to enjoy between classes" : preference === "healthy" ? "a fresh, feel-good choice" : preference === "spicy" ? "a little kick for your craving" : preference === "snacks" ? "perfect for a small campus break" : "a refreshing sip for your day";
    return `${food.price <= Number(budget) ? "Fits your budget" : "A campus favourite"} and is ${label}.`;
  };
  return (
    <>
      <PageHeading eyebrow="SMART FOOD FINDER" title={<>Your next favourite,<br /><span className="heading-accent">found for you.</span></>} description="Tell us what you feel like and we’ll match it to your budget." action={<div className="heading-icon-badge"><Sparkles size={23} /></div>} />
      <div className="finder-panel">
        <div className="finder-panel-head"><span className="finder-spark"><Sparkles size={17} /></span><div><strong>Let&apos;s find your bite</strong><small>A simple, on-device recommendation — no AI service connected.</small></div><span className="offline-chip"><i /> LOCAL PICKS</span></div>
        <div className="finder-controls">
          <label className="finder-budget-label" htmlFor="finder-budget"><span>MY BUDGET</span><div><b>₹</b><input id="finder-budget" type="number" min="1" max="2000" value={budget} onChange={(event) => setBudget(event.target.value)} /><small>MAX</small></div></label>
          <div className="finder-preferences"><span>WHAT SOUNDS GOOD?</span><div className="preference-cards">{preferenceOptions.map((option) => <button key={option.id} className={`preference-card${preference === option.id ? " selected" : ""}`} onClick={() => setPreference(option.id)}><span>{option.icon}</span><small>{option.label}</small></button>)}</div></div>
          <button className="button button-orange finder-submit" onClick={() => setHasSearched(true)} disabled={!Number(budget) || Number(budget) < 1}>Find my food <Sparkles size={16} /></button>
        </div>
      </div>
      <section className="finder-results">
        <SectionHeading title={hasSearched ? "Your CampusLoop picks" : "A few ideas to get you started"} subtitle={recommendations.length ? `Matched to ${preferenceOptions.find((option) => option.id === preference)?.label.toLowerCase()} and a ${currency(Number(budget) || 0)} budget.` : "Enter a budget to see what’s on the menu."} />
        {recommendations.length ? <div className="recommendation-grid">{recommendations.map((food, index) => (
          <article className="recommendation-card" key={food.id}><div className="recommendation-image"><img src={food.image} alt={food.name} /><span className="recommend-number">0{index + 1}</span><span className="recommend-match"><Sparkles size={12} /> GOOD MATCH</span></div><div className="recommendation-copy"><div className="recommend-food-meta"><span>{restaurantById(food.restaurantId)?.name}</span><span><Star size={12} fill="currentColor" />{food.rating}</span></div><h3>{food.name}</h3><p>{reasonFor(food)}</p><div className="recommendation-footer"><strong>{currency(food.price)}</strong><button className="button button-orange button-small" onClick={() => addFood(food)}><Plus size={15} /> Add to cart</button></div></div></article>
        ))}</div> : <EmptyState title="No matches at that budget" description="Try raising your budget a little to discover more picks." />}
      </section>
      <div className="finder-footnote"><Sparkles size={14} /> Recommendations are generated locally from mock menu data and selected preferences.</div>
    </>
  );
}

function GroupCartPage() {
  const { addFood, group, setGroup, notify } = useOutletContext();
  const [student, setStudent] = useState("");
  const [selectedFood, setSelectedFood] = useState(foods[0].id);
  const [quantity, setQuantity] = useState("1");
  const createGroup = () => {
    const code = `LOOP-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    setGroup({ code, createdAt: new Date().toISOString(), entries: [] });
    notify("Your group cart is ready to share");
  };
  const addParticipantItem = (event) => {
    event.preventDefault();
    const trimmedStudent = student.trim();
    const count = Number(quantity);
    const food = foodById(selectedFood);
    if (!group) {
      notify("Create a group cart before adding items");
      return;
    }
    if (!trimmedStudent || !food || !Number.isInteger(count) || count < 1 || count > 20) {
      notify("Enter a student name and a valid quantity (1–20)");
      return;
    }
    setGroup((current) => ({ ...current, entries: [...current.entries, { student: trimmedStudent, foodId: food.id, quantity: count }] }));
    setStudent("");
    setQuantity("1");
    notify(`${food.name} added for ${trimmedStudent}`);
  };
  const entries = group?.entries || [];
  const total = entries.reduce((sum, entry) => sum + (foodById(entry.foodId)?.price || 0) * entry.quantity, 0);
  const participantNames = [...new Set(entries.map((entry) => entry.student))];
  const shares = participantNames.map((name) => ({
    name,
    amount: entries.filter((entry) => entry.student === name).reduce((sum, entry) => sum + (foodById(entry.foodId)?.price || 0) * entry.quantity, 0),
  }));
  const equalShare = shares.length ? Math.ceil(total / shares.length) : 0;
  const continueToPickup = (event) => {
    if (!entries.length) {
      event.preventDefault();
      notify("Add at least one group item before pickup");
      return;
    }
    entries.forEach((entry) => {
      const food = foodById(entry.foodId);
      if (food) addFood(food, entry.quantity);
    });
    setGroup(null);
    notify("Group picks added to your pickup cart");
  };
  return (
    <>
      <PageHeading eyebrow="BETTER TOGETHER" title={<>One cart.<br /><span className="heading-accent">Everyone&apos;s order.</span></>} description="Gather your crew’s cravings into one easy campus order." action={<div className="heading-icon-badge"><Users size={23} /></div>} />
      {!group ? (
        <section className="create-group-panel"><div className="group-illustration"><span className="group-avatar avatar-one">A</span><span className="group-avatar avatar-two">R</span><span className="group-avatar avatar-three">M</span><span className="group-plus"><Plus size={17} /></span></div><div className="create-group-copy"><span className="eyebrow"><span /> GROUP FOOD, SIMPLIFIED</span><h2>Good food is better shared.</h2><p>Create a demo group cart, add everyone&apos;s picks, and see the split before you order.</p><button className="button button-orange" onClick={createGroup}>Create a group cart <ArrowRight size={16} /></button></div><div className="group-decoration">✳</div></section>
      ) : (
        <div className="group-order-layout">
          <section className="group-main-panel">
            <div className="group-code-banner"><span className="group-code-icon"><Users size={18} /></span><div><small>YOUR SHAREABLE DEMO CODE</small><strong>{group.code}</strong></div><button className="copy-code-button" onClick={async () => { try { await navigator.clipboard.writeText(group.code); notify("Group code copied"); } catch { notify(`Share code: ${group.code}`); } }}>Copy code</button></div>
            <div className="group-add-heading"><div><h2>Add someone&apos;s order</h2><p>Simulate friends adding their own items to this group.</p></div><button className="button button-outline button-small" onClick={createGroup}>New group</button></div>
            <form className="group-entry-form" onSubmit={addParticipantItem}>
              <label>STUDENT NAME<input value={student} onChange={(event) => setStudent(event.target.value)} placeholder="e.g. Aarav" maxLength={32} required /></label>
              <label>FOOD ITEM<select value={selectedFood} onChange={(event) => setSelectedFood(event.target.value)}>{foods.map((food) => <option value={food.id} key={food.id}>{food.name} · {currency(food.price)}</option>)}</select></label>
              <label className="quantity-field">QTY<input type="number" value={quantity} min="1" max="20" onChange={(event) => setQuantity(event.target.value)} required /></label>
              <button className="button button-orange group-add-button" type="submit"><Plus size={16} /> Add item</button>
            </form>
            <div className="group-items-heading"><div><h2>In the group cart <span>{entries.length}</span></h2><p>{participantNames.length ? `${participantNames.length} student${participantNames.length === 1 ? "" : "s"} ordering together` : "The first pick starts the party."}</p></div><span className="live-tag"><i /> LIVE DEMO</span></div>
            {entries.length ? <div className="participant-list">{participantNames.map((name) => (
              <div className="participant-card" key={name}><div className="participant-avatar">{name.charAt(0).toUpperCase()}</div><div className="participant-details"><strong>{name}</strong>{entries.filter((entry) => entry.student === name).map((entry, index) => { const food = foodById(entry.foodId); return <span key={`${entry.foodId}-${index}`}>{entry.quantity}× {food?.name}</span>; })}</div><strong className="participant-subtotal">{currency(shares.find((share) => share.name === name)?.amount)}</strong></div>
            ))}</div> : <EmptyState title="No picks yet" description="Add an item above to see the group order take shape." />}
          </section>
          <aside className="group-summary-panel"><span className="group-summary-icon"><Group size={20} /></span><h2>Split the good stuff</h2><p>See how the order adds up before pickup.</p><div className="group-summary-total"><span>Combined order</span><strong>{currency(total)}</strong></div><div className="group-summary-divider" /><div className="split-summary-head"><span>PAYMENT-SPLIT PREVIEW</span><small>{shares.length} STUDENTS</small></div>{shares.length ? <div className="split-list">{shares.map((share) => <div key={share.name}><span><i>{share.name.charAt(0).toUpperCase()}</i>{share.name}</span><strong>{currency(share.amount)}</strong></div>)}</div> : <div className="split-empty"><Users size={18} /> Add people to see the split.</div>}<div className="equal-split-row"><span>Equal split estimate</span><strong>{shares.length ? `${currency(equalShare)} / person` : "—"}</strong></div><div className="demo-payment-note"><CheckCircle2 size={15} /> Demo only — no payments collected.</div>          <Link to="/campusdrop" className={`button button-dark group-checkout${entries.length ? "" : " disabled-link"}`} onClick={continueToPickup}>Continue to CampusDrop <ArrowRight size={16} /></Link></aside>
        </div>
      )}
      <div className="group-demo-note"><span>✳</span><p>Group ordering is simulated for demo purposes. A shareable code is generated locally and does not create a live order room.</p></div>
    </>
  );
}

const statusSteps = ["Order Placed", "Preparing", "Ready for Pickup", "Successfully Collected"];
const statusDescriptions = ["Your order is in. We’ve got your details.", "The outlet is preparing your food.", "Your food is ready at the pickup point.", "You picked it up. Enjoy every bite!"];

function OrderStatusBadge({ statusIndex }) {
  return <span className={`order-status-badge status-${statusIndex}`}>{statusIndex === 3 ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}{statusSteps[statusIndex]}</span>;
}

function OrdersPage() {
  const { orders } = useOutletContext();
  return (
    <>
      <PageHeading eyebrow="YOUR CAMPUSLOOP" title={<>Orders, all<br /><span className="heading-accent">in one place.</span></>} description="Keep an eye on what’s on the way and what you’ve picked up." action={<div className="heading-icon-badge"><ShoppingBag size={23} /></div>} />
      {orders.length ? <section className="orders-list-section"><SectionHeading title="Order history" subtitle={`${orders.length} order${orders.length === 1 ? "" : "s"} saved on this device.`} /><div className="orders-list">{orders.map((order) => {
        const orderFoods = order.items.map((item) => ({ ...item, food: foodById(item.foodId) })).filter((item) => item.food);
        return <Link to={`/orders/${order.id}`} className="order-list-card" key={order.id}><div className="order-list-icon"><Utensils size={18} /></div><div className="order-list-main"><div className="order-list-title"><h3>{order.restaurantNames?.join(", ") || "CampusLoop order"}</h3><OrderStatusBadge statusIndex={order.statusIndex} /></div><p>{orderFoods.map((item) => `${item.quantity}× ${item.food.name}`).join(" · ")}</p><div className="order-list-meta"><span>{order.id}</span><span><MapPin size={13} />{order.location}</span></div></div><div className="order-list-right"><strong>{currency(order.amount)}</strong><span>Pickup code <b>{order.pickupCode}</b></span><ArrowRight size={16} /></div></Link>;
      })}</div></section> : <EmptyState icon={ShoppingBag} title="Your order story starts here" description="Place a demo order and track it through each pickup milestone." action={<Link to="/" className="button button-orange">Explore campus food <ArrowRight size={16} /></Link>} />}
    </>
  );
}

function TrackingPage() {
  const { orderId } = useParams();
  const { orders, setOrders, notify } = useOutletContext();
  const order = orders.find((item) => item.id === orderId);
  const navigate = useNavigate();
  if (!order) return <><PageHeading eyebrow="ORDER TRACKING" title="Order not found" description="This order may have been cleared from this device." /><EmptyState title="No matching order" description="Browse campus favourites to start a new order." action={<Link to="/" className="button button-orange">Go to Discover <ArrowRight size={16} /></Link>} /></>;
  const orderFoods = order.items.map((item) => ({ ...item, food: foodById(item.foodId) })).filter((item) => item.food);
  const advanceStatus = () => {
    if (order.statusIndex >= 3) return;
    const next = order.statusIndex + 1;
    setOrders((current) => current.map((item) => item.id === order.id ? { ...item, statusIndex: next } : item));
    notify(next === 3 ? "Pickup complete — enjoy your meal!" : `Order updated: ${statusSteps[next]}`);
  };
  return (
    <>
      <div className="back-link-row"><Link to="/orders"><ArrowLeft size={15} /> My orders</Link></div>
      <PageHeading eyebrow="LIVE ORDER TRACKING" title={order.statusIndex === 3 ? <>Picked up.<br /><span className="heading-accent">Enjoy your meal!</span></> : <>Your food is<br /><span className="heading-accent">on its way.</span></>} description={`Order ${order.id} · ${new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`} action={<OrderStatusBadge statusIndex={order.statusIndex} />} />
      {order.statusIndex === 3 && <div className="collected-banner"><span><CheckCircle2 size={22} /></span><div><strong>That&apos;s a wrap — you&apos;ve collected your order!</strong><p>Thanks for making your campus food run a little smarter.</p></div><span className="collected-confetti">✳</span></div>}
      <div className="tracking-layout">
        <section className="tracking-card">
          <div className="tracking-card-heading"><div><span className="tracking-live-dot"><i /> DEMO TRACKING</span><h2>Order progress</h2></div><div className="tracking-order-icon"><Utensils size={20} /></div></div>
          <div className="timeline">{statusSteps.map((step, index) => {
            const completed = index <= order.statusIndex;
            const current = index === order.statusIndex && order.statusIndex < 3;
            return <div className={`timeline-step${completed ? " completed" : ""}${current ? " current" : ""}`} key={step}><div className="timeline-marker">{completed ? <Check size={13} /> : <span>{String(index + 1).padStart(2, "0")}</span>}</div><div className="timeline-copy"><strong>{step}</strong><p>{statusDescriptions[index]}</p></div>{current && <span className="timeline-now">NOW</span>}</div>;
          })}</div>
          {order.statusIndex < 3 ? <button className="button button-orange tracking-advance" onClick={advanceStatus}>Simulate next order status <ArrowRight size={16} /></button> : <button className="button button-dark tracking-advance" onClick={() => navigate("/")}>Back to campus food <ArrowRight size={16} /></button>}
          <p className="tracking-demo-caption">This is a demo timeline. Tap the button to move your order forward.</p>
        </section>
        <aside className="tracking-order-details">
          <div className="tracking-details-heading"><span className="detail-icon"><ShoppingBag size={17} /></span><div><h2>Order details</h2><small>{order.id}</small></div></div>
          <div className="detail-restaurant"><div className="restaurant-mini-icon"><Utensils size={17} /></div><div><strong>{order.restaurantNames?.join(", ") || "CampusLoop outlet"}</strong><small>{orderFoods.map(({ quantity, food }) => `${quantity}× ${food.name}`).join(", ")}</small></div></div>
          <div className="details-line"><span>Order amount</span><strong>{currency(order.amount)}</strong></div>
          <div className="details-line"><span>Items</span><strong>{orderFoods.reduce((sum, item) => sum + item.quantity, 0)}</strong></div>
          <div className="pickup-info-card"><span className="pickup-info-icon"><MapPin size={17} /></span><div><small>PICKUP POINT · DEMO LOCATION</small><strong>{order.location}</strong><span><Clock3 size={13} /> {order.slot}</span></div></div>
          <div className="pickup-code-card"><div className="code-card-heading"><div><small>YOUR PICKUP CODE</small><strong>{order.pickupCode}</strong></div><span className="code-status"><CheckCircle2 size={13} />{order.statusIndex === 3 ? "COLLECTED" : "SHOW AT PICKUP"}</span></div><div className="qr-visual" aria-label={`Pickup verification visual for code ${order.pickupCode}`}><div className="qr-pattern"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div><span className="qr-center">CL</span></div><p>Show this code at your selected pickup point to verify your demo order.</p></div>
          <div className="details-safe-note"><CheckCircle2 size={14} /> Demo pickup code — not for real orders.</div>
        </aside>
      </div>
    </>
  );
}

function NotFoundPage() {
  return <div className="not-found"><span><Compass size={28} /></span><div className="eyebrow"><span /> OFF THE MENU</div><h1>Looks like we took a wrong turn.</h1><p>This page isn&apos;t on today&apos;s menu. Let&apos;s get you back to the good stuff.</p><Link to="/" className="button button-orange">Back to Discover <ArrowRight size={16} /></Link></div>;
}

export default App;
