"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "./DoctorView.scss";
import { fetchAppointments, getDoctorById, submitDoctorReview } from "../../../services/api";
import { useSelector } from "react-redux";
import AlertMsg from "@/app/components/AlertMsg/AlertMsg";
import LoadingComman from "@/app/components/LoadingComman/LoadingComman";

function DoctorView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({
    ratings: 0,
    reviews: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const userId = useSelector((state) => state.auth.user?.userId || 0);

  const [showAllReviews, setShowAllReviews] = useState(false);

  const [alert, setAlert] = useState({ visible: false, message: '', type: '' });

  const [hasOneAppointment, setHasOneAppointment] = useState(false);
  const [checkingAppointments, setCheckingAppointments] = useState(false);
  const [hasValidAppointment, setHasValidAppointment] = useState(false);

  const [updatingReviews, setUpdatingReviews] = useState(false);


  useEffect(() => {
    const fetchDoctorData = async () => {
      const doctorId = searchParams.get("id");
      if (!doctorId) {
        setError("No doctor ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const doctorData = await getDoctorById(doctorId);
        setDoctor(doctorData);
      } catch (err) {
        console.error("Error fetching doctor:", err);
        setError("Failed to load doctor information");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorData();
  }, [searchParams]);


useEffect(() => {
  const checkAppointments = async () => {
    if (!doctor?.doctorId || !userId) return;

    setCheckingAppointments(true);
    try {
      const filters = {
        userId: parseInt(userId),
        doctorId: doctor.doctorId,
      };

      const appointments = await fetchAppointments(filters);

      // ✅ ONLY COMPLETED appointments can review
      const completedAppointments = appointments.filter(
        appointment => appointment.status === 'COMPLETED'
      );

      setHasValidAppointment(completedAppointments.length >= 1);

    } catch (error) {
      console.error('Error checking appointments:', error);
      setHasValidAppointment(false);
    } finally {
      setCheckingAppointments(false);
    }
  };

  checkAppointments();
}, [doctor, userId]);



  const handleBack = () => {
    router.push("/pages/Doctors");
  };

  const handleBookAppointment = () => {
    if (doctor) {
      router.push(`/pages/BookConsultation?doctorId=${doctor.doctorId}`);
    }
  };

  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (value.trim()) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleRatingChange = (rating) => {
    setReviewData((prev) => ({
      ...prev,
      ratings: rating,
    }));

    if (rating > 0) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.ratings;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!reviewData.ratings || reviewData.ratings < 1) {
      errors.ratings = "Please select a rating";
    }
    if (!reviewData.reviews.trim()) {
      errors.reviews = "Review cannot be empty";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setUpdatingReviews(true); 

    try {
      const formData = {
        userId: parseInt(userId),
        doctorId: doctor.doctorId,
        ratings: parseInt(reviewData.ratings),
        reviews: reviewData.reviews,
        activeStatus: true,
      };

      await submitDoctorReview(formData);

      const updatedDoctorData = await getDoctorById(doctor.doctorId);

      setDoctor(updatedDoctorData);


      setReviewData({ ratings: 0, reviews: "" });
      setShowReviewForm(false);

      setAlert({
        visible: true,
        message: 'Review submitted successfully!',
        type: 'success'
      });

       setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 2500);

    } catch (err) {
      console.error("Error submitting review:", err);
      setFormErrors({ submit: "Failed to submit review. Please try again." });
      setAlert({
        visible: true,
        message: 'Failed to submit review. Please try again.',
        type: 'error'
      });
    } finally {
      setSubmitting(false);
      setUpdatingReviews(false); // ⭐ NEW: Hide loading
    }
  };


  if (loading) {
    return (
      <div className="doctor-view">
        <div className="loading-spinner"> <LoadingComman /></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="doctor-view">
        <button onClick={handleBack} className="back-button">
          ← Back to Doctors
        </button>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="doctor-view">
        <button onClick={handleBack} className="back-button">
          ← Back to Doctors
        </button>
        <div className="error-message">Doctor not found</div>
      </div>
    );
  }

  const formatTime = (timeStr) => {
    const [hour, minute] = timeStr.split(":");
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? "PM" : "AM";
    const formattedHour = hourNum % 12 === 0 ? 12 : hourNum % 12;
    return `${formattedHour}:${minute} ${ampm}`;
  };

  return (
    <>
      <AlertMsg
        visible={alert.visible}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
      />

      <div className="doctor-view">
        <button onClick={handleBack} className="back-button">
          ← Back to Doctors
        </button>
        <div className="doctor-view__header">
          <div className="doctor-view__image">
            <img
              src={
                doctor.userProfileUrl ||
                "/images/default.jpg"
              }
              alt={`Dr. ${doctor.doctorName}`}
              width={300}
              height={300}
              className="profile-image"
            />
          </div>
          <div className="doctor-view__info">
            <h1 className="doctor-name">{doctor.doctorName}</h1>
            <div className="doctor-education">
              <h3>Education</h3>
              <p>{doctor.courseDetails || "MD, MBBS"}</p>
            </div>
            <div className="doctor-meta">
              <span className="experience">
                {doctor.yearsOfExperience || 0} years experience
              </span>
              <span className="rating">
                ⭐ {doctor.ratings || 0} ({doctor.ratingCount || 0} reviews)
              </span>
            </div>

            <div className="consultation-fee">
              <h3>Consultation Fee</h3>
              <p className="fee">₹ {doctor.consultationFee || 500}.00</p>
            </div>
            <button className="book-btn" onClick={handleBookAppointment}>
              Book Appointment
            </button>
          </div>
        </div>

        <div className="doctor-view__content">
          <section className="about-section">
            <h2>About Dr. {doctor.doctorName}</h2>
            <p>
              {doctor.about || doctor.biography || "No information available"}
            </p>
          </section>

          <section className="services-section">
            <h2>Services Offered</h2>
            <div className="specializations-container">
              {/* Primary Specialization Section */}
              <div className="specialization-group">
                <h3
                  className="specialization-heading"
                  style={{ marginBottom: '10px' }}
                >
                  Primary Specialization
                </h3>
                <ul className="services-list">
                  <li className="service-item">
                    <span className="service-icon">+</span>
                    {doctor.primarySpecializationName || "General Consultation"}
                  </li>
                </ul>
              </div>

              {/* Secondary Specializations Section - only shown if they exist */}
              {doctor.secondarySpecializationNames && doctor.secondarySpecializationNames.length > 0 && (
                <div className="specialization-group">
                  <h3
                    className="specialization-heading"
                    style={{ marginTop: '10px', marginBottom: '10px' }}
                  >
                    Secondary Specializations
                  </h3>
                  <ul className="services-list">
                    {doctor.secondarySpecializationNames.map((specialization, index) => (
                      <li key={index} className="service-item">
                        <span className="service-icon">+</span>
                        {specialization}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          <section className="availability-section">
            <h2>Availability</h2>
            <ul className="availability-list">
              {doctor.doctorAvailability &&
                doctor.doctorAvailability.length > 0 ? (
                doctor.doctorAvailability.map((slot, index) => (
                  <li key={index} className="availability-item">
                    <strong>{slot.dayOfWeek}:</strong>{" "}
                    {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                  </li>
                ))
              ) : (
                <li className="availability-item">No availability</li>
              )}
            </ul>
          </section>

          <section className="reviews-section">


            <h2>Patient Reviews</h2>

            {updatingReviews && (
              <div className="updating-message">
                Updating reviews... <LoadingComman />
              </div>
            )}

            {submitSuccess && (
              <div className="success-message">Thank you for your review!</div>
            )}

            {doctor.reviews && doctor.reviews.length > 0 ? (
              <>
                {(showAllReviews ? doctor.reviews : doctor.reviews.slice(-3))
                  .reverse()
                  .map((review, index) => (
                    <div key={index} className="review-card">
                      <div className="review-header">
                        <span className="reviewer-name">
                          {review.userName || "Anonymous"}
                        </span>
                        <span className="review-rating">⭐ {review.rating}</span>
                      </div>
                      <p className="review-text">"{review.review}"</p>
                    </div>
                  ))}
              </>
            ) : (
              <p className="no-reviews">No reviews yet</p>
            )}

            {/* {userId > 0  && !checkingAppointments && ( */}
            {userId > 0 && hasValidAppointment && !checkingAppointments && (
              <div className="btn-container">
                <button className="add-review-btn" onClick={() => setShowReviewForm(!showReviewForm)}>
                  {showReviewForm ? "Cancel Review" : "Add Your Review"}
                </button>
              </div>
            )}

            {doctor.reviews.length > 3 && (
              <div className="show-more-reviews">
                <button
                  className="show-more-btn"
                  onClick={() => setShowAllReviews(!showAllReviews)}
                >
                  {showAllReviews
                    ? "Show Less"
                    : `Show All Reviews (${doctor.reviews.length} total)`
                  }
                </button>
              </div>
            )}

            {/* {userId > 0  && showReviewForm && !checkingAppointments && ( */}
            {userId > 0 && hasValidAppointment && showReviewForm && !checkingAppointments && (
              <form className="review-form" onSubmit={handleSubmitReview}>
                <h3>Write a Review</h3>

                <div className="form-group">
                  <label>Your Rating</label>
                  <div className="rating-input">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`star ${star <= reviewData.ratings ? "filled" : ""
                          }`}
                        onClick={() => handleRatingChange(star)}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  {formErrors.ratings && (
                    <span className="error-message">{formErrors.ratings}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="reviews">Your Review</label>
                  <textarea
                    id="reviews"
                    name="reviews"
                    className="form-textarea"
                    value={reviewData.reviews}
                    onChange={handleReviewInputChange}
                    placeholder="Share your experience with this doctor..."
                    rows={5}
                  />
                  {formErrors.reviews && (
                    <span className="error-message">{formErrors.reviews}</span>
                  )}
                </div>

                <div className="btn-container">
                  <button
                    type="submit"
                    className="submit-review-btn"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Submit Review"}
                  </button>
                </div>

                {formErrors.submit && (
                  <div className="error-message">{formErrors.submit}</div>
                )}
              </form>
            )}
          </section>

        </div>
      </div>
    </>
  );
}

export default DoctorView;
