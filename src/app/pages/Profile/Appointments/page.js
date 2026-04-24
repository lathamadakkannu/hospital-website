"use client";
import React, { useState, useEffect } from 'react';
import './Appointments.scss';
import { useSelector } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  cancelAppointmentByPatient,
  fetchAppointments,
  submitPayment,
  confirmAppointment,
  fetchPrescriptionPanelByAppointmentId,
  getDoctorById,
  submitDoctorReview
} from '../../../services/api';
import { FaCalendarAlt, FaClock, FaRupeeSign, FaSearch, FaStar } from "react-icons/fa";
import { AiOutlineFileSearch } from 'react-icons/ai';
import { toast } from 'react-toastify';
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import LoadingComman from '../../../components/LoadingComman/LoadingComman';
import AlertMsg from '@/app/components/AlertMsg/AlertMsg';

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getStatusClass = (status) =>
  status.replace(/\s+/g, '_').toUpperCase();

const getStatusDisplay = (status) => {
  const statusMap = {
    'AVAILABLE': 'Available',
    'PENDING_PAYMENT': 'Pending Payment',
    'CONFIRMED': 'Confirmed',
    'CANCELLED': 'Cancelled',
    'FAILED_PAYMENT': 'Failed Payment',
    'PROCESS_REFUND': 'Processing Refund',
    'REFUND_COMPLETED': 'Refund Completed',
    'COMPLETED': 'Completed'
  };
  return statusMap[status] || status;
};

