import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import {
  Bike, Package, MapPin, Clock3, CheckCircle2, RefreshCw,
  ArrowRight, Truck, Heart, Utensils, CalendarDays,
  AlertCircle, LoaderCircle, Search, Sparkles, Bell,
  BellRing, Wifi, WifiOff, Upload, Image, ShieldCheck,
  X, Check, Navigation, Building2, LogOut, Award, Download, FileBadge,
} from "lucide-react";
import api from "../../services/apiClient";
import "./VolunteerDashboard.css";

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.notifications)) return data.notifications;
  if (Array.isArray(data?.certificates)) return data.certificates;
  return [];
};

const getObject = (data) => {
  if (data?.data && !Array.isArray(data.data)) return data.data;
  return data || {};
};

const formatDate = (date) => {
  if (!date) return "Not scheduled";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getStatusLabel = (status) => {
  const labels = {
    SCHEDULED: "Scheduled",
    ASSIGNED: "Assigned",
    PICKED_UP: "Picked Up",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };
  return labels[status] || status || "Unknown";
};

const getPickupId = (pickup) => pickup.id ?? pickup.pickupId;

const getPickupAddress = (pickup) =>
  pickup.pickupAddress ||
  pickup.donorAddress ||
  pickup.collectionAddress ||
  pickup.pickupLocation ||
  "Pickup address unavailable";

const getDropAddress = (pickup) =>
  pickup.dropOffAddress ||
  pickup.dropoffAddress ||
  pickup.deliveryAddress ||
  pickup.recipientAddress ||
  pickup.organizationAddress ||
  pickup.requesterAddress ||
  "Drop-off address unavailable";

const getVolunteerAvailability = (profile) =>
  profile.availability ||
  profile.volunteerAvailability ||
  profile.availabilityStatus ||
  "OFFLINE";

function VolunteerDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleVolunteerLogout = () => {
    logout();
    navigate("/login");
  };
  const [availablePickups, setAvailablePickups] = useState([]);
  const [myPickups, setMyPickups] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(true);
  const [certificateGenerating, setCertificateGenerating] = useState(false);
  const [certificateDownloadId, setCertificateDownloadId] = useState(null);

  const [activeTab, setActiveTab] = useState("available");
  const [searchTerm, setSearchTerm] = useState("");

  const [availability, setAvailability] = useState("OFFLINE");
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [proofFiles, setProofFiles] = useState({});
  const [proofLoading, setProofLoading] = useState(null);

  const [verification, setVerification] = useState({});
  const [verificationLoading, setVerificationLoading] = useState(null);

  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(null);

  const loadPickups = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    else setRefreshing(true);

    setError("");

    try {
      const [availableResponse, myResponse] = await Promise.all([
        api.get("/api/pickups/available"),
        api.get("/api/pickups/my"),
      ]);

      setAvailablePickups(getArray(availableResponse.data));
      setMyPickups(getArray(myResponse.data));
    } catch (err) {
      console.error("Failed to load pickups:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load pickup details. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadCertificates = async () => {
    setCertificatesLoading(true);
    try {
      const response = await api.get("/api/volunteers/certificates");
      setCertificates(getArray(response.data));
    } catch (err) {
      console.error("Could not load volunteer certificates:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your certificates. Please try again."
      );
    } finally {
      setCertificatesLoading(false);
    }
  };

  const generateMilestoneCertificates = async () => {
    setCertificateGenerating(true);
    setError("");
    setSuccess("");
    try {
      const response = await api.post(
        "/api/volunteers/certificates/generate-milestones"
      );
      const message = response.data?.message ||
        "Eligible milestone certificates have been generated.";
      setSuccess(message);
      await loadCertificates();
    } catch (err) {
      console.error("Could not generate milestone certificates:", err);
      setError(
        err.response?.data?.message ||
        "Could not generate milestone certificates. Please try again."
      );
    } finally {
      setCertificateGenerating(false);
    }
  };

  const downloadCertificate = async (certificate) => {
    const certificateId = certificate.id ?? certificate.certificateId;
    if (certificateId == null) {
      setError("This certificate does not have a valid certificate ID.");
      return;
    }

    setCertificateDownloadId(certificateId);
    setError("");
    try {
      const response = await api.get(
        `/api/volunteers/certificates/${certificateId}/download`,
        { responseType: "blob" }
      );

      const blob = response.data instanceof Blob
        ? response.data
        : new Blob([response.data], { type: "application/pdf" });
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const certificateNumber = certificate.certificateNumber ||
        certificate.certificateNo || `FoodBridge-Certificate-${certificateId}`;
      const safeName = String(certificateNumber).replace(/[^a-z0-9-_]/gi, "_");

      link.href = objectUrl;
      link.download = `${safeName}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error("Certificate download failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not download this certificate. Please try again."
      );
    } finally {
      setCertificateDownloadId(null);
    }
  };

  const loadNotifications = async () => {
    try {
      const response = await api.get("/api/notifications");
      setNotifications(getArray(response.data));
    } catch (err) {
      console.error("Could not load notifications:", err);
    }
  };

  const loadVolunteerProfile = async () => {
    try {
      const response = await api.get("/api/auth/profile");
      const profile = getObject(response.data);

      setAvailability(getVolunteerAvailability(profile));
    } catch (err) {
      console.error("Could not load volunteer profile:", err);
    }
  };

  const refreshDashboard = async () => {
    await Promise.all([
      loadPickups(false),
      loadNotifications(),
      loadVolunteerProfile(),
      loadCertificates(),
    ]);
  };

  useEffect(() => {
    loadPickups();
    loadNotifications();
    loadVolunteerProfile();
    loadCertificates();
  }, []);

  const completedCount = myPickups.filter(
    (pickup) => pickup.status === "DELIVERED"
  ).length;

  const activeCount = myPickups.filter(
    (pickup) =>
      ["ASSIGNED", "SCHEDULED", "PICKED_UP"].includes(pickup.status)
  ).length;

  const unreadCount = notifications.filter(
    (notification) =>
      !notification.read &&
      !notification.isRead &&
      notification.status !== "READ"
  ).length;

  const filteredAvailable = useMemo(() => {
    const keyword = searchTerm.toLowerCase().trim();

    return availablePickups.filter((pickup) => {
      const searchableText = [
        pickup.foodName,
        pickup.donorName,
        pickup.requesterName,
        getPickupAddress(pickup),
        getDropAddress(pickup),
      ].filter(Boolean).join(" ").toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [availablePickups, searchTerm]);

  const filteredMyPickups = useMemo(() => {
    const keyword = searchTerm.toLowerCase().trim();

    return myPickups.filter((pickup) => {
      const searchableText = [
        pickup.foodName,
        pickup.donorName,
        pickup.requesterName,
        getPickupAddress(pickup),
        getDropAddress(pickup),
        pickup.status,
      ].filter(Boolean).join(" ").toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [myPickups, searchTerm]);

  const changeAvailability = async () => {
    const nextAvailability =
      availability === "AVAILABLE" ? "OFFLINE" : "AVAILABLE";

    setAvailabilityLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.patch("/api/volunteers/availability", {
        availability: nextAvailability,
      });

      setAvailability(nextAvailability);
      setSuccess(
        nextAvailability === "AVAILABLE"
          ? "You are now available for deliveries!"
          : "You are now offline."
      );
    } catch (err) {
      console.error("Availability update failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not update your availability."
      );
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const assignPickup = async (pickupId) => {
    setActionId(pickupId);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/api/pickups/${pickupId}/assign`);

      setSuccess("Pickup accepted successfully!");
      await loadPickups(false);
      setActiveTab("my");
    } catch (err) {
      console.error("Pickup assignment failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not accept this pickup. Please try again."
      );
    } finally {
      setActionId(null);
    }
  };

  const updatePickupStatus = async (pickupId, status) => {
    setActionId(pickupId);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/api/pickups/${pickupId}/status`, { status });

      setSuccess(
        status === "PICKED_UP"
          ? "Pickup marked as collected!"
          : "Delivery marked as completed!"
      );

      await loadPickups(false);
    } catch (err) {
      console.error("Status update failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not update pickup status. Please try again."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleProofSelection = (pickupId, file) => {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Proof image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setProofFiles((previous) => ({
      ...previous,
      [pickupId]: file,
    }));
  };

  const uploadProof = async (pickupId) => {
    const file = proofFiles[pickupId];

    if (!file) {
      setError("Please select a proof image first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setProofLoading(pickupId);
    setError("");
    setSuccess("");

    try {
      await api.post(
        `/api/pickups/${pickupId}/proof`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("Delivery proof uploaded successfully!");

      setProofFiles((previous) => {
        const updated = { ...previous };
        delete updated[pickupId];
        return updated;
      });

      await loadPickups(false);
    } catch (err) {
      console.error("Proof upload failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not upload proof. Please try again."
      );
    } finally {
      setProofLoading(null);
    }
  };

  const loadVerification = async (pickupId) => {
    setVerificationLoading(pickupId);
    setError("");

    try {
      const response = await api.get(
        `/api/pickups/${pickupId}/verification`
      );

      setVerification((previous) => ({
        ...previous,
        [pickupId]: getObject(response.data),
      }));
    } catch (err) {
      console.error("Verification check failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not load delivery verification."
      );
    } finally {
      setVerificationLoading(null);
    }
  };

  const markNotificationRead = async (notificationId) => {
    setNotificationLoading(notificationId);

    try {
      await api.patch(
        `/api/notifications/${notificationId}/read`
      );

      await loadNotifications();
    } catch (err) {
      console.error("Notification update failed:", err);
      setError(
        err.response?.data?.message ||
        "Could not mark notification as read."
      );
    } finally {
      setNotificationLoading(null);
    }
  };

  const markAllNotificationsRead = async () => {
    setNotificationLoading("all");

    try {
      await api.patch("/api/notifications/read-all");
      await loadNotifications();
    } catch (err) {
      console.error("Could not mark notifications read:", err);
      setError("Could not mark all notifications as read.");
    } finally {
      setNotificationLoading(null);
    }
  };

  const currentPickups =
    activeTab === "available"
      ? filteredAvailable
      : filteredMyPickups;

  const isNotificationRead = (notification) =>
    notification.read ||
    notification.isRead ||
    notification.status === "READ";

  const isConfirmed = (value) =>
    value === true ||
    value === "CONFIRMED" ||
    value === "VERIFIED";

  return (
    <div className="volunteer-dashboard">
      <div className="volunteer-container">
        {/* VOLUNTEER NAVBAR */}
        <nav className="volunteer-navbar">
          <div className="volunteer-nav-brand">
            <div className="volunteer-nav-logo">
              <Bike size={23} />
            </div>
            <div>
              <h2>FoodBridge</h2>
              <span>VOLUNTEER COMMUNITY</span>
            </div>
          </div>

          <div className="volunteer-nav-links">
            <button
              className="nav-active"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Dashboard
            </button>

            <button
              onClick={() => {
                setActiveTab("available");
                document.querySelector(".volunteer-workspace")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Available Pickups
            </button>

            <button
              onClick={() => {
                setActiveTab("my");
                document.querySelector(".volunteer-workspace")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              My Deliveries
            </button>

            <button
              onClick={() => document.getElementById("volunteer-certificates")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              My Certificates
            </button>
          </div>

          <div className="volunteer-nav-right">
            <div className={`volunteer-nav-status ${availability === "AVAILABLE" ? "online" : ""
              }`}>
              <span />
              {availability === "AVAILABLE" ? "Online" : "Offline"}
            </div>

            <button
              className="volunteer-nav-logout"
              onClick={handleVolunteerLogout}
              title="Logout"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        {/* HERO */}
        <section className="volunteer-hero">
          <div className="volunteer-hero-content">
            <div className="volunteer-eyebrow">
              <Heart size={15} fill="currentColor" />
              FOODBRIDGE COMMUNITY
            </div>

            <h1>
              Every delivery
              <br />
              <span>makes a difference.</span>
            </h1>

            <p>
              Be the connection between a generous donor and someone
              who needs a meal. Your journey starts here.
            </p>

            <button
              className="volunteer-hero-button"
              onClick={() => {
                setActiveTab("available");
                document.querySelector(".volunteer-workspace")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Explore pickups <ArrowRight size={17} />
            </button>
          </div>

          <div className="volunteer-hero-art">
            <div className="volunteer-art-circle">
              <Bike size={100} strokeWidth={1.3} />
            </div>
            <div className="volunteer-art-badge">
              <Heart size={16} fill="currentColor" />
              Delivering hope
            </div>
            <div className="volunteer-art-sparkle sparkle-one">✦</div>
            <div className="volunteer-art-sparkle sparkle-two">✧</div>
          </div>

          {/* <div className="volunteer-hero-decoration">
            FOOD FOR ALL
          </div> */}
        </section>

        {/* VOLUNTEER AVAILABILITY */}
        <section className="volunteer-availability">
          <div className="availability-info">
            <div className={`availability-icon ${availability === "AVAILABLE" ? "is-online" : ""
              }`}>
              {availability === "AVAILABLE"
                ? <Wifi size={22} />
                : <WifiOff size={22} />}
            </div>

            <div>
              <span className="availability-caption">
                YOUR AVAILABILITY
              </span>
              <h3>
                {availability === "AVAILABLE"
                  ? "You're available to help!"
                  : "You're currently offline"}
              </h3>
              <p>
                {availability === "AVAILABLE"
                  ? "You can accept delivery opportunities."
                  : "Switch online when you're ready to volunteer."}
              </p>
            </div>
          </div>

          <button
            className={`availability-toggle ${availability === "AVAILABLE" ? "online" : ""
              }`}
            onClick={changeAvailability}
            disabled={availabilityLoading}
          >
            {availabilityLoading ? (
              <LoaderCircle size={17} className="volunteer-spinning" />
            ) : availability === "AVAILABLE" ? (
              <><Wifi size={17} /> Go Offline</>
            ) : (
              <><Wifi size={17} /> Go Available</>
            )}
          </button>
        </section>

        {/* ALERTS */}
        {error && (
          <div className="volunteer-alert volunteer-alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="volunteer-alert volunteer-alert-success">
            <CheckCircle2 size={18} />
            <span>{success}</span>
            <button onClick={() => setSuccess("")} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        )}

        {/* IMPACT STATS */}
        <section className="volunteer-stats">
          <div className="volunteer-stat-card">
            <div className="volunteer-stat-icon stat-orange">
              <Package size={21} />
            </div>
            <div>
              <span className="volunteer-stat-label">
                Available pickups
              </span>
              <strong>{availablePickups.length}</strong>
            </div>
          </div>

          <div className="volunteer-stat-card">
            <div className="volunteer-stat-icon stat-green">
              <Truck size={21} />
            </div>
            <div>
              <span className="volunteer-stat-label">
                Active deliveries
              </span>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="volunteer-stat-card">
            <div className="volunteer-stat-icon stat-yellow">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <span className="volunteer-stat-label">
                Completed deliveries
              </span>
              <strong>{completedCount}</strong>
            </div>
          </div>
        </section>

        {/* WORKSPACE */}
        <section className="volunteer-workspace">
          <div className="volunteer-section-heading">
            <div>
              <span className="volunteer-section-eyebrow">
                YOUR VOLUNTEER SPACE
              </span>
              <h2>Manage your pickups</h2>
              <p>
                Find a pickup, collect the food, and complete the delivery.
              </p>
            </div>

            <div className="volunteer-heading-actions">
              <button
                className="volunteer-notification-button"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={17} />
                Notifications
                {unreadCount > 0 && (
                  <span>{unreadCount}</span>
                )}
              </button>

              <button
                className="volunteer-refresh-button"
                onClick={refreshDashboard}
                disabled={refreshing || loading}
                title="Refresh dashboard"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "volunteer-spinning" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* NOTIFICATIONS */}
          {showNotifications && (
            <div className="volunteer-notifications">
              <div className="notifications-heading">
                <div>
                  <BellRing size={19} />
                  <h3>Your notifications</h3>
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    disabled={notificationLoading === "all"}
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="notification-empty">
                  You're all caught up. New updates will appear here.
                </p>
              ) : (
                <div className="notification-list">
                  {notifications.map((notification) => {
                    const notificationId =
                      notification.id ?? notification.notificationId;

                    const read = isNotificationRead(notification);

                    return (
                      <div
                        className={`notification-item ${read ? "read" : "unread"
                          }`}
                        key={notificationId}
                      >
                        <div className="notification-item-icon">
                          <Bell size={17} />
                        </div>

                        <div className="notification-item-content">
                          <strong>
                            {notification.title ||
                              notification.type ||
                              "FoodBridge update"}
                          </strong>
                          <p>
                            {notification.message ||
                              notification.description ||
                              "You have a new notification."}
                          </p>
                          <span>
                            {formatDate(
                              notification.createdAt ||
                              notification.timestamp
                            )}
                          </span>
                        </div>

                        {!read && notificationId != null && (
                          <button
                            className="notification-read-button"
                            title="Mark as read"
                            onClick={() =>
                              markNotificationRead(notificationId)
                            }
                            disabled={
                              notificationLoading === notificationId
                            }
                          >
                            {notificationLoading === notificationId
                              ? <LoaderCircle size={16} className="volunteer-spinning" />
                              : <Check size={17} />}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="volunteer-toolbar">
            <div className="volunteer-tabs">
              <button
                className={activeTab === "available" ? "active" : ""}
                onClick={() => {
                  setActiveTab("available");
                  setSearchTerm("");
                  setError("");
                  setSuccess("");
                }}
              >
                <Package size={17} />
                Available
                <span>{availablePickups.length}</span>
              </button>

              <button
                className={activeTab === "my" ? "active" : ""}
                onClick={() => {
                  setActiveTab("my");
                  setSearchTerm("");
                  setError("");
                  setSuccess("");
                }}
              >
                <Bike size={17} />
                My Deliveries
                <span>{myPickups.length}</span>
              </button>
            </div>

            <div className="volunteer-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search pickups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* PICKUP LIST */}
          {loading ? (
            <div className="volunteer-loading">
              <LoaderCircle
                size={32}
                className="volunteer-spinning"
              />
              <p>Getting your pickups ready...</p>
            </div>
          ) : currentPickups.length === 0 ? (
            <div className="volunteer-empty">
              <div className="volunteer-empty-icon">
                {activeTab === "available"
                  ? <Package size={35} />
                  : <Bike size={35} />}
              </div>

              <h3>
                {searchTerm
                  ? "No matching pickups found"
                  : activeTab === "available"
                    ? "No pickups available right now"
                    : "Your delivery journey starts here"}
              </h3>

              <p>
                {searchTerm
                  ? "Try searching with another food name or location."
                  : activeTab === "available"
                    ? "New pickup opportunities will appear here when food requests are approved and scheduled."
                    : "Accept an available pickup to see your assigned deliveries here."}
              </p>

              {activeTab === "my" && !searchTerm && (
                <button
                  className="volunteer-empty-button"
                  onClick={() => setActiveTab("available")}
                >
                  Explore available pickups <ArrowRight size={16} />
                </button>
              )}

              {searchTerm && (
                <button
                  className="volunteer-empty-button"
                  onClick={() => setSearchTerm("")}
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="volunteer-pickup-grid">
              {currentPickups.map((pickup) => {
                const pickupId = getPickupId(pickup);
                const selectedFile = proofFiles[pickupId];
                const verificationData = verification[pickupId];

                return (
                  <article
                    className="volunteer-pickup-card"
                    key={pickupId}
                  >
                    <div className="volunteer-pickup-top">
                      <div className="volunteer-food-icon">
                        <Utensils size={22} />
                      </div>

                      {activeTab === "my" ? (
                        <span
                          className={`volunteer-status status-${(
                            pickup.status || "unknown"
                          ).toLowerCase()}`}
                        >
                          {getStatusLabel(pickup.status)}
                        </span>
                      ) : (
                        <span className="volunteer-new-tag">
                          <Sparkles size={13} /> Open task
                        </span>
                      )}
                    </div>

                    <h3>{pickup.foodName || "Food donation"}</h3>

                    <div className="volunteer-pickup-details">
                      <div>
                        <span className="detail-label">DONOR</span>
                        <p>
                          {pickup.donorName ||
                            "Donor information unavailable"}
                        </p>
                      </div>

                      <div>
                        <span className="detail-label">RECIPIENT</span>
                        <p>
                          {pickup.requesterName ||
                            pickup.organizationName ||
                            "Recipient information unavailable"}
                        </p>
                      </div>

                      <div className="pickup-detail-line">
                        <MapPin size={16} />
                        <div>
                          <span className="detail-label">
                            PICKUP LOCATION
                          </span>
                          <p>{getPickupAddress(pickup)}</p>
                        </div>
                      </div>

                      <div className="pickup-detail-line">
                        <Navigation size={16} />
                        <div>
                          <span className="detail-label">
                            DROP-OFF LOCATION
                          </span>
                          <p>{getDropAddress(pickup)}</p>
                        </div>
                      </div>

                      <div className="pickup-detail-line">
                        <CalendarDays size={16} />
                        <div>
                          <span className="detail-label">
                            SCHEDULED PICKUP
                          </span>
                          <p>{formatDate(pickup.scheduledAt)}</p>
                        </div>
                      </div>

                      {pickup.expiryDate && (
                        <div className="pickup-detail-line">
                          <Clock3 size={16} />
                          <div>
                            <span className="detail-label">
                              FOOD EXPIRY
                            </span>
                            <p>{formatDate(pickup.expiryDate)}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* DELIVERY TIMELINE */}
                    {activeTab === "my" && (
                      <div className="volunteer-timeline">
                        <div>
                          <span className="timeline-dot" />
                          <p>
                            Picked up:{" "}
                            {pickup.pickedUpAt
                              ? formatDate(pickup.pickedUpAt)
                              : "Pending"}
                          </p>
                        </div>

                        <div>
                          <span className="timeline-dot timeline-dot-done" />
                          <p>
                            Delivered:{" "}
                            {pickup.deliveredAt
                              ? formatDate(pickup.deliveredAt)
                              : "Pending"}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ACTIONS */}
                    <div className="volunteer-pickup-footer">
                      {activeTab === "available" ? (
                        <button
                          className="volunteer-action-button"
                          onClick={() => assignPickup(pickupId)}
                          disabled={
                            actionId === pickupId ||
                            availability !== "AVAILABLE"
                          }
                        >
                          {actionId === pickupId ? (
                            <>
                              <LoaderCircle
                                size={17}
                                className="volunteer-spinning"
                              />
                              Accepting...
                            </>
                          ) : (
                            <>
                              Accept pickup <ArrowRight size={17} />
                            </>
                          )}
                        </button>
                      ) : (
                        <>
                          {(pickup.status === "ASSIGNED" ||
                            pickup.status === "SCHEDULED") && (
                              <button
                                className="volunteer-action-button"
                                onClick={() =>
                                  updatePickupStatus(pickupId, "PICKED_UP")
                                }
                                disabled={actionId === pickupId}
                              >
                                {actionId === pickupId ? (
                                  <LoaderCircle
                                    size={17}
                                    className="volunteer-spinning"
                                  />
                                ) : (
                                  <>
                                    <Package size={17} />
                                    Mark as picked up
                                  </>
                                )}
                              </button>
                            )}

                          {pickup.status === "PICKED_UP" && (
                            <button
                              className="volunteer-action-button delivery-button"
                              onClick={() =>
                                updatePickupStatus(pickupId, "DELIVERED")
                              }
                              disabled={actionId === pickupId}
                            >
                              {actionId === pickupId ? (
                                <LoaderCircle
                                  size={17}
                                  className="volunteer-spinning"
                                />
                              ) : (
                                <>
                                  <CheckCircle2 size={17} />
                                  Complete delivery
                                </>
                              )}
                            </button>
                          )}

                          {pickup.status === "DELIVERED" && (
                            <>
                              <div className="volunteer-completed-label">
                                <CheckCircle2 size={17} />
                                Delivery completed
                              </div>

                              <div className="volunteer-proof-section">
                                <div className="proof-heading">
                                  <Image size={18} />
                                  <div>
                                    <strong>Delivery proof</strong>
                                    <p>
                                      Upload a photo confirming the delivery.
                                    </p>
                                  </div>
                                </div>

                                <label
                                  className="proof-file-label"
                                  htmlFor={`proof-${pickupId}`}
                                >
                                  <Upload size={17} />
                                  {selectedFile
                                    ? selectedFile.name
                                    : "Choose delivery photo"}
                                </label>

                                <input
                                  id={`proof-${pickupId}`}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(e) =>
                                    handleProofSelection(
                                      pickupId,
                                      e.target.files?.[0]
                                    )
                                  }
                                  hidden
                                />

                                <button
                                  className="volunteer-proof-button"
                                  onClick={() => uploadProof(pickupId)}
                                  disabled={
                                    !selectedFile ||
                                    proofLoading === pickupId
                                  }
                                >
                                  {proofLoading === pickupId ? (
                                    <LoaderCircle
                                      size={16}
                                      className="volunteer-spinning"
                                    />
                                  ) : (
                                    <Upload size={16} />
                                  )}
                                  Upload proof
                                </button>

                                <small>
                                  JPEG, PNG or WebP · Maximum 5 MB
                                </small>
                              </div>

                              <div className="volunteer-verification">
                                <div className="verification-heading">
                                  <ShieldCheck size={19} />
                                  <strong>Delivery verification</strong>
                                </div>

                                <button
                                  className="verification-check-button"
                                  onClick={() =>
                                    loadVerification(pickupId)
                                  }
                                  disabled={
                                    verificationLoading === pickupId
                                  }
                                >
                                  {verificationLoading === pickupId ? (
                                    <LoaderCircle
                                      size={16}
                                      className="volunteer-spinning"
                                    />
                                  ) : (
                                    <RefreshCw size={15} />
                                  )}
                                  Check confirmations
                                </button>

                                {verificationData && (
                                  <div className="verification-results">
                                    <div>
                                      <span>Donor confirmation</span>
                                      <strong>
                                        {isConfirmed(
                                          verificationData.donorConfirmed ??
                                          verificationData.donorVerified ??
                                          verificationData.donorVerification
                                        )
                                          ? "Confirmed"
                                          : "Pending"}
                                      </strong>
                                    </div>

                                    <div>
                                      <span>Recipient confirmation</span>
                                      <strong>
                                        {isConfirmed(
                                          verificationData.recipientConfirmed ??
                                          verificationData.recipientVerified ??
                                          verificationData.recipientVerification
                                        )
                                          ? "Confirmed"
                                          : "Pending"}
                                      </strong>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </>
                          )}

                          {pickup.status === "CANCELLED" && (
                            <div className="volunteer-completed-label">
                              This pickup was cancelled.
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* MY CERTIFICATES */}
        <section className="volunteer-certificates" id="volunteer-certificates">
          <div className="volunteer-certificates-heading">
            <div>
              <span className="volunteer-section-eyebrow">RECOGNITION & APPRECIATION</span>
              <h2><Award size={25} /> My Certificates</h2>
              <p>Your kindness deserves to be celebrated. View and download your FoodBridge certificates.</p>
            </div>
            <button
              type="button"
              className="volunteer-generate-certificates"
              onClick={generateMilestoneCertificates}
              disabled={certificateGenerating}
            >
              {certificateGenerating ? (
                <><LoaderCircle size={17} className="volunteer-spinning" /> Generating...</>
              ) : (
                <><Sparkles size={17} /> Generate Milestone Certificates</>
              )}
            </button>
          </div>

          <div className="volunteer-milestone-note">
            <strong>Milestone rewards</strong>
            <span>1 · First Step of Kindness</span>
            <span>5 · Dedicated Volunteer</span>
            <span>10 · FoodBridge Hero</span>
            <span>25 · Community Champion</span>
            <span>50 · Hunger Relief Champion</span>
            <span>100 · FoodBridge Legend</span>
          </div>

          {certificatesLoading ? (
            <div className="volunteer-certificates-empty">
              <LoaderCircle size={25} className="volunteer-spinning" />
              <p>Loading your certificates...</p>
            </div>
          ) : certificates.length === 0 ? (
            <div className="volunteer-certificates-empty">
              <div className="volunteer-certificate-empty-icon"><FileBadge size={27} /></div>
              <h3>Your certificates will appear here.</h3>
              <p>Complete deliveries and generate eligible milestone certificates to celebrate your contribution.</p>
            </div>
          ) : (
            <div className="volunteer-certificates-grid">
              {certificates.map((certificate, index) => {
                const certificateId = certificate.id ?? certificate.certificateId ?? index;
                const certificateKind = certificate.certificateType || certificate.type ||
                  certificate.category || "INDIVIDUAL";
                const type = certificate.certificateName || certificate.title ||
                  certificate.name || certificate.milestoneName ||
                  certificate.certificateTitle || certificateKind || "Volunteer Certificate";
                const number = certificate.certificateNumber || certificate.certificateNo ||
                  certificate.certificateCode || certificate.serialNumber || "Not provided";
                const issueDate = certificate.issueDate || certificate.issuedDate ||
                  certificate.issuedAt || certificate.createdAt || certificate.issuedOn;
                const milestoneTitles = [
                  "first step of kindness", "dedicated volunteer", "foodbridge hero",
                  "community champion", "hunger relief champion", "foodbridge legend",
                ];
                const normalizedType = String(type).toLowerCase();
                const isMilestone = normalizedType.includes("milestone") ||
                  milestoneTitles.some((title) => normalizedType.includes(title)) ||
                  certificate.milestone === true ||
                  String(certificateKind).toUpperCase().includes("MILESTONE");

                return (
                  <article className="volunteer-certificate-card" key={certificateId}>
                    <div className="volunteer-certificate-card-top">
                      <div className="volunteer-certificate-icon"><Award size={23} /></div>
                      <span className={isMilestone ? "certificate-kind milestone" : "certificate-kind"}>
                        {isMilestone ? "Milestone" : "Individual"}
                      </span>
                    </div>
                    <h3>{type}</h3>
                    <div className="volunteer-certificate-meta">
                      <p><span>Certificate number</span><strong>{number}</strong></p>
                      <p><span>Issue date</span><strong>{issueDate ? formatDate(issueDate) : "Not available"}</strong></p>
                    </div>
                    <button
                      type="button"
                      className="volunteer-certificate-download"
                      onClick={() => downloadCertificate(certificate)}
                      disabled={certificateDownloadId === (certificate.id ?? certificate.certificateId)}
                    >
                      {certificateDownloadId === (certificate.id ?? certificate.certificateId) ? (
                        <><LoaderCircle size={16} className="volunteer-spinning" /> Downloading...</>
                      ) : (
                        <><Download size={16} /> Download PDF</>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* BOTTOM MESSAGE */}
        <section className="volunteer-bottom-note">
          <div className="volunteer-note-icon">
            <Heart size={23} fill="currentColor" />
          </div>
          <div>
            <h3>Small journeys. Big impact.</h3>
            <p>
              Every pickup you complete helps good food reach someone
              who needs it. Thank you for being part of FoodBridge.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default VolunteerDashboard;
