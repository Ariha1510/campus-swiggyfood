import { useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Utensils,
} from "lucide-react";
import { restaurantById } from "./data";

export function Logo({ compact = false }) {
  return (
    <Link to="/" className="brand-lockup" aria-label="CampusLoop home">
      <span className="brand-mark"><span /><span /><span /></span>
      {!compact && (
        <span className="brand-copy">
          <strong>Campus<span>Loop</span></strong>
          <small>GOOD FOOD, GOOD FLOW.</small>
        </span>
      )}
    </Link>
  );
}

const navigation = [
  { label: "Discover", to: "/", icon: "⌂", end: true },
  { label: "BudgetBites", to: "/budgetbites", icon: "₹" },
  { label: "CampusDrop", to: "/campusdrop", icon: "↗" },
  { label: "Smart Food Finder", to: "/smart-finder", icon: "✳" },
  { label: "Group Cart", to: "/group-cart", icon: "◎" },
  { label: "My Orders", to: "/orders", icon: "▤" },
];

export function AppShell({ cartCount, cartTotal, outletContext }) {
  const [mobileSearch, setMobileSearch] = useState("");
  const navigate = useNavigate();
  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/?q=${encodeURIComponent(mobileSearch)}`);
  };
  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Logo />
        <div className="campus-card">
          <span className="campus-pin"><MapPin size={16} /></span>
          <div><small>YOUR CAMPUS</small><strong>VIT Bhopal</strong></div>
          <ChevronRight size={16} className="campus-chevron" />
        </div>
        <div className="nav-caption">CAMPUS MENU</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <span className="nav-glyph">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === "CampusDrop" && <span className="nav-new">DEMO</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="loop-note">
            <span className="note-spark">✳</span>
            <strong>Good food.<br />Less waiting.</strong>
            <p>Your campus, on your time.</p>
            <ArrowDownRight size={18} />
          </div>
          <p className="sidebar-disclaimer">A student-first food coordination demo.</p>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <form className="top-search" onSubmit={submitSearch}>
            <Search size={18} />
            <input value={mobileSearch} onChange={(event) => setMobileSearch(event.target.value)} placeholder="Search food, outlets, cravings..." aria-label="Search food and outlets" />
            <kbd>↵</kbd>
          </form>
          <div className="topbar-right">
            <span className="campus-status"><i /> Campus is serving</span>
            <Link to="/campusdrop" className="cart-button" aria-label={`Cart: ${cartCount} ${cartCount === 1 ? "item" : "items"}, ₹${cartTotal}`}>
              <ShoppingBag size={18} />
              <span>Cart</span>
              <b>{cartCount}</b>
            </Link>
            <div className="avatar" title="Student profile">AS</div>
          </div>
        </header>
        <div className="mobile-heading">
          <div className="mobile-heading-top"><Logo /><Link to="/campusdrop" className="mobile-cart" aria-label={`Cart with ${cartCount} ${cartCount === 1 ? "item" : "items"}`}><ShoppingBag size={19} /><b>{cartCount}</b></Link></div>
          <form className="mobile-search" onSubmit={submitSearch}>
            <Search size={16} />
            <input value={mobileSearch} onChange={(event) => setMobileSearch(event.target.value)} placeholder="Search food, outlets, cravings..." aria-label="Search food and outlets" />
          </form>
        </div>
        <div className="page-content"><Outlet context={outletContext} /></div>
        <footer className="app-footer">
          <span>CampusLoop <span className="footer-dot">•</span> Less Waiting. Easier Pickup. Smarter Food Choices.</span>
          <span>Made for VIT Bhopal <span className="footer-heart">♥</span></span>
        </footer>
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navigation.slice(0, 5).map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}>
            <span>{item.icon}</span><small>{item.label === "Smart Food Finder" ? "Finder" : item.label}</small>
          </NavLink>
        ))}
        <NavLink to="/orders" className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}><span>▤</span><small>Orders</small></NavLink>
      </nav>
    </div>
  );
}

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow"><span />{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionHeading({ title, action, subtitle }) {
  return <div className="section-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

export function RestaurantCard({ restaurant }) {
  return (
    <Link to={`/outlet/${restaurant.id}`} className="restaurant-card">
      <div className="restaurant-photo-wrap">
        <img src={restaurant.image} alt="" className="restaurant-photo" loading="lazy" />
        <span className="photo-tag">CAMPUS PICK</span>
        <span className="restaurant-arrow"><ArrowRight size={16} /></span>
      </div>
      <div className="restaurant-details">
        <div className="restaurant-name-row"><h3>{restaurant.name}</h3><span className="rating"><Star size={12} fill="currentColor" />{restaurant.rating}</span></div>
        <p>{restaurant.cuisine}</p>
        <div className="restaurant-meta"><span><Clock3 size={13} />{restaurant.time}</span><i />₹{restaurant.priceForTwo} for two</div>
      </div>
    </Link>
  );
}

export function FoodCard({ food, onAdd, compact = false }) {
  const restaurant = restaurantById(food.restaurantId);
  const [added, setAdded] = useState(false);
  const add = () => {
    onAdd(food);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };
  return (
    <article className={`food-card${compact ? " compact" : ""}`}>
      <div className="food-photo-wrap">
        <img src={food.image} alt={food.name} className="food-photo" loading="lazy" />
        <span className={`diet-marker ${food.veg ? "veg" : "nonveg"}`} aria-label={food.veg ? "Vegetarian" : "Non-vegetarian"}><i /></span>
        <button className={`add-food-button${added ? " added" : ""}`} onClick={add} aria-label={`Add ${food.name} to cart`}>
          {added ? <Check size={16} /> : <Plus size={17} />}
          <span>{added ? "Added" : "ADD"}</span>
        </button>
      </div>
      <div className="food-info">
        <div className="food-title-row"><h3>{food.name}</h3><span className="food-rating"><Star size={11} fill="currentColor" />{food.rating}</span></div>
        <p className="food-description">{food.description}</p>
        <div className="food-bottom"><strong>₹{food.price}</strong><span>{restaurant?.name}</span></div>
      </div>
    </article>
  );
}

export function EmptyState({ icon: Icon = Utensils, title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon size={23} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return <div className="toast-message" role="status"><span><Check size={15} /></span>{message}</div>;
}

export function Pill({ children, active, onClick }) {
  return <button className={`pill-button${active ? " active" : ""}`} onClick={onClick}>{children}</button>;
}