function Appointments() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Temporary filter states
  const [tempStatus, setTempStatus] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appointmentStatus') || 'all';
    }
    return 'all';
  });

  // const [isEndDateEnabled, setIsEndDateEnabled] = useState(() => {
  //   if (typeof window !== 'undefined') {
  //     const savedEndDate = localStorage.getItem('appointmentEndDate');
  //     return !!savedEndDate;
  //   }
  //   return false;
  // });

  const [tempStartDate, setTempStartDate] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appointmentStartDate') || getTodayDate();
    }
    return getTodayDate();
  });

  const [tempEndDate, setTempEndDate] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appointmentEndDate') || getTodayDate();
    }
    return getTodayDate();
  });

  // Applied filter states
  const [selectedStatus, setSelectedStatus] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appointmentStatus') || 'all';
    }
    return 'all';
  });

  const [startDate, setStartDate] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appointmentStartDate') || getTodayDate();
    }
    return getTodayDate();
  });

  const [endDate, setEndDate] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appointmentEndDate') || getTodayDate();
    }
    return getTodayDate();
  });

  const [hasMounted, setHasMounted] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: '', type: '' });
  const [prescriptions, setPrescriptions] = useState({});

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isReasonRequired, setIsReasonRequired] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmPaymentAppointment, setConfirmPaymentAppointment] = useState(null);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedAppointmentForReview, setSelectedAppointmentForReview] = useState(null);
  const [selectedDoctorForReview, setSelectedDoctorForReview] = useState(null);
  const [reviewData, setReviewData] = useState({
    ratings: 0,
    reviews: "",
  });
  const [reviewFormErrors, setReviewFormErrors] = useState({});
  const [submittingReview, setSubmittingReview] = useState(false);

  const [currentPage, setCurrentPage] = useState(0);
  const [appointmentsPerPage] = useState(6);

  useEffect(() => {
    setHasMounted(true);
    loadAppointments();
  }, [userId, selectedStatus, startDate, endDate]);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const filters = {
        userId: userId,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };

      const data = await fetchAppointments(filters);
      if (data) {
        // Sort appointments by appointmentId in descending order (highest first)
        const sortedAppointments = data.sort((a, b) =>
          b.appointmentId - a.appointmentId
        );

        setAppointments(sortedAppointments);
        setCurrentPage(0);

        // Fetch prescriptions for CONFIRMED and COMPLETED appointments
        const needPrescriptionAppointments = sortedAppointments.filter(
          a => a.status === "CONFIRMED" || a.status === "COMPLETED"
        );

        const prescriptionPromises = needPrescriptionAppointments.map(async (appointment) => {
          try {
            const prescription = await fetchPrescriptionPanelByAppointmentId(appointment.appointmentId);
            return { appointmentId: appointment.appointmentId, prescription };
          } catch (error) {
            return { appointmentId: appointment.appointmentId, prescription: null };
          }
        });

        const prescriptionResults = await Promise.all(prescriptionPromises);

        const newPrescriptions = {};
        prescriptionResults.forEach(({ appointmentId, prescription }) => {
          if (prescription?.prescriptionId) {
            newPrescriptions[appointmentId] = prescription;
          }
        });
        setPrescriptions(newPrescriptions);
      }
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  // Handle search button click
  const handleSearch = () => {
    // Validate dates
    if (tempEndDate && tempStartDate && tempEndDate < tempStartDate) {
      setAlert({
        visible: true,
        message: 'End date cannot be before start date',
        type: 'error'
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
      return;
    }

    setSelectedStatus(tempStatus);
    setStartDate(tempStartDate);
    setEndDate(tempEndDate);

    localStorage.setItem('appointmentStatus', tempStatus);
    localStorage.setItem('appointmentStartDate', tempStartDate);

    if (tempEndDate) {
      localStorage.setItem('appointmentEndDate', tempEndDate);
    } else {
      localStorage.removeItem('appointmentEndDate');
    }
  };

  // Handle Enter key press in form
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  // Open Review Modal - NEW
  const openReviewModal = async (appointment) => {
    try {
      setSubmittingReview(true);
      // Fetch doctor details for the review
      const doctorData = await getDoctorById(appointment.doctorId);
      setSelectedDoctorForReview(doctorData);
      setSelectedAppointmentForReview(appointment);
      setIsReviewModalOpen(true);
    } catch (error) {
      console.error("Error fetching doctor data:", error);
      setAlert({
        visible: true,
        message: 'Failed to load doctor information',
        type: 'error'
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Close Review Modal - NEW
  const closeReviewModal = () => {
    setIsReviewModalOpen(false);
    setSelectedAppointmentForReview(null);
    setSelectedDoctorForReview(null);
    setReviewData({
      ratings: 0,
      reviews: "",
    });
    setReviewFormErrors({});
  };

  // Review input handlers - NEW
  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (value.trim()) {
      setReviewFormErrors((prev) => {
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
      setReviewFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.ratings;
        return newErrors;
      });
    }
  };

  // Validate review form - NEW
  const validateReviewForm = () => {
    const errors = {};
    if (!reviewData.ratings || reviewData.ratings < 1) {
      errors.ratings = "Please select a rating";
    }
    if (!reviewData.reviews.trim()) {
      errors.reviews = "Review cannot be empty";
    }
    setReviewFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit review - NEW
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!validateReviewForm()) return;

    setSubmittingReview(true);
    try {
      const formData = {
        userId: parseInt(userId),
        doctorId: selectedAppointmentForReview.doctorId,
        ratings: parseInt(reviewData.ratings),
        reviews: reviewData.reviews,
        activeStatus: true,
      };

      const result = await submitDoctorReview(formData);
      if (result) {
        setAlert({
          visible: true,
          message: 'Review submitted successfully!',
          type: 'success'
        });

        closeReviewModal();

        loadAppointments();

        setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 2500);
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      setReviewFormErrors({ submit: "Failed to submit review. Please try again." });
      setAlert({
        visible: true,
        message: 'Failed to submit review. Please try again.',
        type: 'error'
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Existing cancellation modal functions
  const openDeleteModal = (appointmentId) => {
    setSelectedAppointmentId(appointmentId);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCancelReason('');
    setIsReasonRequired(false);
  };

  const handleCancelAppointment = async () => {
    if (!cancelReason.trim()) {
      setIsReasonRequired(true);
      return;
    }

    try {
      setLoading(true);
      closeDeleteModal();

      const result = await cancelAppointmentByPatient(selectedAppointmentId, cancelReason);

      if (result) {
        setAlert({
          visible: true,
          message: 'Appointment cancelled successfully',
          type: 'success'
        });

        setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 2500);

        loadAppointments();
      }
    } catch (error) {
      console.error('Error:', error);
      setAlert({
        visible: true,
        message: 'Failed to cancel appointment',
        type: 'Failed'
      });

      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = (appointment) => {
    setConfirmPaymentAppointment(appointment);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmPaymentSubmit = async () => {
    if (!confirmPaymentAppointment?.appointmentId) {
      console.error("Invalid appointment data - missing appointmentId");
      setIsConfirmModalOpen(false);
      setConfirmPaymentAppointment(null);
      return;
    }

    try {
      setLoading(true);

      let paymentMethod;
      if (confirmPaymentAppointment.paymentType === "CASH") {
        paymentMethod = "WALLET";
      } else {
        paymentMethod = "UPI";
      }

      const paymentPayload = {
        paymentId: null,
        appointmentId: confirmPaymentAppointment.appointmentId,
        userId: confirmPaymentAppointment.userId,
        amount: confirmPaymentAppointment.consultationFee || 0,
        paymentStatus: "SUCCESS",
        transactionId: "txn_" + Date.now(),
        paymentMethod: paymentMethod,
        remarks: confirmPaymentAppointment.paymentType === "CASH"
          ? "Cash payment at reception"
          : "Online payment confirmed",
        timestamp: new Date().toISOString()
      };

      const paymentResponse = await submitPayment(paymentPayload);

      if (paymentResponse) {
        const confirmResponse = await confirmAppointment(confirmPaymentAppointment.appointmentId);

        if (confirmResponse) {
          setAlert({
            visible: true,
            message: 'Appointment confirmed successfully!',
            type: 'success'
          });
          setTimeout(() => {
            setAlert(prev => ({ ...prev, visible: false }));
          }, 2500);
          loadAppointments();
        } else {
          setAlert({
            visible: true,
            message: 'Payment done, but appointment confirmation failed',
            type: 'Failed'
          });
          setTimeout(() => {
            setAlert(prev => ({ ...prev, visible: false }));
          }, 2500);
        }
      } else {
        setAlert({
          visible: true,
          message: 'Payment failed',
          type: 'Failed'
        });
        setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 2500);
      }
    } catch (error) {
      console.error("Error during confirmation process:", error);

      let errorMessage = 'Something went wrong during confirmation';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setAlert({
        visible: true,
        message: errorMessage,
        type: "error"
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
    } finally {
      setLoading(false);
      setIsConfirmModalOpen(false);
      setConfirmPaymentAppointment(null);
    }
  };

  const handleViewPrescription = (appointment) => {
    router.push(
      `/pages/Profile/PrescriptionPage?appointmentId=${appointment.appointmentId}&userId=${appointment.userId}&userName=${encodeURIComponent(appointment.userName || '')}`
    );
  };

  // Clear filters function
  const handleClearFilters = () => {
    const todayDate = getTodayDate();

    setTempStatus('all');
    setTempStartDate(todayDate);
    setTempEndDate(todayDate); // Reset end date to today

    setSelectedStatus('all');
    setStartDate(todayDate);
    setEndDate(todayDate); // Reset end date to today

    localStorage.setItem('appointmentStatus', 'all');
    localStorage.setItem('appointmentStartDate', todayDate);
    localStorage.setItem('appointmentEndDate', todayDate); // Save today's date
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';

    return new Date(`1970-01-01T${timeString}`)
      .toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
  };

  // Get current appointments for pagination
  const indexOfLastAppointment = (currentPage + 1) * appointmentsPerPage;
  const indexOfFirstAppointment = currentPage * appointmentsPerPage;
  const currentAppointments = appointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
  const pageCount = Math.ceil(appointments.length / appointmentsPerPage);

  if (!hasMounted) {
    return <LoadingComman />;
  }

  return (
    <div className="appointments-container">
      <AlertMsg
        visible={alert.visible}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
      />

      {/* Review Modal - NEW */}
      {isReviewModalOpen && (
        <div className="screen">
          <div className="screen-container review-popup">
            <h2>Add Your Review</h2>
            <button className="modal-close-btn" onClick={closeReviewModal} aria-label="Close">&times;</button>

            {selectedDoctorForReview && (
              <div className="review-doctor-info">
                <div className="review-doctor-header">
                  <img
                    src={selectedDoctorForReview.userProfileUrl || "/images/default.jpg"}
                    alt={`Dr. ${selectedDoctorForReview.doctorName}`}
                    className="review-doctor-image"
                  />
                  <div className="review-doctor-details">
                    <h3>Dr. {selectedDoctorForReview.doctorName}</h3>
                    <p className="review-doctor-specialization">
                      {selectedDoctorForReview.primarySpecializationName || "General Consultation"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form className="review-form" onSubmit={handleSubmitReview}>
              <div className="form-group">
                <label>Your Rating <span style={{ color: 'red' }}>*</span></label>
                <div className="rating-input">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`star ${star <= reviewData.ratings ? "filled" : ""}`}
                      onClick={() => handleRatingChange(star)}
                    >
                      ★
                    </span>
                  ))}
                </div>
                {reviewFormErrors.ratings && (
                  <span className="error-message">{reviewFormErrors.ratings}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reviews">Your Review <span style={{ color: 'red' }}>*</span></label>
                <textarea
                  id="reviews"
                  name="reviews"
                  className="form-textarea"
                  value={reviewData.reviews}
                  onChange={handleReviewInputChange}
                  placeholder="Share your experience with this doctor..."
                  rows={5}
                />
                {reviewFormErrors.reviews && (
                  <span className="error-message">{reviewFormErrors.reviews}</span>
                )}
              </div>

              <div className="review-popup-btns">
                <button
                  type="button"
                  className="cancel btn"
                  onClick={closeReviewModal}
                  disabled={submittingReview}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit btn"
                  disabled={submittingReview}
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </div>

              {reviewFormErrors.submit && (
                <div className="error-message">{reviewFormErrors.submit}</div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Cancellation Modal */}
      {isDeleteModalOpen && (
        <div className="screen">
          <div className="screen-container delete-popup">
            <h2>Confirm Cancellation</h2>
            <button className="modal-close-btn" onClick={closeDeleteModal} aria-label="Close">&times;</button>

            <p className="dlt-content">
              Are you sure you want to cancel this appointment?
            </p>

            <div className="cancel-reason-input">
              <label htmlFor="cancelReason">Cancellation Reason
                <span style={{ color: 'red' }}>*</span>
              </label>
              <textarea
                id="cancelReason"
                value={cancelReason}
                onChange={(e) => {
                  setCancelReason(e.target.value);
                  setIsReasonRequired(false);
                }}
                placeholder="Please specify the reason for cancellation"
                rows={1}
                maxLength={50}
                required
              />
              {isReasonRequired && (
                <p className="error-message">Please provide a cancellation reason</p>
              )}
            </div>

            <div className="delete-popup-btns">
              <button
                className="cancel btn"
                onClick={closeDeleteModal}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleCancelAppointment}
                className="delete btn"
                disabled={loading}
              >
                {loading ? "Processing..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="screen">
          <div className="screen-container confirm-popup">
            <h2>Confirm Payment</h2>
            <button className="modal-close-btn" onClick={() => setIsConfirmModalOpen(false)} aria-label="Close">&times;</button>

            <p>
              Are you sure you want to confirm this appointment with payment of ₹
              {confirmPaymentAppointment?.consultationFee}?
            </p>

            <div className="confirm-popup-btns">
              <button
                className="cancel btn"
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmPaymentSubmit}
                className="confirm btn"
                disabled={loading}
              >
                {loading ? "Processing..." : "Confirm Payment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && <LoadingComman />}

      <div className="filters-container">
        <div className="filter-group">
          <label htmlFor="status-filter">Status:</label>
          <select
            id="status-filter"
            value={tempStatus}
            onChange={(e) => setTempStatus(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          >
            <option value="all">All</option>
            <option value="AVAILABLE">Available</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="FAILED_PAYMENT">Failed Payment</option>
            <option value="PROCESS_REFUND">Processing Refund</option>
            <option value="REFUND_COMPLETED">Refund Completed</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="filter-group date-range">
          <label>Date range:</label>
          <input
            type="date"
            value={tempStartDate}
            onChange={(e) => {
              const value = e.target.value;

              setTempStartDate(value);

              // If end date exists and is before new start date, update end date to match start date
              if (tempEndDate && tempEndDate < value) {
                setTempEndDate(value);
                localStorage.setItem('appointmentEndDate', value);
              }

              localStorage.setItem('appointmentStartDate', value);
            }}
            disabled={loading}
          />
          <span>to</span>
          <input
            type="date"
            value={tempEndDate}
            min={tempStartDate || getTodayDate()} // Ensure min date is set
            onChange={(e) => {
              setTempEndDate(e.target.value);
              localStorage.setItem('appointmentEndDate', e.target.value);
            }}
            disabled={loading}
          />
        </div>

        <button
          className="search-btn"
          onClick={handleSearch}
          disabled={loading}
        >
          Search
        </button>

        <button
          className="clear-filters-btn"
          onClick={handleClearFilters}
          disabled={loading}
        >
          Clear
        </button>
      </div>

      {appointments.length === 0 && !loading ? (
        <div className="no-appointments">
          <FaCalendarAlt className="calendar-icon" />
          <p>No appointments found.</p>
        </div>
      ) : (
        <>
          <div className="appointments-list admin-style">
            {currentAppointments.map((appointment) => {
              const hasPrescription = prescriptions[appointment.appointmentId];
              const canAddReview = appointment.status === 'COMPLETED';

              return (
                <div key={appointment.appointmentId} className="appointment-card">
                  {/* Header */}
                  <div className="card-header">
                    <div className="doctor">
                      <div className="avatar">
                        {appointment.doctorName
                          ?.split(' ')
                          .map(n => n[0])
                          .join('')
                          .toUpperCase()}
                      </div>

                      <div>
                        <h3>{appointment.doctorName}</h3>
                      </div>
                    </div>

                    <div className="status-container">
                      {/* Main Status */}
                      <span className={`status-pill ${getStatusClass(appointment.status)}`}>
                        {getStatusDisplay(appointment.status)}
                      </span>

                      {/* Refund Status Below */}
                      {appointment.refundStatus === 'PROCESS_REFUND' || appointment.refundStatus === 'REFUND_COMPLETED' ? (
                        <span className={`refund-pill ${appointment.refundStatus === 'REFUND_COMPLETED' ? 'refund-completed' : 'refund-processing'}`}>
                          {getStatusDisplay(appointment.refundStatus)}
                        </span>
                      ) : null}
                    </div>

                  </div>

                  {/* Divider */}
                  <hr />

                  {/* Body */}
                  <div className="card-body">
                    <div className="row">
                      <FaCalendarAlt />
                      <span>
                        <strong>Date</strong><br />
                        {formatDate(appointment.appointmentDate)}
                      </span>
                    </div>

                    <div className="row">
                      <FaClock />
                      <span>
                        <strong>Time Slot</strong><br />
                        {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                      </span>
                    </div>

                    <div className="row">
                      <FaRupeeSign />
                      <span>
                        <strong>Consultation Fees: </strong><br />
                        {appointment.consultationFee || 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="card-footer">
                    {canAddReview && (
                      <button
                        className="btn add-review"
                        onClick={() => openReviewModal(appointment)}
                      >
                        <FaStar style={{ marginRight: '8px' }} />
                        Add Review
                      </button>
                    )}

                    {appointment.status === 'CONFIRMED' && !hasPrescription && (
                      <button
                        className="btn cancel"
                        onClick={() => openDeleteModal(appointment.appointmentId)}
                      >
                        Cancel appointment
                      </button>
                    )}

                    {(appointment.status === 'CONFIRMED' || appointment.status === 'COMPLETED') && hasPrescription && (
                      <button
                        className="btn view-prescription"
                        onClick={() => handleViewPrescription(appointment)}
                      >
                        <AiOutlineFileSearch style={{ marginRight: '8px' }} />
                        View Prescription
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {pageCount > 1 && (
            <Pagination
              currentPage={currentPage}
              pageCount={pageCount}
              setCurrentPage={setCurrentPage}
              disabled={loading}
            />
          )}
        </>
      )}
    </div>
  );
}

export default Appointments;