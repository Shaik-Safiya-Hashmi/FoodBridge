
import { useEffect, useMemo, useState } from "react";
import {
  Search, MapPin, CalendarDays, Package, Heart,
  Clock3, CheckCircle2, XCircle, Truck, Utensils,
  Leaf, Sparkles, LogOut, RefreshCw, X, Plus,
  ArrowUpRight, ChevronRight, LoaderCircle, AlertCircle,
  LayoutDashboard, ShoppingBasket, ClipboardList,
  Building2, Save, ClipboardCheck, Bell, BellRing, Check,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/apiClient";
import "./RecipientDashboard.css";

const STATUS_DETAILS = {
  PENDING: {
    label: "Awaiting approval",
    icon: Clock3,
    className: "pending",
  },
  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    className: "approved",
  },
  REJECTED: {
    label: "Not approved",
    icon: XCircle,
    className: "rejected",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: XCircle,
    className: "cancelled",
  },
  PICKED_UP: {
    label: "Picked up",
    icon: Truck,
    className: "approved",
  },
  DELIVERED: {
    label: "Delivered",
    icon: CheckCircle2,
    className: "approved",
  },
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getDaysLeft = (date) => {
  if (!date) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(date);
  expiry.setHours(0, 0, 0, 0);

  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
};

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.notifications)) return data.notifications;
  return [];
};

