
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Heart, Plus, Package, ArrowUpRight, MapPin, CalendarDays,
  Search, RefreshCw, Clock3, CheckCircle2, Truck, Utensils,
  Leaf, X, Sparkles, LogOut, AlertCircle, LoaderCircle,
  Building2, XCircle, Image as ImageIcon, Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/apiClient";
import "./DonorDashboard.css";

const EMPTY_FORM = {
  foodName: "",
  description: "",
  quantity: "",
  quantityUnit: "kg",
  pickupAddress: "",
  expiryDate: "",
};

const LISTING_STATUS = {
  AVAILABLE: { label: "Available", icon: Leaf, className: "available" },
  REQUESTED: { label: "Requested", icon: Clock3, className: "requested" },
  APPROVED: { label: "Approved", icon: CheckCircle2, className: "approved" },
  PICKED_UP: { label: "Picked up", icon: Truck, className: "picked-up" },
  DELIVERED: { label: "Delivered", icon: Heart, className: "delivered" },
  EXPIRED: { label: "Expired", icon: AlertCircle, className: "expired" },
  CANCELLED: { label: "Cancelled", icon: X, className: "cancelled" },
};

const REQUEST_STATUS = {
  PENDING: { label: "Pending", className: "pending" },
  APPROVED: { label: "Approved", className: "approved" },
  REJECTED: { label: "Denied", className: "rejected" },
  CANCELLED: { label: "Cancelled", className: "cancelled" },
  PICKED_UP: { label: "Picked up", className: "picked-up" },
  DELIVERED: { label: "Delivered", className: "delivered" },
};

function formatDate(date) {
  if (!date) return "Date not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date not available";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Date not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date not available";
  }

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getMinimumDateTime() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.requests)) return data.requests;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function getExpiryDate(item) {
  if (!item.expiryDate) return null;

  const expiry = new Date(`${item.expiryDate}T00:00:00`);

  return Number.isNaN(expiry.getTime()) ? null : expiry;
}

function isExpired(item) {
  if (
    !item.expiryDate ||
    ["DELIVERED", "CANCELLED"].includes(item.status)
  ) {
    return false;
  }

  const expiry = getExpiryDate(item);

  if (!expiry) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return expiry < today || item.status === "EXPIRED";
}

function isExpiringSoon(item) {
  if (
    !item.expiryDate ||
    isExpired(item) ||
    ["DELIVERED", "CANCELLED", "EXPIRED"].includes(item.status)
  ) {
    return false;
  }

  const expiry = getExpiryDate(item);

  if (!expiry) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysRemaining = Math.ceil(
    (expiry - today) / (1000 * 60 * 60 * 24)
  );

  return daysRemaining >= 0 && daysRemaining <= 2;
}

function DonorDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Delivery proof images are fetched only when the donor opens a proof.
  const [proofImages, setProofImages] = useState({});
  const [proofLoading, setProofLoading] = useState({});
  const [proofErrors, setProofErrors] = useState({});
  const [visibleProofs, setVisibleProofs] = useState({});
  const proofObjectUrls = useRef([]);
  const [pickups, setPickups] = useState([]);
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [processingRequestId, setProcessingRequestId] = useState(null);

  // Pickup scheduling
  const [schedulingRequest, setSchedulingRequest] = useState(null);
  const [scheduledRequests, setScheduledRequests] = useState({});
  const [scheduledAt, setScheduledAt] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [scheduleError, setScheduleError] = useState("");

  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const [form, setForm] = useState(EMPTY_FORM);

  // NEW: Pickup verification states
  const [verifications, setVerifications] = useState({});
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [confirmingPickupId, setConfirmingPickupId] = useState(null);
  const [confirmationError, setConfirmationError] = useState("");

  // Fetch pickups and keep only the current donor's deliveries
  const fetchPickups = async () => {
    try {
      const response = await api.get("/api/pickups/my");

      const data = getArray(response.data);

      const currentDonorId = user?.userId ?? user?.id;

      const donorPickups = data.filter(
        (pickup) =>
          currentDonorId != null &&
          Number(pickup.donorId) === Number(currentDonorId)
      );

      setPickups(donorPickups);

      console.log("Logged-in donor ID:", currentDonorId);
      console.log("Donor pickups:", donorPickups);
    } catch (error) {
      console.error("Error fetching donor pickups:", error);
      setPickups([]);
    }
  };

  // NEW: Fetch verification status for delivered pickups
  const fetchPickupVerifications = async (deliveredPickups) => {
    if (!deliveredPickups.length) {
      setVerifications({});
      return;
    }

    setVerificationLoading(true);

    try {
      const results = await Promise.allSettled(
        deliveredPickups.map((pickup) =>
          api.get(`/api/pickups/${pickup.id}/verification`)
        )
      );

      const updatedVerifications = {};

      results.forEach((result, index) => {
        const pickupId = deliveredPickups[index].id;

        if (result.status === "fulfilled") {
          updatedVerifications[pickupId] = result.value.data;
        } else {
          console.error(
            `Could not fetch verification for pickup ${pickupId}:`,
            result.reason
          );
        }
      });

      setVerifications(updatedVerifications);
    } finally {
      setVerificationLoading(false);
    }
  };

  // NEW: Whenever pickups change, fetch their verification details
  useEffect(() => {
    const deliveredPickups = pickups.filter(
      (pickup) => pickup.status === "DELIVERED"
    );

    fetchPickupVerifications(deliveredPickups);
  }, [pickups]);

  // Revoke temporary image URLs when the dashboard is unmounted.
  useEffect(() => {
    return () => {
      proofObjectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      proofObjectUrls.current = [];
    };
  }, []);

  // Show or hide the delivery image uploaded by the volunteer.
  const handleToggleDeliveryProof = async (pickupId) => {
    if (visibleProofs[pickupId]) {
      setVisibleProofs((previous) => ({
        ...previous,
        [pickupId]: false,
      }));
      return;
    }

    setVisibleProofs((previous) => ({
      ...previous,
      [pickupId]: true,
    }));

    if (proofImages[pickupId]) return;

    setProofLoading((previous) => ({ ...previous, [pickupId]: true }));
    setProofErrors((previous) => ({ ...previous, [pickupId]: "" }));

    try {
      const response = await api.get(
        `/api/pickups/${pickupId}/proof`,
        { responseType: "blob" }
      );

      if (!response.data || response.data.size === 0) {
        throw new Error("No delivery proof has been uploaded yet.");
      }

      const contentType = response.headers?.["content-type"] || response.data.type;
      if (contentType && !contentType.startsWith("image/")) {
        throw new Error("The uploaded delivery proof is not an image.");
      }

      const imageUrl = URL.createObjectURL(response.data);
      proofObjectUrls.current.push(imageUrl);

      setProofImages((previous) => ({
        ...previous,
        [pickupId]: imageUrl,
      }));
    } catch (err) {
      console.error(`Could not load proof for pickup ${pickupId}:`, err);
      setProofErrors((previous) => ({
        ...previous,
        [pickupId]: err.response?.data?.message || err.message ||
          "Delivery proof is not available yet.",
      }));
    } finally {
      setProofLoading((previous) => ({ ...previous, [pickupId]: false }));
    }
  };

  // NEW: Donor confirms successful delivery
  const handleConfirmDelivery = async (pickupId) => {
    const confirmed = window.confirm(
      "Are you sure you want to confirm that this food delivery was completed successfully?"
    );

    if (!confirmed) return;

    setConfirmingPickupId(pickupId);
    setConfirmationError("");
    setSuccess("");

    try {
      await api.post(`/api/pickups/${pickupId}/verify/donor`);

      setSuccess(
        "Delivery confirmed successfully! Thank you for verifying this donation."
      );

      // Refresh pickup and verification information
      await fetchPickups();
    } catch (err) {
      console.error("Error confirming delivery:", err);

      setConfirmationError(
        err.response?.data?.message ||
        "Unable to confirm this delivery. Please try again."
      );
    } finally {
      setConfirmingPickupId(null);
    }
  };

  // Fetch donor food listings
  const fetchListings = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/api/listings/my");
      setListings(getArray(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your food listings."
      );
    } finally {
      setLoading(false);

      if (isRefresh) {
        setRefreshing(false);
      }
    }
  };

  // Fetch requests received by this donor
  const fetchRequests = async () => {
    setRequestsLoading(true);
    setRequestError("");

    try {
      const response = await api.get(
        "/api/food-requests/for-my-donations"
      );

      setRequests(getArray(response.data));
    } catch (err) {
      setRequestError(
        err.response?.data?.message ||
        "Unable to load organization requests."
      );

      setRequests([]);
    } finally {
      setRequestsLoading(false);
    }
  };

  // Refresh listings, requests and pickups together
  const refreshDashboard = async () => {
    setRefreshing(true);

    await Promise.all([
      fetchListings(true),
      fetchRequests(),
      fetchPickups(),
    ]);

    setRefreshing(false);
  };

  // Initial dashboard loading
  useEffect(() => {
    fetchListings();
    fetchRequests();
    fetchPickups();
  }, []);

  // Impact statistics
  const stats = useMemo(() => ({
    total: listings.length,

    available: listings.filter(
      (item) =>
        item.status === "AVAILABLE" && !isExpired(item)
    ).length,

    requested: requests.length,

    delivered: pickups.filter(
      (pickup) => pickup.status === "DELIVERED"
    ).length,

    expired: listings.filter(isExpired).length,

    approved: requests.filter(
      (request) => request.status === "APPROVED"
    ).length,
  }), [listings, requests, pickups]);

  // Freshness alerts
  const expiringSoonListings = useMemo(
    () => listings.filter(isExpiringSoon),
    [listings]
  );

  const expiredListings = useMemo(
    () => listings.filter(isExpired),
    [listings]
  );

  // Filter food donation listings
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        item.foodName?.toLowerCase().includes(keyword) ||
        item.pickupAddress?.toLowerCase().includes(keyword);

      const expired = isExpired(item);

      const completed =
        ["DELIVERED", "CANCELLED", "EXPIRED"].includes(
          item.status
        ) || expired;

      let matchesFilter = true;

      if (activeFilter === "AVAILABLE") {
        matchesFilter =
          item.status === "AVAILABLE" && !expired;
      } else if (activeFilter === "EXPIRED") {
        matchesFilter = expired;
      } else if (activeFilter === "HISTORY") {
        matchesFilter = completed;
      } else if (
        ["REQUESTED", "APPROVED", "REJECTED"].includes(activeFilter)
      ) {
        matchesFilter = false;
      }

      return matchesSearch && matchesFilter;
    });
  }, [listings, search, activeFilter]);

  // Filter delivered pickups for Donation History
  const filteredPickups = useMemo(() => {
    const keyword = search.toLowerCase();

    return pickups.filter((pickup) => {
      const matchesStatus = pickup.status === "DELIVERED";

      const matchesSearch =
        pickup.foodName?.toLowerCase().includes(keyword) ||
        pickup.requesterName?.toLowerCase().includes(keyword) ||
        pickup.volunteerName?.toLowerCase().includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [pickups, search]);

  // Filter incoming requests separately
  const filteredRequests = useMemo(() => {
    const statusMap = {
      REQUESTED: "PENDING",
      APPROVED: "APPROVED",
      REJECTED: "REJECTED",
    };

    const requiredStatus = statusMap[activeFilter];

    if (!requiredStatus) {
      return [];
    }

    const keyword = search.toLowerCase();

    return requests.filter((request) => {
      const matchesStatus = request.status === requiredStatus;

      const matchesSearch =
        request.foodName?.toLowerCase().includes(keyword) ||
        request.requesterName?.toLowerCase().includes(keyword) ||
        request.message?.toLowerCase().includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [requests, search, activeFilter]);

  // Form field changes
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create new food listing
  const handleCreateListing = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccess("");

    if (Number(form.quantity) <= 0) {
      setFormError("Quantity must be greater than zero.");
      return;
    }

    if (
      form.expiryDate <
      new Date().toLocaleDateString("en-CA")
    ) {
      setFormError("Expiry date cannot be in the past.");
      return;
    }

    const payload = {
      foodName: form.foodName.trim(),
      description: form.description.trim(),
      quantity: Number(form.quantity),
      quantityUnit: form.quantityUnit,
      pickupAddress: form.pickupAddress.trim(),
      expiryDate: form.expiryDate,
    };

    setSubmitting(true);

    try {
      await api.post("/api/listings", payload);

      setShowForm(false);
      setForm(EMPTY_FORM);

      setSuccess(
        "Your food listing has been created successfully!"
      );

      await fetchListings(true);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        "Could not create your listing. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Approve or reject organization request
  const handleRequestAction = async (requestId, status) => {
    const action =
      status === "APPROVED" ? "approve" : "reject";

    if (
      !window.confirm(
        `Are you sure you want to ${action} this request?`
      )
    ) {
      return;
    }

    setProcessingRequestId(requestId);
    setActionError("");
    setSuccess("");

    try {
      await api.patch(
        `/api/food-requests/${requestId}/status`,
        { status }
      );

      setSuccess(
        status === "APPROVED"
          ? "Food request approved successfully."
          : "Food request rejected successfully."
      );

      await Promise.all([
        fetchRequests(),
        fetchListings(true),
        fetchPickups(),
      ]);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        `Could not ${action} this request. Please try again.`
      );
    } finally {
      setProcessingRequestId(null);
    }
  };

  // Schedule pickup for an approved food request
  const handleSchedulePickup = async (event) => {
    event.preventDefault();

    if (!schedulingRequest || !scheduledAt) {
      setScheduleError("Please select a pickup date and time.");
      return;
    }

    if (new Date(scheduledAt) <= new Date()) {
      setScheduleError("Pickup date and time must be in the future.");
      return;
    }

    setScheduling(true);
    setScheduleError("");
    setSuccess("");

    try {
      const payload = {
        foodRequestId: schedulingRequest.id,
        scheduledAt: `${scheduledAt}:00`,
      };

      await api.post("/api/pickups", payload);

      setScheduledRequests((previous) => ({
        ...previous,
        [schedulingRequest.id]: true,
      }));

      setSuccess(
        `Pickup scheduled successfully for ${schedulingRequest.foodName}!`
      );

      setSchedulingRequest(null);
      setScheduledAt("");

      await fetchPickups();
    } catch (err) {
      setScheduleError(
        err.response?.data?.message ||
        "Unable to schedule pickup. Please try again."
      );
    } finally {
      setScheduling(false);
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const firstName =
    user?.name?.trim()?.split(" ")[0] || "Food Hero";

  const filterOptions = [
    { value: "ALL", label: "All stories" },
    { value: "AVAILABLE", label: "Available" },
    { value: "REQUESTED", label: "Requested" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Denied" },
    { value: "EXPIRED", label: "Expired" },
    { value: "HISTORY", label: "Donation history" },
  ];

  const isListingFilter = [
    "ALL", "AVAILABLE", "EXPIRED", "HISTORY",
  ].includes(activeFilter);

  // NEW: Delivered pickups shown in confirmation section
  const deliveredPickups = pickups.filter(
    (pickup) => pickup.status === "DELIVERED"
  );

  return (
    <div className="rescue-dashboard">

      {/* TOP NAVIGATION */}
      <header className="rescue-topbar">
        <a className="rescue-brand" href="/">
          <span className="rescue-brand-icon">
            <Heart size={22} />
          </span>

          <span>
            food<span>bridge</span>
          </span>
        </a>

        <nav className="donor-nav-links" aria-label="Donor dashboard sections">
          <button
            type="button"
            onClick={() => document.getElementById("your-food-stories")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            My Stories
          </button>
          <button
            type="button"
            onClick={() => document.getElementById("pickup-confirmations")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            Pickup Confirmations
          </button>
        </nav>

        <div className="topbar-right">
          <span className="topbar-role">DONOR SPACE</span>

          <div className="profile-chip">
            <span className="profile-avatar">
              {firstName.charAt(0).toUpperCase()}
            </span>

            <span>{firstName}</span>
          </div>

          <button
            className="icon-action"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="rescue-content">

        {/* HERO SECTION */}
        <section className="rescue-hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={15} />
              THE RESCUE HUB
            </span>

            <h1>
              Good food deserves
              <br />
              a <em>second journey.</em>
            </h1>

            <p>
              Hey, {firstName}! Your surplus can become someone's
              most meaningful meal. Let's make it count.
            </p>

            <button
              className="hero-cta"
              onClick={() => {
                setFormError("");
                setShowForm(true);
              }}
            >
              <Plus size={19} />
              Share food with someone
            </button>
            <br /><br />
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <span className="hero-leaf leaf-one">🌿</span>
            <span className="hero-food">🍽️</span>
            <span className="hero-leaf leaf-two">✨</span>
          </div>

          <div className="hero-bottom-note">
            <Leaf size={15} />
            Less waste. More nourishment. Stronger communities.
          </div>
        </section>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="dashboard-alert success-alert">
            <CheckCircle2 size={18} />

            {success}

            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {(actionError || requestError) && (
          <div className="dashboard-alert form-error">
            <AlertCircle size={17} />

            {actionError || requestError}

            <button
              onClick={() => {
                setActionError("");
                setRequestError("");
              }}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* NEW: CONFIRMATION ERROR */}
        {confirmationError && (
          <div className="dashboard-alert form-error">
            <AlertCircle size={17} />

            {confirmationError}

            <button
              onClick={() => setConfirmationError("")}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* FOOD FRESHNESS ALERTS */}
        {(expiringSoonListings.length > 0 ||
          expiredListings.length > 0) && (
            <section className="freshness-alerts">

              {expiredListings.length > 0 && (
                <div className="freshness-alert expired-alert">
                  <AlertCircle size={20} />

                  <div>
                    <strong>
                      {expiredListings.length} donation
                      {expiredListings.length > 1 ? "s have" : " has"} expired
                    </strong>

                    <p>
                      These donations have passed their expiry date.
                      Review them and check whether they were delivered.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveFilter("EXPIRED");
                      setSearch("");
                    }}
                  >
                    View expired
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              )}

              {expiringSoonListings.length > 0 && (
                <div className="freshness-alert soon-alert">
                  <Clock3 size={20} />

                  <div>
                    <strong>
                      {expiringSoonListings.length} donation
                      {expiringSoonListings.length > 1 ? "s are" : " is"} nearing expiry
                    </strong>

                    <p>
                      Please arrange pickup soon to avoid food wastage.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveFilter("ALL");
                      setSearch("");
                    }}
                  >
                    View listings
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              )}

            </section>
          )}

        {/* IMPACT STATISTICS */}
        <section className="rescue-stats">

          <div className="stat-intro">
            <span className="eyebrow">
              YOUR CONTRIBUTION
            </span>

            <h2>Impact at a glance</h2>

            <p>Every listing is a chance to help.</p>
          </div>

          <div className="rescue-stat-card stat-total">
            <span className="stat-symbol">
              <Package size={20} />
            </span>

            <span className="stat-number">
              {loading ? "—" : stats.total}
            </span>

            <span className="stat-caption">
              Total listings
            </span>

            <span className="stat-foot">
              Your food stories
            </span>
          </div>

          <div className="rescue-stat-card stat-available">
            <span className="stat-symbol">
              <Leaf size={20} />
            </span>

            <span className="stat-number">
              {loading ? "—" : stats.available}
            </span>

            <span className="stat-caption">
              Available now
            </span>

            <span className="stat-foot">
              Ready to be rescued
            </span>
          </div>

          <div className="rescue-stat-card stat-requested">
            <span className="stat-symbol">
              <Clock3 size={20} />
            </span>

            <span className="stat-number">
              {requestsLoading ? "—" : stats.requested}
            </span>

            <span className="stat-caption">
              Requested
            </span>

            <span className="stat-foot">
              Requests received
            </span>
          </div>

          <div className="rescue-stat-card stat-delivered">
            <span className="stat-symbol">
              <Heart size={20} />
            </span>

            <span className="stat-number">
              {loading ? "—" : stats.delivered}
            </span>

            <span className="stat-caption">
              Delivered
            </span>

            <span className="stat-foot">
              Rescue missions complete
            </span>
          </div>

          <div className="rescue-stat-card stat-expired">
            <span className="stat-symbol">
              <AlertCircle size={20} />
            </span>

            <span className="stat-number">
              {loading ? "—" : stats.expired}
            </span>

            <span className="stat-caption">
              Expired donations
            </span>

            <span className="stat-foot">
              Need your attention
            </span>
          </div>

        </section>

        {/* FOOD STORIES AND REQUESTS */}
        <section className="stories-section" id="your-food-stories">

          <div className="section-heading">
            <div>
              <span className="eyebrow">
                FROM YOUR KITCHEN TO THE COMMUNITY
              </span>

              <h2>
                Your food stories<span>.</span>
              </h2>

              <p>
                Manage your donations and respond to organization requests.
              </p>
            </div>

            <button
              className="outline-action"
              onClick={refreshDashboard}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "spin" : ""}
              />

              Refresh
            </button>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="listing-toolbar">
            <div className="listing-search">
              <Search size={18} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder={
                  isListingFilter
                    ? "Find a food story..."
                    : "Search requests..."
                }
              />
            </div>

            <div className="filter-pills">
              {filterOptions.map((filter) => (
                <button
                  key={filter.value}
                  className={
                    activeFilter === filter.value
                      ? "filter-pill active"
                      : "filter-pill"
                  }
                  onClick={() =>
                    setActiveFilter(filter.value)
                  }
                >
                  {filter.label}

                  {filter.value === "REQUESTED" &&
                    !requestsLoading &&
                    requests.filter(
                      (request) =>
                        request.status === "PENDING"
                    ).length > 0 && (
                      <span className="filter-count">
                        {
                          requests.filter(
                            (request) =>
                              request.status === "PENDING"
                          ).length
                        }
                      </span>
                    )}
                </button>
              ))}
            </div>
          </div>

          {/* LOADING */}
          {loading || requestsLoading ? (
            <div className="listing-message">
              <LoaderCircle
                className="spin"
                size={28}
              />

              <p>
                Gathering your food stories and requests...
              </p>
            </div>

          ) : error && isListingFilter ? (

            <div className="listing-message error-message">
              <AlertCircle size={28} />

              <h3>
                We couldn't load your listings
              </h3>

              <p>{error}</p>

              <button
                className="hero-cta"
                onClick={refreshDashboard}
              >
                Try again
              </button>
            </div>

          ) : (

            <>

              {/* ALL STORIES / AVAILABLE / EXPIRED / HISTORY */}
              {isListingFilter && (

                filteredListings.length === 0 &&
                  (activeFilter !== "HISTORY" || filteredPickups.length === 0) ? (

                  <div className="empty-stories">
                    <div className="empty-art">
                      {activeFilter === "EXPIRED"
                        ? "⏳"
                        : activeFilter === "HISTORY"
                          ? "📦"
                          : "🥕"}
                    </div>

                    <h3>
                      {activeFilter === "EXPIRED"
                        ? "No expired donations."
                        : activeFilter === "HISTORY"
                          ? "Your donation history is empty."
                          : listings.length === 0
                            ? "Your first food story starts here."
                            : "No matching food stories."}
                    </h3>

                    <p>
                      {activeFilter === "EXPIRED"
                        ? "Great! You have no expired donations to review."
                        : activeFilter === "HISTORY"
                          ? "Completed, cancelled and expired donations will appear here."
                          : listings.length === 0
                            ? "Share your surplus food and let someone enjoy a fresh meal."
                            : "Try another search or choose a different status filter."}
                    </p>

                    {activeFilter === "ALL" &&
                      listings.length === 0 && (
                        <button
                          className="hero-cta"
                          onClick={() => {
                            setFormError("");
                            setShowForm(true);
                          }}
                        >
                          <Plus size={18} />
                          Create your first listing
                        </button>
                      )}
                  </div>

                ) : (

                  <div className="food-story-grid">

                    {/* EXISTING LISTING HISTORY */}
                    {filteredListings.map((item) => {
                      const status =
                        isExpired(item)
                          ? LISTING_STATUS.EXPIRED
                          : LISTING_STATUS[item.status] ||
                          LISTING_STATUS.AVAILABLE;

                      const StatusIcon = status.icon;

                      return (
                        <article
                          className="food-story-card"
                          key={`listing-${item.id}`}
                        >

                          <div className="story-card-top">
                            <span className="story-food-emoji">
                              <Utensils size={25} />
                            </span>

                            <span
                              className={`story-status ${status.className}`}
                            >
                              <StatusIcon size={13} />
                              {status.label}
                            </span>
                          </div>

                          <span className="story-id">
                            FOOD STORY #{item.id}
                          </span>

                          <h3>{item.foodName}</h3>

                          <p className="story-description">
                            {item.description ||
                              "A little kindness, freshly shared."}
                          </p>

                          <div className="story-quantity">
                            <strong>{item.quantity}</strong>
                            <span>{item.quantityUnit}</span>
                          </div>

                          <div className="story-meta">
                            <span>
                              <MapPin size={15} />
                              {item.pickupAddress}
                            </span>

                            <span>
                              <CalendarDays size={15} />
                              Expires {formatDate(item.expiryDate)}
                            </span>
                          </div>

                          {isExpiringSoon(item) && (
                            <div className="card-expiry-warning">
                              <Clock3 size={14} />
                              Expiring soon — arrange pickup!
                            </div>
                          )}

                          {isExpired(item) && (
                            <div className="card-expired-warning">
                              <AlertCircle size={14} />
                              Expiry date has passed.
                            </div>
                          )}

                          <div className="story-card-footer">
                            <span>
                              Shared {formatDate(item.createdAt)}
                            </span>

                            <span className="story-arrow">
                              <ArrowUpRight size={17} />
                            </span>
                          </div>

                        </article>
                      );
                    })}

                    {/* DELIVERED PICKUP HISTORY */}
                    {activeFilter === "HISTORY" &&
                      filteredPickups.map((pickup) => (
                        <article
                          className="food-story-card"
                          key={`pickup-${pickup.id}`}
                        >
                          <div className="story-card-top">
                            <span className="story-food-emoji">
                              <Truck size={25} />
                            </span>

                            <span className="story-status delivered">
                              <CheckCircle2 size={13} />
                              Delivered
                            </span>
                          </div>

                          <span className="story-id">
                            DELIVERY #{pickup.id}
                          </span>

                          <h3>{pickup.foodName}</h3>

                          <p className="story-description">
                            {pickup.description ||
                              "Food successfully delivered."}
                          </p>

                          <div className="story-quantity">
                            <strong>{pickup.quantity}</strong>
                            <span>{pickup.quantityUnit}</span>
                          </div>

                          <div className="story-meta">
                            <span>
                              <Building2 size={15} />
                              {pickup.requesterName || "Recipient organization"}
                            </span>

                            <span>
                              <Truck size={15} />
                              {pickup.volunteerName || "Volunteer"}
                            </span>

                            <span>
                              <MapPin size={15} />
                              {pickup.dropOffAddress || "Address unavailable"}
                            </span>

                            <span>
                              <CalendarDays size={15} />
                              Delivered {formatDateTime(pickup.deliveredAt)}
                            </span>
                          </div>

                          <div className="story-card-footer">
                            <span>
                              Donation #{pickup.donationId}
                            </span>

                            <span className="story-arrow">
                              <CheckCircle2 size={17} />
                            </span>
                          </div>
                        </article>
                      ))}

                  </div>
                )
              )}

              {/* REQUESTED / APPROVED / DENIED */}
              {["REQUESTED", "APPROVED", "REJECTED"].includes(
                activeFilter
              ) && (

                  filteredRequests.length === 0 ? (

                    <div className="empty-stories">
                      <div className="empty-art">
                        {activeFilter === "REQUESTED"
                          ? "📨"
                          : activeFilter === "APPROVED"
                            ? "💚"
                            : "📋"}
                      </div>

                      <h3>
                        {activeFilter === "REQUESTED"
                          ? "No pending requests yet."
                          : activeFilter === "APPROVED"
                            ? "No approved requests yet."
                            : "No denied requests yet."}
                      </h3>

                      <p>
                        Organization requests matching this filter
                        will appear here.
                      </p>
                    </div>

                  ) : (

                    <div className="food-story-grid">

                      {filteredRequests.map((request) => {
                        const requestStatus =
                          REQUEST_STATUS[request.status] ||
                          REQUEST_STATUS.PENDING;

                        const isProcessing =
                          processingRequestId === request.id;

                        return (
                          <article
                            className="food-story-card request-story-card"
                            key={request.id}
                          >

                            <div className="story-card-top">
                              <span className="story-food-emoji">
                                <Building2 size={25} />
                              </span>

                              <span
                                className={`request-status ${requestStatus.className}`}
                              >
                                {requestStatus.label}
                              </span>
                            </div>

                            <span className="story-id">
                              ORGANIZATION REQUEST #{request.id}
                            </span>

                            <h3>
                              {request.foodName || "Food request"}
                            </h3>

                            <p className="story-description">
                              Requested by{" "}
                              {request.requesterName || "Organization"}
                            </p>

                            <div className="story-quantity">
                              <strong>
                                {request.requestedQuantity}
                              </strong>

                              <span>
                                Requested quantity
                              </span>
                            </div>

                            <div className="embedded-request-message">
                              <span>
                                Message from organization
                              </span>

                              <p>
                                {request.message ||
                                  "No additional message provided."}
                              </p>
                            </div>

                            <div className="story-meta">
                              <span>
                                <CalendarDays size={15} />
                                {formatDateTime(request.createdAt)}
                              </span>
                            </div>

                            {/* APPROVE / REJECT */}
                            {request.status === "PENDING" && (
                              <div className="request-actions">

                                <button
                                  className="approve-button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleRequestAction(
                                      request.id,
                                      "APPROVED"
                                    )
                                  }
                                >
                                  {isProcessing ? (
                                    <LoaderCircle
                                      size={16}
                                      className="spin"
                                    />
                                  ) : (
                                    <CheckCircle2 size={16} />
                                  )}

                                  Approve
                                </button>

                                <button
                                  className="reject-button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleRequestAction(
                                      request.id,
                                      "REJECTED"
                                    )
                                  }
                                >
                                  {isProcessing ? (
                                    <LoaderCircle
                                      size={16}
                                      className="spin"
                                    />
                                  ) : (
                                    <XCircle size={16} />
                                  )}

                                  Reject
                                </button>

                              </div>
                            )}

                            {request.status === "APPROVED" && (
                              <div className="approved-request-actions">

                                <div className="request-result approved-result">
                                  <CheckCircle2 size={16} />
                                  You approved this request.
                                </div>

                                {scheduledRequests[request.id] ? (
                                  <div className="request-result scheduled-result">
                                    <CalendarDays size={16} />
                                    Pickup scheduled successfully.
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    className="schedule-pickup-button"
                                    onClick={() => {
                                      setScheduleError("");
                                      setScheduledAt(getMinimumDateTime());
                                      setSchedulingRequest(request);
                                    }}
                                  >
                                    <Truck size={17} />
                                    Schedule Pickup
                                    <ArrowUpRight size={16} />
                                  </button>
                                )}

                              </div>
                            )}

                            {request.status === "REJECTED" && (
                              <div className="request-result rejected-result">
                                <XCircle size={16} />
                                You denied this request.
                              </div>
                            )}

                          </article>
                        );
                      })}

                    </div>
                  )
                )}

              {/* SCHEDULE PICKUP MODAL */}
              {schedulingRequest && (
                <div
                  className="rescue-modal-backdrop"
                  onMouseDown={(event) => {
                    if (
                      event.target === event.currentTarget &&
                      !scheduling
                    ) {
                      setSchedulingRequest(null);
                      setScheduleError("");
                    }
                  }}
                >
                  <form
                    className="rescue-form-modal schedule-modal"
                    onSubmit={handleSchedulePickup}
                  >

                    <div className="form-modal-heading">
                      <div>
                        <span className="eyebrow">
                          <Truck size={14} />
                          DELIVERY ARRANGEMENT
                        </span>

                        <h2>
                          Schedule a pickup<span>.</span>
                        </h2>

                        <p>
                          Choose when the approved food request should be collected.
                        </p>
                      </div>

                      <button
                        type="button"
                        className="modal-close"
                        onClick={() => {
                          setSchedulingRequest(null);
                          setScheduleError("");
                        }}
                        disabled={scheduling}
                        aria-label="Close scheduling form"
                      >
                        <X size={21} />
                      </button>
                    </div>

                    <div className="schedule-request-summary">
                      <div className="schedule-summary-icon">
                        <Utensils size={22} />
                      </div>

                      <div>
                        <span>FOOD REQUEST #{schedulingRequest.id}</span>

                        <h3>{schedulingRequest.foodName}</h3>

                        <p>
                          Requested by{" "}
                          {schedulingRequest.requesterName}
                        </p>

                        <strong>
                          {schedulingRequest.requestedQuantity} requested
                        </strong>
                      </div>
                    </div>

                    {scheduleError && (
                      <div className="dashboard-alert form-error">
                        <AlertCircle size={17} />
                        {scheduleError}
                      </div>
                    )}

                    <div className="form-fields">
                      <label className="field-full">
                        <span>
                          <CalendarDays size={15} /> Pickup date and time
                        </span>

                        <input
                          type="datetime-local"
                          value={scheduledAt}
                          min={getMinimumDateTime()}
                          onChange={(event) =>
                            setScheduledAt(event.target.value)
                          }
                          required
                        />
                      </label>
                    </div>

                    <div className="schedule-note">
                      <Clock3 size={17} />

                      <p>
                        Make sure the pickup time gives the volunteer enough
                        time to collect and deliver the food before expiry.
                      </p>
                    </div>

                    <div className="schedule-modal-actions">
                      <button
                        type="button"
                        className="schedule-cancel-button"
                        onClick={() => {
                          setSchedulingRequest(null);
                          setScheduleError("");
                        }}
                        disabled={scheduling}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="schedule-pickup-button"
                        disabled={scheduling}
                      >
                        {scheduling ? (
                          <>
                            <LoaderCircle size={17} className="spin" />
                            Scheduling...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={17} />
                            Confirm Pickup
                          </>
                        )}
                      </button>
                    </div>

                  </form>
                </div>
              )}
            </>
          )}

        </section>

        {/* NEW: PICKUP CONFIRMATIONS */}
        <section className="donor-confirmations-section" id="pickup-confirmations">

          <div className="section-heading">
            <div>
              <span className="eyebrow">
                DELIVERY VERIFICATION
              </span>

              <h2>
                Pickup confirmations<span>.</span>
              </h2>

              <p>
                Confirm that the delivered food reached its destination.
              </p>
            </div>

            <span className="donor-confirmation-count">
              {deliveredPickups.length} delivered
            </span>
          </div>

          {verificationLoading && (
            <div className="donor-confirmation-message">
              <LoaderCircle size={23} className="spin" />
              <p>Checking delivery confirmations...</p>
            </div>
          )}

          {!verificationLoading && deliveredPickups.length === 0 && (
            <div className="donor-confirmation-empty">
              <div className="donor-confirmation-empty-icon">
                <Truck size={27} />
              </div>

              <h3>No delivered pickups yet.</h3>

              <p>
                Once a volunteer marks a food pickup as delivered,
                it will appear here for confirmation.
              </p>
            </div>
          )}

          {!verificationLoading && deliveredPickups.length > 0 && (
            <div className="donor-confirmation-grid">

              {deliveredPickups.map((pickup) => {
                const verification = verifications[pickup.id];

                const donorVerified =
                  verification?.donorVerified === true;

                const recipientVerified =
                  verification?.recipientVerified === true;

                const fullyVerified =
                  verification?.fullyVerified === true ||
                  (donorVerified && recipientVerified);

                const isConfirming =
                  confirmingPickupId === pickup.id;

                return (
                  <article
                    className="donor-confirmation-card"
                    key={`confirmation-${pickup.id}`}
                  >

                    <div className="donor-confirmation-card-top">
                      <div className="donor-confirmation-icon">
                        <Package size={22} />
                      </div>

                      <span className="story-status delivered">
                        <CheckCircle2 size={13} />
                        Delivered
                      </span>
                    </div>

                    <span className="story-id">
                      DELIVERY #{pickup.id}
                    </span>

                    <h3>{pickup.foodName}</h3>

                    <p className="donor-confirmation-description">
                      {pickup.quantity} {pickup.quantityUnit}
                    </p>

                    <div className="donor-confirmation-details">
                      <span>
                        <Building2 size={15} />
                        {pickup.requesterName || "Recipient organization"}
                      </span>

                      <span>
                        <Truck size={15} />
                        {pickup.volunteerName || "Volunteer"}
                      </span>

                      <span>
                        <CalendarDays size={15} />
                        {formatDateTime(pickup.deliveredAt)}
                      </span>
                    </div>

                    <div className="donor-delivery-proof">
                      <div className="donor-proof-heading">
                        <ImageIcon size={16} />
                        <strong>Delivery verification photo</strong>
                      </div>

                      <button
                        type="button"
                        className="donor-proof-toggle"
                        onClick={() => handleToggleDeliveryProof(pickup.id)}
                        disabled={proofLoading[pickup.id]}
                      >
                        {proofLoading[pickup.id] ? (
                          <>
                            <LoaderCircle size={15} className="spin" />
                            Loading photo...
                          </>
                        ) : visibleProofs[pickup.id] ? (
                          <>
                            <Eye size={15} />
                            Hide delivery photo
                          </>
                        ) : (
                          <>
                            <Eye size={15} />
                            View delivery photo
                          </>
                        )}
                      </button>

                      {visibleProofs[pickup.id] && proofImages[pickup.id] && (
                        <div className="donor-proof-image-wrap">
                          <img
                            src={proofImages[pickup.id]}
                            alt={`Volunteer delivery proof for ${pickup.foodName}`}
                            className="donor-proof-thumbnail"
                          />
                          <span>
                            Photo uploaded by the volunteer as delivery proof.
                          </span>
                        </div>
                      )}

                      {visibleProofs[pickup.id] && proofErrors[pickup.id] && (
                        <p className="donor-proof-error">
                          {proofErrors[pickup.id]}
                        </p>
                      )}
                    </div>

                    <div className="donor-verification-status">

                      <div className={donorVerified ? "verification-done" : "verification-pending"}>
                        <CheckCircle2 size={16} />
                        <span>
                          Donor: {donorVerified ? "Confirmed" : "Pending"}
                        </span>
                      </div>

                      <div className={recipientVerified ? "verification-done" : "verification-pending"}>
                        <CheckCircle2 size={16} />
                        <span>
                          Recipient: {recipientVerified ? "Confirmed" : "Pending"}
                        </span>
                      </div>

                    </div>

                    {fullyVerified ? (
                      <div className="donor-fully-verified">
                        <CheckCircle2 size={18} />
                        Fully Verified
                      </div>
                    ) : donorVerified ? (
                      <div className="donor-already-confirmed">
                        <CheckCircle2 size={17} />
                        You have confirmed this delivery. Waiting for recipient confirmation.
                      </div>
                    ) : (
                      <button
                        className="donor-confirm-button"
                        onClick={() => handleConfirmDelivery(pickup.id)}
                        disabled={isConfirming}
                      >
                        {isConfirming ? (
                          <>
                            <LoaderCircle size={17} className="spin" />
                            Confirming...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={17} />
                            Confirm Delivery
                          </>
                        )}
                      </button>
                    )}

                  </article>
                );
              })}

            </div>
          )}

        </section>

        {/* JOURNEY SECTION */}
        <section className="journey-strip">
          <div>
            <span className="eyebrow">
              THE FOOD RESCUE JOURNEY
            </span>

            <h2>From surplus to smiles.</h2>

            <p>
              Your listings move through these stages as organizations
              request and receive food.
            </p>
          </div>

          <div className="journey-steps">
            <span><i>01</i> Available</span>
            <b>→</b>
            <span><i>02</i> Requested</span>
            <b>→</b>
            <span><i>03</i> Approved</span>
            <b>→</b>
            <span><i>04</i> Delivered</span>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="rescue-footer">
          <span>
            <Heart size={14} />
            Made for a world with less food waste.
          </span>

          <span>
            FOODBRIDGE · SHARE MORE, WASTE LESS
          </span>
        </footer>

      </main>

      {/* CREATE LISTING MODAL */}
      {showForm && (
        <div
          className="rescue-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !submitting
            ) {
              setShowForm(false);
            }
          }}
        >

          <form
            className="rescue-form-modal"
            onSubmit={handleCreateListing}
          >

            <div className="form-modal-heading">
              <div>
                <span className="eyebrow">
                  <Sparkles size={14} />
                  PASS IT FORWARD
                </span>

                <h2>
                  Start a food story<span>.</span>
                </h2>

                <p>
                  Tell the community what delicious food you have to share.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowForm(false)}
                disabled={submitting}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            {formError && (
              <div className="dashboard-alert form-error">
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

            <div className="form-fields">

              <label className="field-full">
                Food name

                <input
                  name="foodName"
                  value={form.foodName}
                  onChange={handleFormChange}
                  placeholder="e.g. Fresh vegetable rice"
                  required
                  maxLength={100}
                />
              </label>

              <label className="field-full">
                A little description

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Describe the food, preparation and anything recipients should know..."
                  rows={3}
                  required
                />
              </label>

              <label>
                Quantity

                <input
                  name="quantity"
                  type="number"
                  min="0.01"
                  step="any"
                  value={form.quantity}
                  onChange={handleFormChange}
                  placeholder="e.g. 10"
                  required
                />
              </label>

              <label>
                Unit

                <select
                  name="quantityUnit"
                  value={form.quantityUnit}
                  onChange={handleFormChange}
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="grams">Grams</option>
                  <option value="pieces">Pieces</option>
                  <option value="meals">Meals</option>
                  <option value="litres">Litres</option>
                  <option value="packets">Packets</option>
                </select>
              </label>

              <label className="field-full">
                Pickup address

                <input
                  name="pickupAddress"
                  value={form.pickupAddress}
                  onChange={handleFormChange}
                  placeholder="Enter the complete pickup address"
                  required
                />
              </label>

              <label className="field-full">
                Expiry date

                <input
                  name="expiryDate"
                  type="date"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={form.expiryDate}
                  onChange={handleFormChange}
                  required
                />
              </label>

            </div>

            <div className="form-bottom">
              <span>
                <Heart size={15} />
                Your kindness makes a difference.
              </span>

              <button
                className="hero-cta"
                type="submit"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="spin"
                    />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Publish food listing
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}

export default DonorDashboard;
