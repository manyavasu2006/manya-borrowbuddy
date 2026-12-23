
import { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  Laptop,
  Search,
  Plus,
  ArrowRight,
  ShieldCheck,
  Users,
  Repeat2,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Package,
  ClipboardList,
  UserCircle,
  Bell,
  Trash2,
  Check,
  XCircle,
  RotateCcw,
  MapPin,
  Clock,
  RefreshCw
} from "lucide-react";

import Auth from "./Auth";
import "./App.css";
import "./Dashboard.css";

const API = "http://localhost:5001/api";

const categories = [
  "Books",
  "Electronics",
  "Stationery",
  "Lab Equipment",
  "Sports",
  "Other"
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch(`${API}/me`, {
          credentials: "include"
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        setCheckingSession(false);
      }
    }

    checkSession();
  }, []);

  function openAuth(register = false) {
    setIsRegister(register);
    setShowAuth(true);
  }

  async function handleLogout() {
    try {
      await fetch(`${API}/logout`, {
        method: "POST",
        credentials: "include"
      });

      setUser(null);
      setShowAuth(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  if (checkingSession) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">
          <Repeat2 size={30} />
        </div>
        <h2>BorrowBuddy</h2>
        <p>Getting things ready for you...</p>
      </div>
    );
  }

  if (showAuth) {
    return (
      <Auth
        initialRegister={isRegister}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setShowAuth(false);
        }}
        onBack={() => setShowAuth(false)}
      />
    );
  }

  if (user) {
    return (
      <Dashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="logo" href="#home">
          <span className="logo-icon">
            <Repeat2 size={23} />
          </span>
          BorrowBuddy
        </a>

        <div className={`nav-links ${menuOpen ? "show" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#how" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#explore" onClick={() => setMenuOpen(false)}>Get started</a>
        </div>

        <div className="nav-actions">
          <button className="login-btn" onClick={() => openAuth(false)}>
            Log in
          </button>

          <button className="signup-btn" onClick={() => openAuth(true)}>
            Get started <ArrowRight size={16} />
          </button>
        </div>

        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="announcement">
              <span className="announcement-dot"></span>
              MADE FOR CAMPUS LIFE
            </div>

            <h1>
              Why buy when<br />
              you can <span>borrow?</span>
            </h1>

            <p className="hero-description">
              Your campus, your community, your resources.
              Borrow what you need and lend what you don't.
              Sharing made simple with BorrowBuddy.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-btn"
                onClick={() => openAuth(true)}
              >
                Explore items <ArrowRight size={18} />
              </button>

              <button
                className="secondary-btn"
                onClick={() => openAuth(true)}
              >
                <Plus size={18} /> List an item
              </button>
            </div>

            <div className="trust-row">
              <div className="avatar-stack">
                <span>M</span>
                <span>D</span>
                <span>A</span>
                <span>S</span>
              </div>

              <div>
                <strong>Built for students</strong>
                <p>Share more. Spend less.</p>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="floating-card card-top">
              <span className="floating-icon purple">
                <BookOpen />
              </span>
              <div>
                <strong>Study materials</strong>
                <small>Share knowledge</small>
              </div>
            </div>

            <div className="main-illustration">
              <div className="illustration-circle"></div>
              <div className="illustration-content">
                <div className="big-icon">
                  <Laptop size={76} strokeWidth={1.3} />
                </div>
                <span className="illustration-tag">
                  SHARE • BORROW • REPEAT
                </span>
                <h3>Everything you need,<br />right on campus.</h3>
              </div>
            </div>

            <div className="floating-card card-bottom">
              <span className="floating-icon green">
                <ShieldCheck />
              </span>
              <div>
                <strong>Campus community</strong>
                <small>Borrow with confidence</small>
              </div>
            </div>
          </div>
        </section>

        <section className="features" id="how">
          <div className="section-heading">
            <span>WHY BORROWBUDDY?</span>
            <h2>Sharing makes campus life easier.</h2>
            <p>
              A smarter way to make the most of what your campus already has.
            </p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon purple-bg">
                <Search />
              </div>
              <h3>Find what you need</h3>
              <p>
                Discover books, gadgets, calculators and other useful campus essentials.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon green-bg">
                <Repeat2 />
              </div>
              <h3>Borrow and lend</h3>
              <p>
                Request items from fellow students or share things you no longer need.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon orange-bg">
                <Users />
              </div>
              <h3>Build community</h3>
              <p>
                Connect with students and make sharing a part of everyday campus life.
              </p>
            </div>
          </div>
        </section>

        <section className="explore-section" id="explore">
          <div>
            <span>READY TO GET STARTED?</span>
            <h2>Your next useful find is just a borrow away.</h2>
          </div>

          <button className="primary-btn" onClick={() => openAuth(true)}>
            Join BorrowBuddy <ArrowRight size={18} />
          </button>
        </section>
      </main>

      <footer>
        <a className="logo" href="#home">
          <span className="logo-icon">
            <Repeat2 size={20} />
          </span>
          BorrowBuddy
        </a>
        <p>Made for students, powered by sharing. © 2026 BorrowBuddy.</p>
      </footer>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [items, setItems] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [requests, setRequests] = useState({ received: [], sent: [] });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [itemForm, setItemForm] = useState({
    title: "",
    category: "Books",
    description: "",
    item_condition: "Good",
    location: "",
    image_url: ""
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [itemsResponse, myItemsResponse, requestsResponse] =
        await Promise.all([
          fetch(`${API}/items`, { credentials: "include" }),
          fetch(`${API}/my-items`, { credentials: "include" }),
          fetch(`${API}/requests`, { credentials: "include" })
        ]);

      if (!itemsResponse.ok || !myItemsResponse.ok || !requestsResponse.ok) {
        throw new Error("Could not load your dashboard. Please log in again.");
      }

      const [itemsData, myItemsData, requestsData] = await Promise.all([
        itemsResponse.json(),
        myItemsResponse.json(),
        requestsResponse.json()
      ]);

      setItems(itemsData);
      setMyItems(myItemsData);
      setRequests(requestsData);

    } catch (err) {
      setError(err.message || "Something went wrong while loading data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddItem(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setActionLoading(true);

    try {
      const response = await fetch(`${API}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(itemForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add item.");
      }

      setSuccess("Your item has been listed successfully!");
      setItemForm({
        title: "",
        category: "Books",
        description: "",
        item_condition: "Good",
        location: "",
        image_url: ""
      });

      await loadData();
      setActiveTab("my-items");

    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleBorrow(itemId) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}/items/${itemId}/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          return_date: "",
          message: "I would like to borrow this item."
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to send borrow request.");
      }

      setSuccess("Borrow request sent successfully!");
      await loadData();

    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(itemId) {
    const confirmed = window.confirm("Are you sure you want to delete this listing?");
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}/items/${itemId}`, {
        method: "DELETE",
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete item.");
      }

      setSuccess("Your listing has been deleted.");
      await loadData();

    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRespond(requestId, action) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}/requests/${requestId}/respond`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ action })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update request.");
      }

      setSuccess(`Request ${action} successfully.`);
      await loadData();

    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReturn(requestId) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}/requests/${requestId}/return`, {
        method: "POST",
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to confirm return.");
      }

      setSuccess("Item return confirmed!");
      await loadData();

    } catch (err) {
      setError(err.message);
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  const pendingReceived = requests.received.filter(
    (request) => request.status === "pending"
  ).length;

  const pendingSent = requests.sent.filter(
    (request) => request.status === "pending"
  ).length;

  const borrowedItems = requests.sent.filter(
    (request) => request.status === "accepted"
  ).length;

  function navigate(tab) {
    setActiveTab(tab);
    setError("");
    setSuccess("");
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="#dashboard">
          <span className="dashboard-brand-icon">
            <Repeat2 size={23} />
          </span>
          <span>BorrowBuddy</span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>

        <button
          className={`sidebar-link ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => navigate("dashboard")}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          className={`sidebar-link ${activeTab === "explore" ? "active" : ""}`}
          onClick={() => navigate("explore")}
        >
          <Search size={19} />
          Explore items
        </button>

        <button
          className={`sidebar-link ${activeTab === "add-item" ? "active" : ""}`}
          onClick={() => navigate("add-item")}
        >
          <Plus size={19} />
          Add an item
        </button>

        <button
          className={`sidebar-link ${activeTab === "my-items" ? "active" : ""}`}
          onClick={() => navigate("my-items")}
        >
          <Package size={19} />
          My items
        </button>

        <button
          className={`sidebar-link ${activeTab === "requests" ? "active" : ""}`}
          onClick={() => navigate("requests")}
        >
          <ClipboardList size={19} />
          Borrow requests
          {pendingReceived > 0 && (
            <span className="sidebar-count">{pendingReceived}</span>
          )}
        </button>

        <div className="sidebar-bottom">
          <button
            className={`sidebar-link ${activeTab === "profile" ? "active" : ""}`}
            onClick={() => navigate("profile")}
          >
            <UserCircle size={19} />
            My profile
          </button>

          <button className="sidebar-link logout-link" onClick={onLogout}>
            <LogOut size={19} />
            Log out
          </button>

          <div className="sidebar-user">
            <div className="user-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <small>Campus member</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="topbar-small">CAMPUS COMMUNITY</span>
            <h2>
              {activeTab === "dashboard" && "Dashboard"}
              {activeTab === "explore" && "Explore items"}
              {activeTab === "add-item" && "List an item"}
              {activeTab === "my-items" && "My items"}
              {activeTab === "requests" && "Borrow requests"}
              {activeTab === "profile" && "My profile"}
            </h2>
          </div>

          <div className="topbar-right">
            <button
              className="icon-button"
              title="Refresh dashboard"
              onClick={loadData}
            >
              <RefreshCw size={18} />
            </button>

            <div className="topbar-user">
              <div className="user-avatar">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span>{user.name}</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {error && (
            <div className="dashboard-alert error-alert">
              <XCircle size={18} />
              {error}
              <button onClick={() => setError("")}><X size={16} /></button>
            </div>
          )}

          {success && (
            <div className="dashboard-alert success-alert">
              <Check size={18} />
              {success}
              <button onClick={() => setSuccess("")}><X size={16} /></button>
            </div>
          )}

          {loading ? (
            <div className="dashboard-loading">
              <RefreshCw className="spin-icon" size={25} />
              <p>Loading your campus marketplace...</p>
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <>
                  <section className="dashboard-welcome">
                    <div>
                      <span className="welcome-tag">YOUR CAMPUS, YOUR COMMUNITY</span>
                      <h1>
                        Hey, {user.name?.split(" ")[0]}! <span>👋</span>
                      </h1>
                      <p>
                        Ready to share something or find something useful today?
                      </p>

                      <div className="welcome-actions">
                        <button
                          className="dashboard-primary"
                          onClick={() => navigate("explore")}
                        >
                          Explore items <ArrowRight size={17} />
                        </button>

                        <button
                          className="dashboard-secondary"
                          onClick={() => navigate("add-item")}
                        >
                          <Plus size={17} /> List an item
                        </button>
                      </div>
                    </div>

                    <div className="welcome-art">
                      <div className="welcome-art-circle">
                        <Repeat2 size={72} />
                      </div>
                      <span>SHARE • BORROW • REPEAT</span>
                    </div>
                  </section>

                  <section className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-icon lavender">
                        <Package size={21} />
                      </div>
                      <span>My listings</span>
                      <strong>{myItems.length}</strong>
                      <small>Items shared by you</small>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon mint">
                        <ClipboardList size={21} />
                      </div>
                      <span>Requests received</span>
                      <strong>{pendingReceived}</strong>
                      <small>Waiting for your response</small>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon peach">
                        <Clock size={21} />
                      </div>
                      <span>Requests sent</span>
                      <strong>{pendingSent}</strong>
                      <small>Waiting for approval</small>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon blue">
                        <Repeat2 size={21} />
                      </div>
                      <span>Currently borrowing</span>
                      <strong>{borrowedItems}</strong>
                      <small>Accepted requests</small>
                    </div>
                  </section>

                  <section className="dashboard-section">
                    <div className="section-title-row">
                      <div>
                        <span className="dashboard-eyebrow">DISCOVER</span>
                        <h2>Recently shared items</h2>
                      </div>

                      <button
                        className="text-link"
                        onClick={() => navigate("explore")}
                      >
                        View all <ArrowRight size={16} />
                      </button>
                    </div>

                    {items.length === 0 ? (
                      <EmptyState
                        icon={<Package size={28} />}
                        title="No items listed yet"
                        message="Be the first to share something with your campus community."
                        buttonText="List your first item"
                        onClick={() => navigate("add-item")}
                      />
                    ) : (
                      <div className="item-grid">
                        {items.slice(0, 3).map((item) => (
                          <ItemCard
                            key={item.id}
                            item={item}
                            user={user}
                            onBorrow={handleBorrow}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {activeTab === "explore" && (
                <section className="dashboard-section">
                  <div className="page-intro">
                    <span className="dashboard-eyebrow">CAMPUS MARKETPLACE</span>
                    <h1>Find something useful.</h1>
                    <p>Explore items shared by students in your community.</p>
                  </div>

                  <div className="search-toolbar">
                    <div className="market-search">
                      <Search size={19} />
                      <input
                        type="text"
                        placeholder="Search books, calculators, gadgets..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="All">All categories</option>
                      {categories.map((value) => (
                        <option key={value} value={value}>{value}</option>
                      ))}
                    </select>
                  </div>

                  {filteredItems.length === 0 ? (
                    <EmptyState
                      icon={<Search size={28} />}
                      title="No matching items found"
                      message="Try another search or category. You can also list an item yourself."
                      buttonText="List an item"
                      onClick={() => navigate("add-item")}
                    />
                  ) : (
                    <div className="item-grid">
                      {filteredItems.map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          user={user}
                          onBorrow={handleBorrow}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {activeTab === "add-item" && (
                <section className="dashboard-section">
                  <div className="page-intro">
                    <span className="dashboard-eyebrow">SHARE WITH YOUR CAMPUS</span>
                    <h1>List something useful.</h1>
                    <p>Let another student borrow an item you are not using.</p>
                  </div>

                  <form className="item-form" onSubmit={handleAddItem}>
                    <div className="form-heading">
                      <div className="form-heading-icon">
                        <Plus size={23} />
                      </div>
                      <div>
                        <h2>Item details</h2>
                        <p>Enter the details of the item you want to share.</p>
                      </div>
                    </div>

                    <label>
                      Item name *
                      <input
                        type="text"
                        placeholder="Example: Scientific calculator"
                        value={itemForm.title}
                        onChange={(e) => setItemForm({
                          ...itemForm,
                          title: e.target.value
                        })}
                        required
                      />
                    </label>

                    <div className="form-two-columns">
                      <label>
                        Category *
                        <select
                          value={itemForm.category}
                          onChange={(e) => setItemForm({
                            ...itemForm,
                            category: e.target.value
                          })}
                          required
                        >
                          {categories.map((value) => (
                            <option key={value} value={value}>{value}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Item condition
                        <select
                          value={itemForm.item_condition}
                          onChange={(e) => setItemForm({
                            ...itemForm,
                            item_condition: e.target.value
                          })}
                        >
                          <option>New</option>
                          <option>Like New</option>
                          <option>Good</option>
                          <option>Fair</option>
                        </select>
                      </label>
                    </div>

                    <label>
                      Description
                      <textarea
                        placeholder="Tell students a little about your item..."
                        rows="4"
                        value={itemForm.description}
                        onChange={(e) => setItemForm({
                          ...itemForm,
                          description: e.target.value
                        })}
                      />
                    </label>

                    <label>
                      Campus location
                      <input
                        type="text"
                        placeholder="Example: Library, Block A"
                        value={itemForm.location}
                        onChange={(e) => setItemForm({
                          ...itemForm,
                          location: e.target.value
                        })}
                      />
                    </label>

                    <label>
                      Image URL (optional)
                      <input
                        type="url"
                        placeholder="https://example.com/item-image.jpg"
                        value={itemForm.image_url}
                        onChange={(e) => setItemForm({
                          ...itemForm,
                          image_url: e.target.value
                        })}
                      />
                    </label>

                    <button
                      className="dashboard-primary form-submit"
                      type="submit"
                      disabled={actionLoading}
                    >
                      {actionLoading ? "Adding item..." : "Publish item"}
                      <ArrowRight size={17} />
                    </button>
                  </form>
                </section>
              )}

              {activeTab === "my-items" && (
                <section className="dashboard-section">
                  <div className="page-intro">
                    <span className="dashboard-eyebrow">YOUR CONTRIBUTIONS</span>
                    <h1>Items you've shared.</h1>
                    <p>Manage the items you have listed for other students.</p>
                  </div>

                  {myItems.length === 0 ? (
                    <EmptyState
                      icon={<Package size={28} />}
                      title="You haven't listed anything yet"
                      message="Share your books, gadgets or study materials with other students."
                      buttonText="Add your first item"
                      onClick={() => navigate("add-item")}
                    />
                  ) : (
                    <div className="item-grid">
                      {myItems.map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          ownItem
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {activeTab === "requests" && (
                <section className="dashboard-section">
                  <div className="page-intro">
                    <span className="dashboard-eyebrow">BORROWING ACTIVITY</span>
                    <h1>Manage your requests.</h1>
                    <p>Review requests from other students and track your own.</p>
                  </div>

                  <div className="request-columns">
                    <div className="request-panel">
                      <div className="request-panel-heading">
                        <h2>Received requests</h2>
                        <span>{requests.received.length}</span>
                      </div>

                      {requests.received.length === 0 ? (
                        <p className="empty-message">You haven't received any requests yet.</p>
                      ) : (
                        requests.received.map((request) => (
                          <div className="request-card" key={request.id}>
                            <div className="request-card-top">
                              <div className="request-item-icon">
                                <BookOpen size={20} />
                              </div>
                              <StatusBadge status={request.status} />
                            </div>

                            <h3>{request.item_title}</h3>
                            <p>Requested by {request.borrower_name}</p>

                            {request.message && (
                              <p className="request-message">{request.message}</p>
                            )}

                            {request.status === "pending" && (
                              <div className="request-actions">
                                <button
                                  className="accept-button"
                                  onClick={() => handleRespond(request.id, "accepted")}
                                >
                                  <Check size={16} /> Accept
                                </button>
                                <button
                                  className="reject-button"
                                  onClick={() => handleRespond(request.id, "rejected")}
                                >
                                  <X size={16} /> Reject
                                </button>
                              </div>
                            )}

                            {request.status === "accepted" && (
                              <button
                                className="return-button"
                                onClick={() => handleReturn(request.id)}
                              >
                                <RotateCcw size={16} /> Confirm item returned
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="request-panel">
                      <div className="request-panel-heading">
                        <h2>Sent requests</h2>
                        <span>{requests.sent.length}</span>
                      </div>

                      {requests.sent.length === 0 ? (
                        <p className="empty-message">You haven't requested any items yet.</p>
                      ) : (
                        requests.sent.map((request) => (
                          <div className="request-card" key={request.id}>
                            <div className="request-card-top">
                              <div className="request-item-icon">
                                <ClipboardList size={20} />
                              </div>
                              <StatusBadge status={request.status} />
                            </div>

                            <h3>{request.item_title}</h3>
                            <p>Owner: {request.owner_name}</p>
                            <p className="request-date">
                              {request.return_date
                                ? `Return date: ${request.return_date}`
                                : "No return date provided"}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>
              )}

              {activeTab === "profile" && (
                <section className="dashboard-section">
                  <div className="page-intro">
                    <span className="dashboard-eyebrow">YOUR ACCOUNT</span>
                    <h1>Your profile.</h1>
                    <p>Your BorrowBuddy account information.</p>
                  </div>

                  <div className="profile-card">
                    <div className="profile-avatar">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <h2>{user.name}</h2>
                    <p>{user.email}</p>
                    <span className="profile-member-tag">
                      <ShieldCheck size={15} /> Campus member
                    </span>

                    <div className="profile-details">
                      <div>
                        <span>Full name</span>
                        <strong>{user.name}</strong>
                      </div>
                      <div>
                        <span>Email address</span>
                        <strong>{user.email}</strong>
                      </div>
                      <div>
                        <span>My listings</span>
                        <strong>{myItems.length}</strong>
                      </div>
                    </div>

                    <button className="profile-logout" onClick={onLogout}>
                      <LogOut size={17} /> Log out
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function ItemCard({ item, user, ownItem = false, onBorrow, onDelete }) {
  const isOwner = ownItem || (user && item.user_id === user.id);

  return (
    <article className="market-item-card">
      <div className="market-item-image">
        {item.image_url ? (
          <img src={item.image_url} alt={item.title} />
        ) : (
          <div className="item-image-placeholder">
            {item.category === "Electronics"
              ? <Laptop size={42} />
              : item.category === "Books"
                ? <BookOpen size={42} />
                : <Package size={42} />}
          </div>
        )}

        <span className="item-category">{item.category}</span>
      </div>

      <div className="market-item-content">
        <div className="item-condition">
          {item.item_condition || "Good condition"}
        </div>

        <h3>{item.title}</h3>

        <p className="item-description">
          {item.description || "No description provided."}
        </p>

        <div className="item-meta">
          <span><UserCircle size={15} /> {item.owner_name || "You"}</span>
          {item.location && (
            <span><MapPin size={15} /> {item.location}</span>
          )}
        </div>

        {isOwner ? (
          <button
            className="item-delete-button"
            onClick={() => onDelete && onDelete(item.id)}
            disabled={!onDelete || item.status !== "available"}
          >
            <Trash2 size={16} />
            {item.status === "available" ? "Delete listing" : "Currently borrowed"}
          </button>
        ) : (
          <button
            className="item-borrow-button"
            onClick={() => onBorrow(item.id)}
          >
            Request to borrow <ArrowRight size={16} />
          </button>
        )}
      </div>
    </article>
  );
}

function EmptyState({ icon, title, message, buttonText, onClick }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
      {buttonText && (
        <button className="dashboard-primary" onClick={onClick}>
          {buttonText} <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const label = status || "unknown";

  return (
    <span className={`status-badge status-${label}`}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

export default App;