export default function RecipientDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const organizationId = user?.userId ?? user?.id;

  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [verifications, setVerifications] = useState({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("discover");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedFood, setSelectedFood] = useState(null);
  const [requestedQuantity, setRequestedQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // PICKUP CONFIRMATION
  const [confirmingPickupId, setConfirmingPickupId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationActionId, setNotificationActionId] = useState(null);
  const [markingAllRead, setMarkingAllRead] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [toast, setToast] = useState(null);

  // ORGANIZATION PROFILE
  const [organizationAddress, setOrganizationAddress] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const firstName = user?.name?.split(" ")[0] || "Friend";

  // FETCH VERIFICATION STATUS FOR DELIVERED PICKUPS
  const fetchVerifications = async (pickupList) => {
    const deliveredPickups = pickupList.filter(
      (pickup) => pickup.status === "DELIVERED"
    );

    if (deliveredPickups.length === 0) {
      setVerifications({});
      return;
    }

    const results = await Promise.allSettled(
      deliveredPickups.map((pickup) =>
        api.get(`/api/pickups/${pickup.id}/verification`)
      )
    );

    const verificationMap = {};

    results.forEach((result, index) => {
      const pickupId = deliveredPickups[index].id;

      if (result.status === "fulfilled") {
        verificationMap[pickupId] = result.value.data;
      } else {
        console.error(
          `Verification fetch failed for pickup ${pickupId}:`,
          result.reason
        );
      }
    });

    setVerifications(verificationMap);
  };

  // FETCH DASHBOARD DATA
  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [
        listingsResponse,
        requestsResponse,
        pickupsResponse,
      ] = await Promise.all([
        api.get("/api/listings"),
        api.get("/api/food-requests/my"),
        api.get("/api/pickups/my"),
      ]);

      const listingData = getArray(listingsResponse.data);
      const requestData = getArray(requestsResponse.data);
      const pickupData = getArray(pickupsResponse.data);

      // Keep only pickups belonging to this organization.
      const organizationPickups = pickupData.filter((pickup) => {
        if (
          organizationId == null ||
          pickup.requesterId == null
        ) {
          return true;
        }

        return (
          Number(pickup.requesterId) === Number(organizationId)
        );
      });

      setListings(listingData);
      setRequests(requestData);
      setPickups(organizationPickups);

      await fetchVerifications(organizationPickups);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // NOTIFICATIONS
  const fetchNotifications = async () => {
    setNotificationsLoading(true);
    try {
      const response = await api.get("/api/notifications");
      setNotifications(getArray(response.data));
    } catch (err) {
      console.error("Notification fetch error:", err);
      setToast({ type: "error", message: err.response?.data?.message || "Unable to load notifications." });
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleMarkNotificationRead = async (notification) => {
    if (notification.read === true || notification.isRead === true) return;
    setNotificationActionId(notification.id);
    try {
      await api.patch(`/api/notifications/${notification.id}/read`);
      setNotifications((current) => current.map((item) =>
        item.id === notification.id ? { ...item, read: true, isRead: true, status: "READ" } : item
      ));
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Could not mark notification as read." });
    } finally {
      setNotificationActionId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAllRead(true);
    try {
      await api.patch("/api/notifications/read-all");
      setNotifications((current) => current.map((item) => ({ ...item, read: true, isRead: true, status: "READ" })));
      setToast({ type: "success", message: "All notifications marked as read." });
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Could not mark all notifications as read." });
    } finally {
      setMarkingAllRead(false);
    }
  };

  const unreadCount = notifications.filter((item) => item.read !== true && item.isRead !== true && String(item.status || "").toUpperCase() !== "READ").length;

  const askForConfirmation = (title, message, onConfirm, confirmLabel = "Confirm") => {
    setConfirmDialog({ title, message, onConfirm, confirmLabel });
  };

  // FETCH ORGANIZATION PROFILE
  const fetchOrganizationProfile = async () => {
    if (!organizationId) {
      setProfileError("Organization ID not found. Please log in again.");
      return;
    }

    setProfileLoading(true);
    setProfileError("");

    try {
      const response = await api.get(
        `/api/organizations/${organizationId}`
      );

      setOrganizationAddress(response.data.address || "");
    } catch (err) {
      console.error("Organization profile error:", err);

      setProfileError(
        err.response?.data?.message ||
        "Unable to load organization address."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // SAVE ORGANIZATION ADDRESS
  const handleSaveAddress = async (event) => {
    event.preventDefault();

    if (!organizationId) {
      setProfileError("Organization ID not found. Please log in again.");
      return;
    }

    if (!organizationAddress.trim()) {
      setProfileError("Please enter your complete organization address.");
      return;
    }

    if (organizationAddress.trim().length < 15) {
      setProfileError("Please enter a more complete delivery address.");
      return;
    }

    setSavingAddress(true);
    setProfileError("");
    setProfileSuccess("");

    try {
      await api.put(`/api/organizations/${organizationId}`, {
        address: organizationAddress.trim(),
      });

      setProfileSuccess("Organization address saved successfully!");
    } catch (err) {
      console.error("Address update error:", err);

      setProfileError(
        err.response?.data?.message ||
        "Unable to save address. Please try again."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // RECIPIENT CONFIRMS FOOD RECEIVED
  const handleConfirmReceipt = async (pickupId) => {
    if (!pickupId) return;

    const verification = verifications[pickupId];

    if (verification?.recipientVerified) {
      return;
    }

    askForConfirmation(
      "Confirm food received",
      "Have you received this food donation successfully? Please confirm only if the food has actually reached your organization.",
      () => performConfirmReceipt(pickupId),
      "Yes, confirm receipt"
    );
  };

  const performConfirmReceipt = async (pickupId) => {
    setConfirmingPickupId(pickupId);
    setError("");
    setSuccess("");

    try {
      await api.post(
        `/api/pickups/${pickupId}/verify/recipient`
      );

      setSuccess(
        "Food receipt confirmed successfully! Thank you for completing this delivery."
      );

      // Refresh pickup and verification information.
      await fetchDashboardData(true);

      setActiveTab("confirmations");
    } catch (err) {
      console.error("Recipient confirmation error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to confirm food receipt. Please try again."
      );
    } finally {
      setConfirmingPickupId(null);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchNotifications();
  }, []);

  // Switch to the selected dashboard panel, then smoothly scroll it below the sticky navbar.
  useEffect(() => {
    const sectionIds = {
      discover: "recipient-discover-section",
      requests: "recipient-requests-section",
      confirmations: "recipient-confirmations-section",
      profile: "recipient-profile-section",
    };
    const timer = window.setTimeout(() => {
      document.getElementById(sectionIds[activeTab])?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (success) setToast({ type: "success", message: success });
  }, [success]);

  useEffect(() => {
    if (error) setToast({ type: "error", message: error });
  }, [error]);

  useEffect(() => {
    if (profileSuccess) setToast({ type: "success", message: profileSuccess });
  }, [profileSuccess]);

  useEffect(() => {
    if (profileError) setToast({ type: "error", message: profileError });
  }, [profileError]);

  useEffect(() => {
    if (organizationId) {
      fetchOrganizationProfile();
    }
  }, [organizationId]);

  // AVAILABLE FOOD
  const availableListings = useMemo(() => {
    return listings.filter((item) => item.status === "AVAILABLE");
  }, [listings]);

  // SEARCH AND FILTER
  const filteredListings = useMemo(() => {
    return availableListings.filter((item) => {
      const matchesSearch =
        item.foodName?.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.pickupAddress?.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "ALL" ||
        item.quantityUnit?.toLowerCase() === activeFilter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [availableListings, search, activeFilter]);

  // PICKUP CONFIRMATION DATA
  const deliveredPickups = useMemo(() => {
    return pickups.filter(
      (pickup) => pickup.status === "DELIVERED"
    );
  }, [pickups]);

  const awaitingConfirmation = useMemo(() => {
    return deliveredPickups.filter(
      (pickup) => !verifications[pickup.id]?.recipientVerified
    );
  }, [deliveredPickups, verifications]);

  const fullyVerifiedPickups = useMemo(() => {
    return deliveredPickups.filter(
      (pickup) => verifications[pickup.id]?.fullyVerified
    );
  }, [deliveredPickups, verifications]);

  // DASHBOARD STATISTICS
  const stats = useMemo(() => ({
    available: availableListings.length,
    totalRequests: requests.length,
    pending: requests.filter((r) => r.status === "PENDING").length,
    approved: requests.filter((r) => r.status === "APPROVED").length,
    delivered: deliveredPickups.length,
    awaitingConfirmation: awaitingConfirmation.length,
  }), [
    availableListings,
    requests,
    deliveredPickups,
    awaitingConfirmation,
  ]);

  // FOOD REQUEST
  const handleRequest = async (event) => {
    event.preventDefault();

    if (!selectedFood) return;

    if (
      !Number.isInteger(Number(requestedQuantity)) ||
      Number(requestedQuantity) < 1 ||
      Number(requestedQuantity) > Number(selectedFood.quantity)
    ) {
      setFormError("Please enter a valid quantity.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      await api.post("/api/food-requests", {
        donationId: selectedFood.id,
        requestedQuantity: Number(requestedQuantity),
        message: message.trim(),
      });

      setSelectedFood(null);
      setRequestedQuantity(1);
      setMessage("");
      setSuccess("Your food request has been submitted successfully!");
      setActiveTab("requests");

      await fetchDashboardData(true);
    } catch (err) {
      console.error("Food request error:", err);

      setFormError(
        err.response?.data?.message ||
        "Unable to submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    askForConfirmation(
      "Log out of FoodBridge?",
      "Are you sure you want to log out of your organization account?",
      () => {
        logout();
        navigate("/login");
      },
      "Yes, log out"
    );
  };

  const openRequestModal = (food) => {
    setSelectedFood(food);
    setRequestedQuantity(1);
    setMessage(
      `We need ${food.quantityUnit} of ${food.foodName} for people in need.`
    );
    setFormError("");
  };

  const renderStatus = (status) => {
    const details = STATUS_DETAILS[status] || {
      label: status || "Unknown",
      icon: Clock3,
      className: "pending",
    };

    const StatusIcon = details.icon;

    return (
      <span className={`recipient-status ${details.className}`}>
        <StatusIcon size={13} />
        {details.label}
      </span>
    );
  };

  return (
    <div className="recipient-dashboard">

      {/* NAVBAR */}
      <header className="recipient-topbar">
        <div className="recipient-brand">
          <div className="recipient-brand-icon">
            <Heart size={21} fill="currentColor" />
          </div>

          <div>
            <h2>FoodBridge</h2>
            <span>GOOD FOOD. BETTER TOMORROWS.</span>
          </div>
        </div>

        <nav className="recipient-nav">
          <button
            className={activeTab === "discover" ? "active" : ""}
            onClick={() => setActiveTab("discover")}
          >
            <ShoppingBasket size={17} />
            Discover Food
          </button>

          <button
            className={activeTab === "requests" ? "active" : ""}
            onClick={() => setActiveTab("requests")}
          >
            <ClipboardList size={17} />
            My Requests

            {stats.pending > 0 && (
              <span className="recipient-nav-count">
                {stats.pending}
              </span>
            )}
          </button>

          <button
            className={activeTab === "confirmations" ? "active" : ""}
            onClick={() => setActiveTab("confirmations")}
          >
            <ClipboardCheck size={17} />
            Confirmations

            {stats.awaitingConfirmation > 0 && (
              <span className="recipient-nav-count">
                {stats.awaitingConfirmation}
              </span>
            )}
          </button>

          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => {
              setActiveTab("profile");
              setProfileSuccess("");
              setProfileError("");
            }}
          >
            <Building2 size={17} />
            Organization Profile
          </button>
        </nav>

        <div className="recipient-notification-wrap">
          <button
            type="button"
            className={`recipient-notification-button ${notificationsOpen ? "open" : ""}`}
            onClick={() => {
              const next = !notificationsOpen;
              setNotificationsOpen(next);
              if (next) fetchNotifications();
            }}
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={notificationsOpen}
          >
            {unreadCount > 0 ? <BellRing size={19} /> : <Bell size={19} />}
            {unreadCount > 0 && <span className="recipient-notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </button>

          {notificationsOpen && (
            <div className="recipient-notification-panel">
              <div className="recipient-notification-header">
                <div><strong>Notifications</strong><span>{unreadCount} unread</span></div>
                <button type="button" onClick={fetchNotifications} aria-label="Refresh notifications"><RefreshCw size={15} /></button>
              </div>
              {unreadCount > 0 && (
                <button type="button" className="recipient-mark-all" onClick={handleMarkAllRead} disabled={markingAllRead}>
                  <Check size={14} /> {markingAllRead ? "Updating..." : "Mark all as read"}
                </button>
              )}
              <div className="recipient-notification-list">
                {notificationsLoading ? (
                  <div className="recipient-notification-empty"><LoaderCircle size={20} className="recipient-spinning" /> Loading notifications...</div>
                ) : notifications.length === 0 ? (
                  <div className="recipient-notification-empty"><Bell size={22} /><span>You're all caught up. No notifications yet.</span></div>
                ) : notifications.map((item) => {
                  const isRead = item.read === true || item.isRead === true || String(item.status || "").toUpperCase() === "READ";
                  return (
                    <button type="button" key={item.id} className={`recipient-notification-item ${isRead ? "read" : "unread"}`} onClick={() => handleMarkNotificationRead(item)} disabled={notificationActionId === item.id}>
                      <span className="recipient-notification-dot" />
                      <span className="recipient-notification-copy">
                        <strong>{item.title || item.subject || item.type || "FoodBridge update"}</strong>
                        <span>{item.message || item.description || item.content || "You have a new update."}</span>
                        {item.createdAt && <small>{formatDateTime(item.createdAt)}</small>}
                      </span>
                      {!isRead && <small className="recipient-unread-label">NEW</small>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="recipient-user-actions">
          <div className="recipient-user-avatar">
            {firstName.charAt(0).toUpperCase()}
          </div>

          <span className="recipient-user-name">
            {firstName}
          </span>

          <button
            className="recipient-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="recipient-content">

        {/* HERO */}
        <section className="recipient-hero">
          <div className="recipient-hero-copy">
            <span className="recipient-eyebrow">
              <Sparkles size={15} />
              THE FOOD DISCOVERY HUB
            </span>

            <h1>
              A little help.
              <br />
              <em>A lot of hope.</em>
            </h1>

            <p>
              Welcome back, {firstName}! Discover fresh surplus food
              and bring more nourishing meals to your community.
            </p>

            <button
              className="recipient-hero-cta"
              onClick={() => setActiveTab("discover")}
            >
              <Search size={18} />
              Discover available food
              <ArrowUpRight size={18} />
            </button>
            <br />
          </div>

          <div className="recipient-hero-art" aria-hidden="true">
            <div className="recipient-art-circle circle-one" />
            <div className="recipient-art-circle circle-two" />
            <span className="recipient-art-plate">🍛</span>
            <span className="recipient-art-leaf">🌿</span>
            <span className="recipient-art-sparkle">✦</span>
          </div>

          <div className="recipient-hero-note">
            <Leaf size={15} />
            Together, we turn surplus into sustenance.
          </div>
        </section>

        {/* STATISTICS */}
        <section className="recipient-stats">
          <div className="recipient-stat-intro">
            <span>YOUR IMPACT</span>
            <h2>Every request matters.</h2>
            <p>Your food journey, all in one place.</p>
          </div>

          <div className="recipient-stat-card">
            <div className="recipient-stat-icon green">
              <Utensils size={21} />
            </div>
            <span>Available donations</span>
            <strong>{stats.available}</strong>
            <small>Ready to discover</small>
          </div>

          <div className="recipient-stat-card">
            <div className="recipient-stat-icon orange">
              <Package size={21} />
            </div>
            <span>Total requests</span>
            <strong>{stats.totalRequests}</strong>
            <small>Your food requests</small>
          </div>

          <div className="recipient-stat-card">
            <div className="recipient-stat-icon yellow">
              <Clock3 size={21} />
            </div>
            <span>Awaiting approval</span>
            <strong>{stats.pending}</strong>
            <small>Pending requests</small>
          </div>

          <div className="recipient-stat-card">
            <div className="recipient-stat-icon blue">
              <CheckCircle2 size={21} />
            </div>
            <span>Approved requests</span>
            <strong>{stats.approved}</strong>
            <small>Ready for next steps</small>
          </div>
        </section>

        {/* DISCOVER FOOD */}
        {activeTab === "discover" ? (
          <section id="recipient-discover-section" className="recipient-discover-section">
            <div className="recipient-section-heading">
              <div>
                <span className="recipient-section-eyebrow">
                  <Leaf size={14} />
                  GOOD FOOD, WAITING FOR YOU
                </span>
                <h2>Discover food</h2>
                <p>
                  Find fresh donations shared by generous donors.
                </p>
              </div>

              <button
                className="recipient-refresh"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "recipient-spinning" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="recipient-search-row">
              <div className="recipient-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search rice, idli, pasta, location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button onClick={() => setSearch("")}>
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="recipient-filters">
                {["ALL", "KG", "MEALS", "PIECES"].map((filter) => (
                  <button
                    key={filter}
                    className={activeFilter === filter ? "active" : ""}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter === "ALL" ? "All food" : filter}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="recipient-loading">
                <LoaderCircle
                  size={32}
                  className="recipient-spinning"
                />
                <p>Discovering available food...</p>
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="recipient-empty">
                <div className="recipient-empty-icon">
                  <ShoppingBasket size={34} />
                </div>

                <h3>No food found</h3>

                <p>
                  {search
                    ? "Try another search term."
                    : "There are no available donations matching this filter right now."}
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("ALL");
                  }}
                >
                  View all donations
                </button>
              </div>
            ) : (
              <div className="recipient-food-grid">
                {filteredListings.map((food) => {
                  const daysLeft = getDaysLeft(food.expiryDate);

                  return (
                    <article
                      className="recipient-food-card"
                      key={food.id}
                    >
                      <div className="recipient-food-visual">
                        <span className="recipient-food-emoji">
                          {food.foodName?.toLowerCase().includes("rice")
                            ? "🍚"
                            : food.foodName?.toLowerCase().includes("idli")
                              ? "🥘"
                              : food.foodName?.toLowerCase().includes("pasta")
                                ? "🍝"
                                : "🍱"}
                        </span>

                        <span className="recipient-available-badge">
                          <span />
                          Available
                        </span>

                        <span className="recipient-expiry-badge">
                          {daysLeft === null
                            ? "Expiry unknown"
                            : daysLeft < 0
                              ? "Expired"
                              : daysLeft === 0
                                ? "Expires today"
                                : `${daysLeft} days left`}
                        </span>
                      </div>

                      <div className="recipient-food-details">
                        <div className="recipient-food-title-row">
                          <h3>{food.foodName}</h3>
                          <span className="recipient-food-id">
                            #{food.id}
                          </span>
                        </div>

                        <p className="recipient-food-description">
                          {food.description ||
                            "Freshly shared food donation"}
                        </p>

                        <div className="recipient-food-quantity">
                          <Package size={16} />
                          <strong>{food.quantity}</strong>
                          <span>{food.quantityUnit}</span>
                        </div>

                        <div className="recipient-food-meta">
                          <div>
                            <MapPin size={15} />
                            <span>
                              {food.pickupAddress ||
                                "Location unavailable"}
                            </span>
                          </div>

                          <div>
                            <CalendarDays size={15} />
                            <span>
                              Expires {formatDate(food.expiryDate)}
                            </span>
                          </div>
                        </div>

                        <div className="recipient-donor">
                          <div className="recipient-donor-avatar">
                            {(food.donor?.name || "D")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <small>DONATED BY</small>
                            <strong>
                              {food.donor?.name || "Food donor"}
                            </strong>
                          </div>
                        </div>

                        <button
                          className="recipient-request-button"
                          disabled={daysLeft !== null && daysLeft < 0}
                          onClick={() => openRequestModal(food)}
                        >
                          Request this food
                          <ArrowUpRight size={17} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

        ) : activeTab === "requests" ? (

          /* MY REQUESTS */
          <section id="recipient-requests-section" className="recipient-requests-section">
            <div className="recipient-section-heading">
              <div>
                <span className="recipient-section-eyebrow">
                  <ClipboardList size={14} />
                  YOUR FOOD JOURNEY
                </span>

                <h2>My requests</h2>
                <p>
                  Keep track of the food you've requested.
                </p>
              </div>

              <button
                className="recipient-refresh"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "recipient-spinning" : ""}
                />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="recipient-loading">
                <LoaderCircle
                  size={32}
                  className="recipient-spinning"
                />
                <p>Loading your requests...</p>
              </div>
            ) : requests.length === 0 ? (
              <div className="recipient-empty">
                <div className="recipient-empty-icon">
                  <ClipboardList size={34} />
                </div>

                <h3>Your journey starts here</h3>
                <p>You haven't requested any food yet.</p>

                <button onClick={() => setActiveTab("discover")}>
                  Explore available food
                </button>
              </div>
            ) : (
              <div className="recipient-request-list">
                {requests.map((request) => (
                  <article
                    className="recipient-request-card"
                    key={request.id}
                  >
                    <div className="recipient-request-food-icon">
                      <Utensils size={24} />
                    </div>

                    <div className="recipient-request-info">
                      <span>REQUEST #{request.id}</span>
                      <h3>{request.foodName}</h3>
                      <p>{request.message}</p>

                      <div className="recipient-request-meta">
                        <span>
                          <Package size={14} />
                          {request.requestedQuantity} requested
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          {formatDate(request.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="recipient-request-status">
                      {renderStatus(request.status)}
                      <small>
                        Donation #{request.donationId}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

        ) : activeTab === "confirmations" ? (

          /* PICKUP CONFIRMATIONS */
          <section id="recipient-confirmations-section" className="recipient-confirmations-section">
            <div className="recipient-section-heading">
              <div>
                <span className="recipient-section-eyebrow">
                  <ClipboardCheck size={14} />
                  COMPLETE YOUR FOOD JOURNEY
                </span>

                <h2>Pickup confirmations</h2>

                <p>
                  Confirm the food donations your organization has received.
                </p>
              </div>

              <button
                className="recipient-refresh"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "recipient-spinning" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="recipient-confirmation-summary">
              <div>
                <span>Delivered pickups</span>
                <strong>{deliveredPickups.length}</strong>
              </div>

              <div>
                <span>Awaiting your confirmation</span>
                <strong>{awaitingConfirmation.length}</strong>
              </div>

              <div>
                <span>Fully verified</span>
                <strong>{fullyVerifiedPickups.length}</strong>
              </div>
            </div>

            {loading ? (
              <div className="recipient-loading">
                <LoaderCircle
                  size={32}
                  className="recipient-spinning"
                />
                <p>Loading delivered pickups...</p>
              </div>
            ) : deliveredPickups.length === 0 ? (
              <div className="recipient-empty">
                <div className="recipient-empty-icon">
                  <ClipboardCheck size={34} />
                </div>

                <h3>No delivered pickups yet</h3>

                <p>
                  Once a volunteer delivers your requested food,
                  it will appear here for confirmation.
                </p>

                <button onClick={() => setActiveTab("requests")}>
                  View my requests
                </button>
              </div>
            ) : (
              <div className="recipient-confirmation-list">
                {deliveredPickups.map((pickup) => {
                  const verification = verifications[pickup.id];
                  const recipientVerified =
                    verification?.recipientVerified === true;
                  const donorVerified =
                    verification?.donorVerified === true;
                  const fullyVerified =
                    verification?.fullyVerified === true;

                  return (
                    <article
                      className="recipient-confirmation-card"
                      key={pickup.id}
                    >
                      <div className="recipient-confirmation-card-top">
                        <div className="recipient-request-food-icon">
                          <Utensils size={24} />
                        </div>

                        <div className="recipient-confirmation-food">
                          <span>PICKUP #{pickup.id}</span>
                          <h3>{pickup.foodName}</h3>
                          <p>
                            {pickup.quantity} {pickup.quantityUnit}
                          </p>
                        </div>

                        <div className="recipient-confirmation-delivered">
                          <CheckCircle2 size={15} />
                          Delivered
                        </div>
                      </div>

                      <div className="recipient-confirmation-details">
                        <div>
                          <MapPin size={15} />
                          <span>
                            <small>DELIVERY LOCATION</small>
                            {pickup.dropOffAddress || "Address unavailable"}
                          </span>
                        </div>

                        <div>
                          <Building2 size={15} />
                          <span>
                            <small>DONOR</small>
                            {pickup.donorName || "Donor"}
                          </span>
                        </div>

                        <div>
                          <Truck size={15} />
                          <span>
                            <small>VOLUNTEER</small>
                            {pickup.volunteerName || "Volunteer"}
                          </span>
                        </div>

                        <div>
                          <CalendarDays size={15} />
                          <span>
                            <small>DELIVERED ON</small>
                            {formatDateTime(pickup.deliveredAt)}
                          </span>
                        </div>
                      </div>

                      <div className="recipient-verification-status">
                        <div className={donorVerified ? "verified" : "waiting"}>
                          <CheckCircle2 size={16} />
                          <span>
                            Donor: {donorVerified ? "Confirmed" : "Waiting"}
                          </span>
                        </div>

                        <div className={recipientVerified ? "verified" : "waiting"}>
                          <CheckCircle2 size={16} />
                          <span>
                            Your organization: {recipientVerified ? "Confirmed" : "Waiting"}
                          </span>
                        </div>
                      </div>

                      {verification ? (
                        fullyVerified ? (
                          <div className="recipient-fully-verified">
                            <CheckCircle2 size={18} />
                            <div>
                              <strong>Delivery fully verified!</strong>
                              <span>
                                Both donor and recipient have confirmed this delivery.
                              </span>
                            </div>
                          </div>
                        ) : recipientVerified ? (
                          <div className="recipient-already-confirmed">
                            <CheckCircle2 size={18} />
                            <span>
                              You have confirmed receipt. Waiting for donor confirmation.
                            </span>
                          </div>
                        ) : (
                          <button
                            className="recipient-confirm-button"
                            onClick={() => handleConfirmReceipt(pickup.id)}
                            disabled={confirmingPickupId === pickup.id}
                          >
                            {confirmingPickupId === pickup.id ? (
                              <>
                                <LoaderCircle
                                  size={17}
                                  className="recipient-spinning"
                                />
                                Confirming...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={17} />
                                Confirm Food Received
                                <ArrowUpRight size={17} />
                              </>
                            )}
                          </button>
                        )
                      ) : (
                        <div className="recipient-verification-loading">
                          <LoaderCircle
                            size={17}
                            className="recipient-spinning"
                          />
                          Loading confirmation status...
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

        ) : (

          /* ORGANIZATION PROFILE */
          <section id="recipient-profile-section" className="recipient-profile-section">
            <div className="recipient-section-heading">
              <div>
                <span className="recipient-section-eyebrow">
                  <Building2 size={14} />
                  ORGANIZATION DETAILS
                </span>

                <h2>Delivery address</h2>

                <p>
                  Help volunteers find your organization and deliver
                  food to the correct location.
                </p>
              </div>
            </div>

            <div className="recipient-profile-card">
              <div className="recipient-profile-icon">
                <MapPin size={25} />
              </div>

              <h3>Your organization's full address</h3>

              <p className="recipient-profile-description">
                Enter your complete delivery location. Include your
                building number, street, area, city, state, PIN code
                and a nearby landmark.
              </p>

              {profileLoading ? (
                <div className="recipient-loading">
                  <LoaderCircle
                    size={28}
                    className="recipient-spinning"
                  />
                  <p>Loading organization details...</p>
                </div>
              ) : (
                <form onSubmit={handleSaveAddress}>
                  <label htmlFor="organization-address">
                    Complete delivery address *
                  </label>

                  <textarea
                    id="organization-address"
                    rows={6}
                    value={organizationAddress}
                    onChange={(e) =>
                      setOrganizationAddress(e.target.value)
                    }
                    placeholder={`Example:
Door No. 12-4-56, ABC Building
MG Road, Near City Hospital
Benz Circle, Vijayawada
Andhra Pradesh - 520010
Landmark: Opposite City Park`}
                    required
                  />

                  <small className="recipient-address-hint">
                    Please provide enough details for a volunteer
                    to locate your organization without difficulty.
                  </small>

                  <button
                    type="submit"
                    className="recipient-save-address"
                    disabled={savingAddress}
                  >
                    {savingAddress ? (
                      <>
                        <LoaderCircle
                          size={17}
                          className="recipient-spinning"
                        />
                        Saving address...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Save delivery address
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="recipient-footer">
          <span>
            <Heart size={14} fill="currentColor" />
            FoodBridge — Nourishing communities, one meal at a time.
          </span>

          <span>MADE WITH PURPOSE 🌱</span>
        </footer>
      </main>

      {/* FOOD REQUEST MODAL */}
      {selectedFood && (
        <div
          className="recipient-modal-backdrop"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !submitting
            ) {
              setSelectedFood(null);
            }
          }}
        >
          <div className="recipient-request-modal">
            <div className="recipient-modal-heading">
              <div>
                <span>FOOD REQUEST</span>
                <h2>Let's make it happen.</h2>
                <p>
                  Tell the donor what your organization needs.
                </p>
              </div>

              <button
                onClick={() => setSelectedFood(null)}
                disabled={submitting}
              >
                <X size={20} />
              </button>
            </div>

            <div className="recipient-selected-food">
              <div className="recipient-selected-food-icon">
                <Utensils size={24} />
              </div>

              <div>
                <strong>{selectedFood.foodName}</strong>
                <span>
                  {selectedFood.quantity} {selectedFood.quantityUnit} available
                </span>
              </div>
            </div>

            <form onSubmit={handleRequest}>
              <label htmlFor="request-quantity">
                Quantity needed
              </label>

              <div className="recipient-quantity-input">
                <input
                  id="request-quantity"
                  type="number"
                  min="1"
                  max={selectedFood.quantity}
                  value={requestedQuantity}
                  onChange={(e) =>
                    setRequestedQuantity(e.target.value)
                  }
                  required
                />

                <span>{selectedFood.quantityUnit}</span>
              </div>

              <label htmlFor="request-message">
                Message to donor
              </label>

              <textarea
                id="request-message"
                rows="4"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell the donor why your organization needs this food..."
                required
              />

              {formError && (
                <div className="recipient-form-error">
                  <AlertCircle size={15} />
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="recipient-submit-request"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="recipient-spinning"
                    />
                    Submitting request...
                  </>
                ) : (
                  <>
                    <Heart size={17} />
                    Submit food request
                    <ArrowUpRight size={17} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* GLOBAL TOAST NOTIFICATIONS */}
      {toast && (
        <div className={`recipient-toast ${toast.type}`} role="status">
          {toast.type === "success" ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss message"><X size={16} /></button>
        </div>
      )}

      {/* CUSTOM CONFIRMATION DIALOG */}
      {confirmDialog && (
        <div className="recipient-confirm-dialog-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setConfirmDialog(null);
        }}>
          <div className="recipient-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="recipient-confirm-title">
            <div className="recipient-confirm-dialog-icon"><AlertCircle size={24} /></div>
            <h2 id="recipient-confirm-title">{confirmDialog.title}</h2>
            <p>{confirmDialog.message}</p>
            <div className="recipient-confirm-dialog-actions">
              <button type="button" className="recipient-dialog-cancel" onClick={() => setConfirmDialog(null)}>Cancel</button>
              <button type="button" className="recipient-dialog-confirm" onClick={() => {
                const action = confirmDialog.onConfirm;
                setConfirmDialog(null);
                action?.();
              }}>{confirmDialog.confirmLabel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
