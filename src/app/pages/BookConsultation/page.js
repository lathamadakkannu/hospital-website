"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "./Bookconsultation.scss";
import {
  getDoctorsBySpecialization,
  reserveAppointment,
  getDoctorById,
  fetchAvailableDoctorSlots,
  getUserById,
  updateSlotActiveStatus,
  submitPayment,
  confirmAppointment,
} from "../../services/api";
import { useSelector } from "react-redux";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import LoadingComman from "@/app/components/LoadingComman/LoadingComman";
import { ImVideoCamera } from "react-icons/im";
import { PiHospitalThin } from "react-icons/pi";
import AlertMsg from "@/app/components/AlertMsg/AlertMsg";

// Utility function to get day of week
const getDayOfWeek = (dateString) => {
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const date = new Date(dateString);
  return days[date.getDay()];
};

function BookConsultation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userId = useSelector((state) => state.auth.user?.userId || 0);

  const [showBackConfirmation, setShowBackConfirmation] = useState({
    visible: false,
    action: null,
    message: "",
    title: ""
  });

  const [availableDates, setAvailableDates] = useState([]);
  const [loadingDates, setLoadingDates] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [isSpecificDoctorView, setIsSpecificDoctorView] = useState(false);
  const [loadingComman, setLoadingComman] = useState(false);
  const [showDoctorLeftArrow, setShowDoctorLeftArrow] = useState(false);
  const [showDoctorRightArrow, setShowDoctorRightArrow] = useState(true);

  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState(null);
  const [daysAfterShow, setDaysAfterShow] = useState(7);
  const [availableAppointmentTypes, setAvailableAppointmentTypes] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const slotsPerPage = 20;

  const totalPages = Math.ceil(timeSlots.length / slotsPerPage);
  const indexOfLastSlot = currentPage * slotsPerPage;
  const indexOfFirstSlot = indexOfLastSlot - slotsPerPage;
  const paginatedSlots = timeSlots.slice(indexOfFirstSlot, indexOfLastSlot);

  const [alert, setAlert] = useState({ visible: false, message: '', type: '' });
  const [timerExpired, setTimerExpired] = useState(false);


  const [formData, setFormData] = useState({
    appointmentId: null,
    userId: userId,
    doctorId: 0,
    appointmentDate: "",
    slotId: 0,
    consultationFee: 0,
    reason: "",
    notes: "",
    appointmentType: "",
    paymentType: "",
  });

  const [errors, setErrors] = useState({});
  const doctorsContainerRef = useRef(null);
  const [userData, setUserData] = useState(null);
  const isNavigatingForwardRef = useRef(false);
  const timerIntervalRef = useRef(null);

  const formatDateForAPI = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getTodayDate = () => {
    const today = new Date();
    return formatDateForAPI(today.toISOString());
  };

  const isSlotAvailableByOpenTime = (appointmentDate, slotStartTime) => {
    if (!selectedDoctorDetails?.slotOpenTime) {
      return true;
    }

    const selectedDate = new Date(appointmentDate);
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    const [slotHours, slotMinutes] = slotStartTime.split(':').map(Number);
    const [openHours, openMinutes] = selectedDoctorDetails.slotOpenTime.split(':').map(Number);

    if (slotHours < openHours || (slotHours === openHours && slotMinutes < openMinutes)) {
      return false;
    }

    if (selectedDate.getTime() === todayDate.getTime()) {
      const now = new Date();
      const openTime = new Date();
      openTime.setHours(openHours, openMinutes, 0, 0);

      if (now < openTime) {
        return false;
      }
    }

    return true;
  };


  const [timerActive, setTimerActive] = useState(false);
  const cleanupTimer = useRef(null);

  useEffect(() => {
    if (step !== 2 || !timerActive) return;

    let expired = false;

    const enforceTimer = () => {
      if (expired) return;

      const savedTimer = sessionStorage.getItem('appointmentTimer');
      if (!savedTimer) {
        expired = true;
        performHardRedirect();
        return;
      }

      try {
        const timerData = JSON.parse(savedTimer);
        if (Date.now() >= timerData.endTime) {
          expired = true;
          sessionStorage.removeItem('appointmentTimer');
          performHardRedirect();
        }
      } catch {
        expired = true;
        sessionStorage.removeItem('appointmentTimer');
        performHardRedirect();
      }
    };


    const performHardRedirect = () => {
      setAlert({
        visible: true,
        message: ' Slot expired! Redirecting to Doctors...',
        type: 'error'
      });

      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 7000);

      setTimeout(() => {
        window.location.replace('/pages/Doctors');
      }, 2200);
    };


    enforceTimer();
    const interval = setInterval(enforceTimer, 500);

    cleanupTimer.current = () => clearInterval(interval);

    return () => {
      if (cleanupTimer.current) cleanupTimer.current();
    };
  }, [step, timerActive]);


  useEffect(() => {
    if (isAuthenticated === false) {
      router.push(`/components/Login`);
    }
    setAuthChecked(true);
  }, [isAuthenticated, router]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }, [step]);

  const checkDoctorScrollPosition = () => {
    if (doctorsContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = doctorsContainerRef.current;
      setShowDoctorLeftArrow(scrollLeft > 0);
      setShowDoctorRightArrow(scrollLeft < scrollWidth - clientWidth);
    }
  };

  useEffect(() => {
    const container = doctorsContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkDoctorScrollPosition);
      checkDoctorScrollPosition();
      return () => {
        container.removeEventListener("scroll", checkDoctorScrollPosition);
      };
    }
  }, [doctors]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (userId) {
        try {
          const user = await getUserById(userId);
          setUserData(user);
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
    };

    if (isAuthenticated && userId) {
      fetchUserData();
    }
  }, [userId, isAuthenticated]);

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      if (formData.doctorId > 0 && !isSpecificDoctorView) {
        try {
          const doctorDetails = await getDoctorById(formData.doctorId);
          setSelectedDoctorDetails(doctorDetails);
          setAvailableAppointmentTypes(doctorDetails.appointmentTypes || []);

          if (doctorDetails.daysAfterShow !== null && doctorDetails.daysAfterShow !== undefined) {
            setDaysAfterShow(doctorDetails.daysAfterShow);
          } else {
            setDaysAfterShow(7);
          }

          setFormData((prev) => ({
            ...prev,
            appointmentDate: "",
            slotId: 0,
            appointmentType: "",
            paymentType: "",
          }));
        } catch (error) {
          console.error("Failed to fetch doctor details:", error);
        }
      } else if (formData.doctorId === 0) {
        setSelectedDoctorDetails(null);
        setAvailableAppointmentTypes([]);
        setDaysAfterShow(7);
      }
    };

    fetchDoctorDetails();
  }, [formData.doctorId, isSpecificDoctorView]);

  useEffect(() => {
    const doctorIdFromUrl = searchParams.get("doctorId");
    const fetchData = async () => {
      setLoadingComman(true);
      try {
        if (doctorIdFromUrl) {
          const doctor = await getDoctorById(doctorIdFromUrl);
          if (doctor) {
            setDoctors([doctor]);
            setIsSpecificDoctorView(true);
            setSelectedDoctorDetails(doctor);
            setAvailableAppointmentTypes(doctor.appointmentTypes || []);
            setFormData((prev) => ({
              ...prev,
              doctorId: doctor.doctorId,
              consultationFee: doctor.consultationFee || 0,
              paymentType: "",
            }));

            if (doctor.daysAfterShow !== null && doctor.daysAfterShow !== undefined) {
              setDaysAfterShow(doctor.daysAfterShow);
            } else {
              setDaysAfterShow(7);
            }
          }
        } else {
          const doctorsData = await getDoctorsBySpecialization();
          setDoctors(doctorsData);
          setIsSpecificDoctorView(false);
          setDaysAfterShow(7);
          setSelectedDoctorDetails(null);
          setAvailableAppointmentTypes([]);
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        setLoadingComman(false);
      }
    };

    if (isAuthenticated) {
      fetchData();
    }
  }, [searchParams, isAuthenticated]);

  const formatTime12Hour = (time24) => {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  useEffect(() => {
    const fetchTimeSlots = async () => {
      if (formData.doctorId && formData.appointmentDate) {
        try {
          const formattedDate = formatDateForAPI(formData.appointmentDate);
          const dayOfWeek = getDayOfWeek(formattedDate);
          const slots = await fetchAvailableDoctorSlots(
            formData.doctorId,
            formattedDate,
            dayOfWeek
          );

          const now = new Date();
          const today = getTodayDate();
          const isToday = formattedDate === today;
          const currentHour = now.getHours();
          const currentMinutes = now.getMinutes();

          const formattedSlots = (slots || []).map((slot) => {
            const [startHour, startMinute] = slot.startTime
              .split(":")
              .map(Number);
            const isPastSlot =
              isToday &&
              (startHour < currentHour ||
                (startHour === currentHour && startMinute < currentMinutes));

            const isOpenTimeAvailable = isSlotAvailableByOpenTime(formattedDate, slot.startTime);

            return {
              ...slot,
              slotId: slot.slotId,
              isPast: isPastSlot,
              isBooked: slot.isBooked ? true : false,
              isOpenTimeAvailable: isOpenTimeAvailable,
              activeStatus: slot.activeStatus !== false,
              displayTime: `${formatTime12Hour(
                slot.startTime
              )} - ${formatTime12Hour(slot.endTime)}`,
            };
          });

          // Sort slots by time
          formattedSlots.sort((a, b) => {
            return a.startTime.localeCompare(b.startTime);
          });

          setTimeSlots(formattedSlots);
        } catch (error) {
          console.error("Error fetching time slots:", error);
          setTimeSlots([]);
        }
      }
    };
    fetchTimeSlots();
  }, [formData.doctorId, formData.appointmentDate]);

  const getSlotOpenTimeMessage = () => {
    if (!selectedDoctorDetails?.slotOpenTime || !formData.appointmentDate) {
      return null;
    }

    const selectedDate = new Date(formData.appointmentDate);
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    const isToday = selectedDate.getTime() === todayDate.getTime();
    const openTimeFormatted = formatTime12Hour(selectedDoctorDetails.slotOpenTime);

    if (isToday) {
      const [openHours, openMinutes] = selectedDoctorDetails.slotOpenTime.split(':').map(Number);
      const now = new Date();
      const openTime = new Date();
      openTime.setHours(openHours, openMinutes, 0, 0);

      if (now < openTime) {
        return {
          type: 'warning',
          message: `⏰ Slots will open at ${openTimeFormatted} for today's appointments`
        };
      }
    }

    return {
      type: 'info',
      message: `ℹ️ Available time slots start from ${openTimeFormatted} onwards`
    };
  };

  const renderSlotMessage = () => {
    const slotMessage = getSlotOpenTimeMessage();
    if (slotMessage) {
      return (
        <div className={slotMessage.type === 'warning' ? 'slot-open-alert' : 'slot-info-message'}>
          {slotMessage.message}
        </div>
      );
    }
    return null;
  };

  useEffect(() => {
    if (formData.slotId) {
      const selectedSlot = timeSlots.find(
        (slot) => slot.slotId === formData.slotId
      );
      if (selectedSlot?.isBooked) {
        setFormData((prev) => ({ ...prev, slotId: null }));
      }
    }
  }, [timeSlots, formData.slotId]);

  // Fetch available dates
  useEffect(() => {
    const fetchAvailableDates = async () => {
      if (formData.doctorId) {
        setLoadingDates(true);
        try {
          const today = new Date();
          const dates = [];
          const totalDaysToShow = 7;
          const enabledDays = daysAfterShow;

          const availableDaysOfWeek = selectedDoctorDetails?.doctorAvailability
            ?.filter(avail => avail.activeStatus === true)
            ?.map(avail => avail.dayOfWeek) || [];

          for (let i = 0; i < totalDaysToShow; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);

            const isWithinBookingWindow = i < enabledDays;

            const dayOfWeek = getDayOfWeek(formatDateForAPI(date.toISOString()));

            const isDoctorAvailableOnDay = availableDaysOfWeek.includes(dayOfWeek);

            const isAvailable = isWithinBookingWindow && isDoctorAvailableOnDay;

            dates.push({
              date: formatDateForAPI(date.toISOString()),
              day: date.toLocaleDateString("en-US", { weekday: "short" }),
              dateNum: date.getDate(),
              month: date.toLocaleDateString("en-US", { month: "short" }),
              monthFull: date.toLocaleDateString("en-US", { month: "long" }),
              year: date.getFullYear(),
              available: isAvailable,
              dayOfWeek: dayOfWeek,
            });
          }

          setAvailableDates(dates);
        } catch (error) {
          console.error("Error fetching available dates:", error);
        } finally {
          setLoadingDates(false);
        }
      }
    };

    fetchAvailableDates();
  }, [formData.doctorId, daysAfterShow, selectedDoctorDetails?.doctorAvailability]);

  const handleDateSelect = (date) => {
    setFormData((prev) => ({
      ...prev,
      appointmentDate: date,
      slotId: 0,
    }));
    clearErrors(['appointmentDate', 'slotId']);
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.doctorId) newErrors.doctorId = "Please select a doctor";
    if (!formData.appointmentType) newErrors.appointmentType = "Please select appointment type";
    if (!formData.paymentType) newErrors.paymentType = "Please select payment type";
    if (!formData.appointmentDate)
      newErrors.appointmentDate = "Please select a date";
    const selectedSlot = timeSlots.find(
      (slot) => slot.slotId === formData.slotId
    );
    if (!formData.slotId || !selectedSlot || selectedSlot.isBooked) {
      newErrors.slotId = "Please select an available time slot";
    }
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setAlert({
        visible: true,
        message: 'Please fill in all required fields for appointment booking',
        type: 'error'
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 3000);
    }

    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.reason.trim()) newErrors.reason = "Please enter your reason";
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setAlert({
        visible: true,
        message: 'Please fill in all required fields for appointment booking',
        type: 'error'
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 3000);
    }

    return Object.keys(newErrors).length === 0;
  };

  const clearError = (fieldName) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  };

  const handleNext = async () => {
    if (step === 1) {
      if (validateStep1()) {
        try {
          setLoadingComman(true);

          if (formData.slotId) {
            const formattedDate = formatDateForAPI(formData.appointmentDate);
            const updateResult = await updateSlotActiveStatus(
              formData.slotId,
              false,
              formattedDate
            );

            if (updateResult) {
              console.log(`Slot ${formData.slotId} status updated to inactive`);

              const timerData = {
                endTime: Date.now() + 120000,
                doctorId: formData.doctorId,
                slotId: formData.slotId,
                appointmentDate: formattedDate,

              };
              sessionStorage.setItem('appointmentTimer', JSON.stringify(timerData));

              setTimerActive(true);
              setStep(2);

              setTimeSlots(prev => prev.map(slot =>
                slot.slotId === formData.slotId
                  ? { ...slot, activeStatus: false }
                  : slot
              ));
            }
          } else {
            setStep(2);
          }

        } catch (error) {
          console.error("Error updating slot status:", error);
          setAlert({
            visible: true,
            message: 'Failed to reserve time slot. Please try again.',
            type: 'error'
          });
          setTimeout(() => {
            setAlert(prev => ({ ...prev, visible: false }));
          }, 3000);
        } finally {
          setLoadingComman(false);
        }
      }
    } else if (step === 2 && validateStep2()) {
      await handleSubmit();
    }
  };

  useEffect(() => {
    if (step !== 2 || !timerActive) return;

    const blockNavigation = (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    const beforeUnloadHandler = (e) => {
      const savedTimer = sessionStorage.getItem('appointmentTimer');
      if (savedTimer) {
        e.preventDefault();
        return 'Slot will be released. Stay to complete booking.';
      }
    };

    window.addEventListener('popstate', blockNavigation);
    window.addEventListener('beforeunload', beforeUnloadHandler);

    window.history.pushState({ timerActive: true }, '');

    return () => {
      window.removeEventListener('popstate', blockNavigation);
      window.removeEventListener('beforeunload', beforeUnloadHandler);
    };
  }, [step, timerActive]);


  // const handleSubmit = async () => {
  //   try {
  //     setLoadingComman(true);

  //     sessionStorage.removeItem('appointmentTimer');
  //     setTimerActive(false);

  //     const formattedDate = formatDateForAPI(formData.appointmentDate);
  //     console.log("Submitting appointment with date:", formattedDate);

  //     const appointmentData = {
  //       appointmentId: null,
  //       doctorId: formData.doctorId,
  //       appointmentDate: formattedDate,
  //       slotId: formData.slotId,
  //       reason: formData.reason,
  //       notes: formData.notes,
  //       userId: formData.userId,
  //       appointmentType: formData.appointmentType,
  //       paymentType: formData.paymentType,
  //     };

  //     const reservationResponse = await reserveAppointment(appointmentData);

  //     if (!reservationResponse?.appointmentId) {
  //       throw new Error("Failed to get appointment ID from reservation");
  //     }

  //     console.log("Appointment reserved successfully:", reservationResponse);

  //     let paymentMethod;
  //     if (formData.paymentType === "CASH") {
  //       paymentMethod = "WALLET"; 
  //     } else {
  //       paymentMethod = "UPI"; 
  //     }

  //     const paymentPayload = {
  //       paymentId: null,
  //       appointmentId: reservationResponse.appointmentId,
  //       userId: formData.userId,
  //       amount: formData.consultationFee || 0,
  //       paymentStatus: "SUCCESS",
  //       transactionId: "txn_" + Date.now(),
  //       paymentMethod: paymentMethod,
  //       remarks: formData.paymentType === "CASH" 
  //         ? "Cash payment at reception" 
  //         : "Online payment confirmed",
  //       timestamp: new Date().toISOString(),
  //     };

  //     console.log("Submitting payment:", paymentPayload);
  //     const paymentResponse = await submitPayment(paymentPayload);

  //     if (!paymentResponse?.paymentId) {
  //       throw new Error("Payment submission failed");
  //     }

  //     console.log("Payment submitted successfully:", paymentResponse);


  //     const confirmResponse = await confirmAppointment(
  //       reservationResponse.appointmentId
  //     );

  //     if (!confirmResponse) {
  //       throw new Error("Failed to confirm appointment");
  //     }

  //     console.log("Appointment confirmed successfully:", confirmResponse);
  //     setAlert({
  //       visible: true,
  //       message: 'Appointment booked and confirmed successfully!',
  //       type: 'success'
  //     });

  //     setTimeout(() => {
  //       setAlert(prev => ({ ...prev, visible: false }));
  //     }, 2500);

  //     sessionStorage.setItem(
  //       "bookingData",
  //       JSON.stringify({
  //         ...formData,
  //         appointmentDate: formattedDate,
  //       })
  //     );

  //     setTimeout(() => {
  //       router.push("/");
  //     }, 1500);

  //   } catch (error) {
  //     console.error("Error submitting appointment:", error);

  //     let errorMessage = 'Failed to book appointment. Please try again.';

  //     if (error.response?.data?.message) {
  //       errorMessage = error.response.data.message;
  //     } else if (error.message) {
  //       errorMessage = error.message;
  //     }

  //     setAlert({
  //       visible: true,
  //       message: errorMessage,
  //       type: 'error'
  //     });

  //     setTimeout(() => {
  //       setAlert(prev => ({ ...prev, visible: false }));
  //     }, 2500);

  //     if (formData.slotId) {
  //       try {
  //         await updateSlotActiveStatus(formData.slotId, true);
  //         setTimeSlots(prevSlots =>
  //           prevSlots.map(slot =>
  //             slot.slotId === formData.slotId
  //               ? { ...slot, isBooked: false, activeStatus: true }
  //               : slot
  //           )
  //         );
  //       } catch (revertError) {
  //         console.error("Failed to revert slot status:", revertError);
  //       }
  //     }
  //   } finally {
  //     setLoadingComman(false);
  //   }
  // };


  const handleSubmit = async () => {
    let reservationResponse = null;

    try {
      setLoadingComman(true);
      sessionStorage.removeItem("appointmentTimer");
      setTimerActive(false);

      const formattedDate = formatDateForAPI(formData.appointmentDate);

      const appointmentData = {
        appointmentId: null,
        doctorId: formData.doctorId,
        appointmentDate: formattedDate,
        slotId: formData.slotId,
        reason: formData.reason,
        notes: formData.notes,
        userId: formData.userId,
        appointmentType: formData.appointmentType,
        paymentType: formData.paymentType,
      };

      try {
        reservationResponse = await reserveAppointment(appointmentData);
      } catch (err) {
        if (err.response?.status === 409) {
          throw err;
        }
        throw new Error("This slot is already Registered for the selected date.\nTry with different one");
      }

      if (!reservationResponse?.appointmentId) {
        throw new Error("This slot is already Registered for the selected date.\nTry with different one");
      }

      const paymentMethod =
        formData.paymentType === "CASH" ? "WALLET" : "UPI";

      const paymentPayload = {
        paymentId: null,
        appointmentId: reservationResponse.appointmentId,
        userId: formData.userId,
        amount: formData.consultationFee || 0,
        paymentStatus: "SUCCESS",
        transactionId: "txn_" + Date.now(),
        paymentMethod,
        remarks:
          formData.paymentType === "CASH"
            ? "Cash payment at reception"
            : "Online payment confirmed",
        timestamp: new Date().toISOString(),
      };

      const paymentResponse = await submitPayment(paymentPayload);

      if (!paymentResponse?.paymentId) {
        throw new Error("Payment submission failed");
      }

      const confirmResponse = await confirmAppointment(
        reservationResponse.appointmentId
      );

      if (!confirmResponse) {
        throw new Error("Failed to confirm appointment");
      }

      setAlert({
        visible: true,
        message: "Appointment booked and confirmed successfully!",
        type: "success",
      });

      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
        router.push("/");
      }, 2000);

      sessionStorage.setItem(
        "bookingData",
        JSON.stringify({ ...formData, appointmentDate: formattedDate })
      );

    } catch (error) {
      console.error("Error submitting appointment:", error);

      if (error.response?.status === 409) {
        setAlert({
          visible: true,
          message:
            "This slot is already Registered for the selected date.\nTry with different one",
          type: "error",
        });

        setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 3000);

        return;
      }
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to book appointment. Please try again.";

      setAlert({
        visible: true,
        message: errorMessage,
        type: "error",
      });

      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 3000);

      // 🔁 revert slot
      if (formData.slotId) {
        try {
          await updateSlotActiveStatus(formData.slotId, true);
          setTimeSlots(prev =>
            prev.map(slot =>
              slot.slotId === formData.slotId
                ? { ...slot, isBooked: false, activeStatus: true }
                : slot
            )
          );
        } catch (e) {
          console.error("Failed to revert slot status:", e);
        }
      }
    } finally {
      setLoadingComman(false);
    }
  };


  const appointmentTypeOptions = [
    { value: "IN_PERSON_VISIT", label: "In-Person Visit" },
    { value: "VIDEO_CONSULTATION", label: "Video Consultation" }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: value,
      };

      if (name === "appointmentType" && value === "VIDEO_CONSULTATION") {
        newData.paymentType = "ONLINE";
      }

      return newData;
    });

    clearError(name);
  };

  const handleCancel = () => {
    setShowBackConfirmation({
      visible: true,
      title: "Cancel Appointment",
      message: step === 1
        ? "Are you sure you want to cancel? Any selected details will be lost."
        : "Are you sure you want to cancel? Your appointment will not be booked and your reserved slot will be released.",
      action: async () => {
        try {
          sessionStorage.removeItem('appointmentTimer');
          setTimerActive(false);

          if (formData.slotId && formData.appointmentDate) {
            const formattedDate = formatDateForAPI(formData.appointmentDate);
            await updateSlotActiveStatus(formData.slotId, true, formattedDate);

            setTimeSlots(prevSlots =>
              prevSlots.map(slot =>
                slot.slotId === formData.slotId ? { ...slot, activeStatus: true } : slot
              )
            );
          }

          setFormData({
            appointmentId: null,
            userId: userId,
            doctorId: 0,
            appointmentDate: "",
            slotId: 0,
            consultationFee: 0,
            reason: "",
            notes: "",
            appointmentType: "",
            paymentType: "",
          });

          setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
          router.push("/pages/Doctors");
        } catch (error) {
          console.error("Failed to release slot:", error);
          setAlert({
            visible: true,
            message: 'Failed to cancel appointment. Please try again.',
            type: 'error'
          });
          setTimeout(() => setAlert(prev => ({ ...prev, visible: false })), 3000);
          setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
        }
      }
    });
  };

  const scrollDoctors = (direction) => {
    if (doctorsContainerRef.current) {
      const scrollAmount = 300;
      if (direction === "left") {
        doctorsContainerRef.current.scrollBy({
          left: -scrollAmount,
          behavior: "smooth",
        });
      } else {
        doctorsContainerRef.current.scrollBy({
          left: scrollAmount,
          behavior: "smooth",
        });
      }
    }
  };

  const clearErrors = (fieldNames) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      if (Array.isArray(fieldNames)) {
        fieldNames.forEach(field => delete newErrors[field]);
      } else {
        delete newErrors[fieldNames];
      }
      return newErrors;
    });
  };

  const formatEnumLabel = (value) => {
    if (!value) return "";

    return value
      .toLowerCase()
      .split("_")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  useEffect(() => {
    let isMounted = true;

    const handleBrowserBack = (event) => {
      if (!isMounted) return;

      if (isNavigatingForwardRef.current) {
        isNavigatingForwardRef.current = false;
        return;
      }

      const savedTimer = sessionStorage.getItem('appointmentTimer');
      if (!savedTimer || step !== 2) return;

      const timerData = JSON.parse(savedTimer);
      const timeLeft = timerData.endTime - Date.now();

      if (timeLeft > 0) {
        setShowBackConfirmation({
          visible: true,
          title: "Leave Appointment Booking",
          message: "Going back will release your reserved slot. Are you sure you want to leave?",
          action: async () => {
            try {
              sessionStorage.removeItem('appointmentTimer');
              const formattedDate = formatDateForAPI(formData.appointmentDate);

              await updateSlotActiveStatus(formData.slotId, true, formattedDate);

              setTimeSlots(prevSlots =>
                prevSlots.map(slot =>
                  slot.slotId === formData.slotId ? { ...slot, activeStatus: true } : slot
                )
              );

              setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
              setStep(1);
              setFormData(prev => ({ ...prev, slotId: 0, reason: "", notes: "" }));

              router.back();
            } catch (error) {
              console.error("Failed to release slot:", error);
              setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
              setStep(1);
              router.back();
            }
          }
        });

        window.history.pushState(null, '', window.location.href);
        return false;
      }
    };

    window.addEventListener('popstate', handleBrowserBack);

    const handleBeforeUnload = (e) => {
      const savedTimer = sessionStorage.getItem('appointmentTimer');
      if (savedTimer && step === 2) {
        const timerData = JSON.parse(savedTimer);
        const timeLeft = timerData.endTime - Date.now();

        if (timeLeft > 0) {
          e.preventDefault();
          e.returnValue = "You have an active appointment reservation. Are you sure you want to leave?";
          return e.returnValue;
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    if (step === 2) {
      isNavigatingForwardRef.current = true;
      window.history.pushState({ hasTimer: true }, '');

      setTimeout(() => {
        isNavigatingForwardRef.current = false;
      }, 100);
    }

    return () => {
      isMounted = false;
      window.removeEventListener('popstate', handleBrowserBack);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [step, formData.slotId, formData.appointmentDate, router]);


  const handleBackToStep1 = () => {
    const savedTimer = sessionStorage.getItem('appointmentTimer');

    if (savedTimer) {
      const timerData = JSON.parse(savedTimer);
      const timeLeft = timerData.endTime - Date.now();

      if (timeLeft > 0) {
        setShowBackConfirmation({
          visible: true,
          title: "Go Back to Step 1",
          message: "Going back will release your reserved slot and you'll need to select a new time. Are you sure?",
          action: async () => {
            try {

              sessionStorage.removeItem('appointmentTimer');
              setTimerActive(false);

              if (formData.slotId && formData.appointmentDate) {
                const formattedDate = formatDateForAPI(formData.appointmentDate);
                await updateSlotActiveStatus(formData.slotId, true, formattedDate);

                setTimeSlots(prevSlots =>
                  prevSlots.map(slot =>
                    slot.slotId === formData.slotId ? { ...slot, activeStatus: true } : slot
                  )
                );
              }

              setFormData(prev => ({
                ...prev,
                slotId: 0,
                reason: "",
                notes: ""
              }));

              setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
              setStep(1);

            } catch (error) {
              console.error("Failed to release slot:", error);
              setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
              setStep(1);
            }
          }
        });
      } else {
        setStep(1);
      }
    } else {
      setStep(1);
    }
  };


  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (!timerExpired) {
        sessionStorage.removeItem('appointmentTimer');
      }
    };
  }, []);



  if (!authChecked) {
    return <LoadingComman />;
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleBack = () => {
    setShowBackConfirmation({
      visible: true,
      title: "Leave Appointment Booking",
      message: "Are you sure you want to leave? Any changes will be lost.",
      action: () => {
        setShowBackConfirmation({ visible: false, action: null, message: "", title: "" });
        router.push("/pages/Doctors");
      }
    });
  };

  const ConfirmationDialog = ({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = "Yes",
    cancelText = "No"
  }) => {
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
      if (isOpen) {
        setIsClosing(false);
      }
    }, [isOpen]);

    const handleConfirm = async () => {
      setIsClosing(true);
      await onConfirm();
    };

    const handleCancel = () => {
      setIsClosing(true);
      onCancel();
    };

    if (!isOpen || isClosing) return null;

    return (
      <div className="confirmation-overlay">
        <div className="confirmation-dialog">
          <h3 className="dialog-title">{title}</h3>
          <p className="dialog-message">{message}</p>
          <div className="dialog-actions">
            <button
              className="dialog-btn dialog-btn--cancel"
              onClick={handleCancel}
              disabled={isClosing}
            >
              {cancelText}
            </button>
            <button
              className="dialog-btn dialog-btn--confirm"
              onClick={handleConfirm}
              disabled={isClosing}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="consultation">
      <ConfirmationDialog
        isOpen={showBackConfirmation.visible}
        title={showBackConfirmation.title}
        message={showBackConfirmation.message}
        onConfirm={showBackConfirmation.action}
        onCancel={() => setShowBackConfirmation({
          visible: false,
          action: null,
          message: "",
          title: ""
        })}
        confirmText="Yes, Continue"
        cancelText="No, Stay"
      />

      <AlertMsg
        visible={alert.visible}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
      />

      {loadingComman && <LoadingComman />}
      {!loadingComman && (
        <>
          <div className="consultation">
            <div className="consultation__title-container">
              <h1 className="consultation__title h2">Book An Appointment</h1>
              <button
                onClick={step === 1 ? handleBack : handleBackToStep1}
                className="back-button"
              >
                ← Back to {step === 1 ? "Doctors" : "Appointment Details"}
              </button>
            </div>
          </div>

          <div className="consultation__progress">
            <div className={`progress-step ${step >= 1 ? "active" : ""}`}>
              1
            </div>
            <div className="progress-line"></div>
            <div className={`progress-step ${step >= 2 ? "active" : ""}`}>
              2
            </div>
          </div>

          {step === 1 && (
            <>
              <section className="consultation__section">
                <h2 className="consultation__subtitle h3">
                  {isSpecificDoctorView ? "Selected Doctor" : "Select Doctor"}
                </h2>
                {doctors.length === 0 ? (
                  <p className="no-data-message">No doctors available</p>
                ) : (
                  <div
                    className={`consultation__doctors-container ${isSpecificDoctorView ? "single-doctor" : ""
                      }`}
                  >
                    {!isSpecificDoctorView && (
                      <button
                        className="slider-arrow prev"
                        onClick={() => scrollDoctors("left")}
                        aria-label="Scroll doctors left"
                        disabled={!showDoctorLeftArrow}
                      >
                        <FaChevronLeft />
                      </button>
                    )}

                    <div
                      className="consultation__doctors"
                      ref={doctorsContainerRef}
                    >
                      {doctors.map((doctor) => (
                        <div key={doctor.doctorId} className="doctor-card-wrapper">
                          <label
                            className={`doctor-card ${formData.doctorId === doctor.doctorId ? "selected" : ""
                              }`}
                          >
                            {!isSpecificDoctorView && (
                              <input
                                type="radio"
                                name="doctorId"
                                value={doctor.doctorId}
                                onChange={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    doctorId: doctor.doctorId,
                                    consultationFee: doctor.consultationFee || 0,
                                  }));
                                  clearErrors(['doctorId', 'appointmentDate', 'slotId']);
                                }}
                                checked={formData.doctorId === doctor.doctorId}
                                className="visually-hidden"
                              />
                            )}

                            <div className="doctor-card-content">
                              <div className="doctor-image-column">
                                <img
                                  className="consultation-img"
                                  src={
                                    doctor.userProfileUrl ||
                                    "/images/ai-generative-portrait-of-confident-male-doctor-in-white-coat-and-stethoscope-standing-with-arms-crossed-and-looking-at-camera-photo.jpg"
                                  }
                                  alt={`Doctor ${doctor.doctorName}`}
                                />
                              </div>

                              <div className="doctor-info-column">
                                <h2 className="doctor-name">{doctor.doctorName}</h2>
                                <div className="doctor-details">
                                  <p className="doctor-Specializations">
                                    <strong>Specialization:</strong>{" "}
                                    {doctor.primarySpecializationName || "N/A"}
                                  </p>

                                  <p className="doctor-experience">
                                    <strong>Experience:</strong> {doctor.yearsOfExperience || 0}{" "}
                                    {doctor.yearsOfExperience === 1 ? "year" : "years"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>

                    {!isSpecificDoctorView && (
                      <button
                        className="slider-arrow next"
                        onClick={() => scrollDoctors("right")}
                        aria-label="Scroll doctors right"
                        disabled={!showDoctorRightArrow}
                      >
                        <FaChevronRight />
                      </button>
                    )}
                  </div>
                )}
                {errors.doctorId && (
                  <p className="error-message">{errors.doctorId}</p>
                )}

                {/* Appointment Details Section */}
                <h2 className="consultation__subtitle h3">
                  Appointment Details
                </h2>

                <div className="appointment-type-container">
                  <div className="appointment-type-options">
                    <h4 className="options-title">Appointment Type</h4>
                    <div className="options-grid">
                      {appointmentTypeOptions.map((option) => {
                        const isDisabled =
                          selectedDoctorDetails &&
                          (availableAppointmentTypes.length === 0 ||
                            !availableAppointmentTypes.includes(option.value));

                        return (
                          <label
                            key={option.value}
                            className={`appointment-type-option ${formData.appointmentType === option.value ? "selected" : ""
                              } ${isDisabled ? "disabled" : ""}`}
                          >
                            <input
                              type="radio"
                              name="appointmentType"
                              value={option.value}
                              checked={formData.appointmentType === option.value}
                              onChange={(e) => {
                                handleChange(e);
                                clearErrors("appointmentType");
                              }}
                              disabled={isDisabled}
                              className="visually-hidden"
                            />

                            <div className="option-content">
                              <span className="option-icon">
                                {option.value === "IN_PERSON_VISIT" && <PiHospitalThin />}
                                {option.value === "VIDEO_CONSULTATION" && <ImVideoCamera />}
                              </span>

                              <span className="option-label">{option.label}</span>

                              <span className="option-description">
                                {isDisabled ? (
                                  <span></span>
                                ) : (
                                  <>
                                    {option.value === "IN_PERSON_VISIT" && "Traditional clinic visit"}
                                    {option.value === "VIDEO_CONSULTATION" && "Secure video call with your doctor"}
                                  </>
                                )}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    {errors.appointmentType && (
                      <p className="error-message">{errors.appointmentType}</p>
                    )}
                  </div>

                  <div className="payment-type-options">
                    <h4 className="options-title">Payment Type</h4>

                    <div className="options-grid">
                      {[
                        {
                          value: "CASH",
                          label: "Cash Payment",
                          description: "Pay at clinic reception",
                          icon: "💵",
                          disabled: formData.appointmentType === "VIDEO_CONSULTATION",
                        },
                        {
                          value: "ONLINE",
                          label: "Online Payment",
                          description: "Secure online payment",
                          icon: "💳",
                          disabled: false,
                        },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`appointment-type-option 
          ${formData.paymentType === option.value ? "selected" : ""} 
          ${option.disabled ? "disabled" : ""}
        `}
                        >
                          <input
                            type="radio"
                            name="paymentType"
                            value={option.value}
                            checked={formData.paymentType === option.value}
                            onChange={(e) => {
                              if (!option.disabled) {
                                handleChange(e);
                                clearErrors("paymentType");
                              }
                            }}
                            disabled={option.disabled}
                            className="visually-hidden"
                          />

                          <div className="option-content">
                            <span className="option-icon">{option.icon}</span>

                            <span className="option-label">{option.label}</span>

                            <span className="option-description">
                              {!option.disabled && option.description}
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>

                    {errors.paymentType && (
                      <p className="error-message">{errors.paymentType}</p>
                    )}
                  </div>
                </div>

                <section className="all-section">
                  <h2 className="consultation__subtitle h3">Select Date</h2>
                  {!formData.doctorId ? (
                    <p className="no-data-message">
                      Please select a doctor first
                    </p>
                  ) : loadingDates ? (
                    <div className="date-loading">Loading available dates...</div>
                  ) : (
                    <div className="date-selection-container">
                      <div className="date-grid">
                        {availableDates.map((dateObj) => (
                          <div
                            key={dateObj.date}
                            className={`date-card ${formData.appointmentDate === dateObj.date
                              ? "selected"
                              : ""
                              } ${!dateObj.available ? "unavailable" : ""}`}
                            onClick={() =>
                              dateObj.available &&
                              handleDateSelect(dateObj.date)
                            }
                          >
                            <div className="date-day">{dateObj.day}</div>
                            <div className="date-num">{dateObj.dateNum}</div>
                            <div className="date-month">{dateObj.month}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {errors.appointmentDate && (
                    <p className="error-message">{errors.appointmentDate}</p>
                  )}
                </section>

                <section className="all-section">
                  <h2 className="consultation__subtitle h3">Select Time Slot</h2>

                  {renderSlotMessage()}

                  {(() => {
                    if (!selectedDoctorDetails?.slotOpenTime || !formData.appointmentDate) {
                      return null;
                    }

                    const selectedDate = new Date(formData.appointmentDate);
                    const todayDate = new Date();
                    todayDate.setHours(0, 0, 0, 0);
                    selectedDate.setHours(0, 0, 0, 0);

                    const isToday = selectedDate.getTime() === todayDate.getTime();
                    const [openHours, openMinutes] = selectedDoctorDetails.slotOpenTime.split(':').map(Number);
                    const openTime = new Date();
                    openTime.setHours(openHours, openMinutes, 0, 0);
                    const now = new Date();

                    const openTimeFormatted = formatTime12Hour(selectedDoctorDetails.slotOpenTime);

                    const hasNotYetOpenSlots = timeSlots.some(slot => !slot.isOpenTimeAvailable);

                    if (isToday && now < openTime && hasNotYetOpenSlots) {
                      return (
                        <div className="slot-open-alert">
                          ℹ️  Slots will open at {openTimeFormatted} for today's appointments. All slots before this time are not yet available.
                        </div>
                      );
                    }
                    else if (hasNotYetOpenSlots) {
                      return (
                        <div className="slot-info-message">
                          ℹ️ Time slots are available from {openTimeFormatted} onwards. Earlier slots are not available for booking.
                        </div>
                      );

                    }

                    return null;
                  })()}

                  {timeSlots.length === 0 ? (
                    <p className="no-data-message">
                      {formData.appointmentDate
                        ? "No available slots for this date"
                        : "Select a date to see available slots"}
                    </p>
                  ) : (
                    <div className="consultation__slots-container">
                      <div className="slot-container">
                        {paginatedSlots.map((slot) => {
                          const now = new Date();
                          const today = getTodayDate();
                          const isToday = formatDateForAPI(formData.appointmentDate) === today;
                          const isPastSlot = isToday && slot.isPast;
                          const isUrgent = slot.markAsUrgent === true;
                          const isBooked = slot.isBooked === true;
                          const isOpenTimeAvailable = slot.isOpenTimeAvailable !== false;

                          const isAvailable = !isPastSlot && !isBooked && !isUrgent && isOpenTimeAvailable;

                          return (
                            <label
                              key={slot.slotId}
                              className={`slot-btn 
                              ${formData.slotId === slot.slotId ? "selected" : ""} 
                              ${!isAvailable ? "disabled" : ""}
                              ${slot.activeStatus === false ? "disabled" : ""}
                              ${isBooked ? "booked" : ""}
                              ${isPastSlot ? "past" : ""}
                              ${!isOpenTimeAvailable ? "not-yet-open" : ""}`}
                              onDoubleClick={() => {
                                if (isAvailable && formData.slotId === slot.slotId) {
                                  setFormData((prev) => ({
                                    ...prev,
                                    slotId: null,
                                  }));
                                }
                              }}
                            >
                              <input
                                type="radio"
                                name="slotId"
                                value={slot.slotId}
                                checked={formData.slotId === slot.slotId}
                                onChange={() => {
                                  if (isAvailable && slot.activeStatus !== false) {
                                    setFormData((prev) => ({
                                      ...prev,
                                      slotId: slot.slotId,
                                    }));
                                    clearErrors('slotId');
                                  }
                                }}
                                disabled={!isAvailable || slot.activeStatus === false}
                                style={{ display: "none" }}
                              />
                              {slot.displayTime}
                            </label>
                          );
                        })}
                      </div>

                      {/* Pagination controls */}
                      <div className="slot-pagination">
                        <button
                          onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                          disabled={currentPage === 1}
                          className="pagination-button"
                        >
                          Previous
                        </button>
                        <span>Page {currentPage} of {totalPages}</span>
                        <button
                          onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="pagination-button"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}

                  {errors.slotId && <p className="error-message">{errors.slotId}</p>}
                </section>
              </section>
            </>
          )}

          {step === 2 && (
            <div className="patient__consultation__container">
              <div className="patient__consultation__content">
                <section className="patient__consultation__section">
                  <h2 className="consultation__subtitle">Patient Details</h2>

                  <div className="patient-info-card">
                    <div className="info-row">
                      <span className="info-label">Patient Name:</span>
                      <span className="info-value">
                        {userData?.firstName && userData?.lastName
                          ? `${userData.firstName} ${userData.lastName}`
                          : userData?.firstName || userData?.lastName || "None"}
                      </span>
                    </div>

                    <div className="info-row">
                      <span className="info-label">Phone:</span>
                      <span className="info-value">
                        {userData?.phone || "None"}
                      </span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Address:</span>
                      <span className="info-value">
                        {userData?.address || "None"}
                      </span>
                    </div>
                  </div>

                  <div className="patient-form">
                    <div className="form-group">
                      <label className="form-label">
                        Reason for Consultation <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        name="reason"
                        value={formData.reason}
                        onChange={handleChange}
                        placeholder="Enter your reason"
                        className={`form-input ${errors.reason ? "error" : ""}`}
                      />
                      {errors.reason && (
                        <p className="error-message">{errors.reason}</p>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Medical Notes (Optional)</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Previous medical conditions, allergies, etc."
                        rows={4}
                        className="form-textarea"
                      />
                    </div>
                  </div>
                </section>

                <aside className="patient__consultation__summary">
                  <h3 className="summary-title">Appointment Summary</h3>

                  <div className="summary-item">
                    <span className="summary-label">Doctor:</span>
                    <span className="summary-value">
                      {doctors.find((d) => d.doctorId === formData.doctorId)?.doctorName}
                    </span>
                  </div>

                  <div className="summary-item">
                    <span className="summary-label">Appointment Type:</span>
                    <span className="summary-value">{formatEnumLabel(formData.appointmentType)}</span>
                  </div>

                  <div className="summary-item">
                    <span className="summary-label">Payment Type:</span>
                    <span className="summary-value">{formatEnumLabel(formData.paymentType)}</span>
                  </div>

                  <div className="summary-item">
                    <span className="summary-label">Date:</span>
                    <span className="summary-value">
                      {formData.appointmentDate &&
                        new Date(formData.appointmentDate + "T00:00:00").toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="summary-item">
                    <span className="summary-label">Time:</span>
                    <span className="summary-value">
                      {formatTime12Hour(
                        timeSlots.find((s) => s.slotId === formData.slotId)?.startTime || ""
                      )}{" "}
                      -{" "}
                      {formatTime12Hour(
                        timeSlots.find((s) => s.slotId === formData.slotId)?.endTime || ""
                      )}
                    </span>
                  </div>

                  <div className="summary-fee">
                    <span className="fee-label">Consultation Fees:</span>
                    <span className="fee-value">₹{formData.consultationFee}.00</span>
                  </div>
                </aside>
              </div>
            </div>
          )}

          <div className="consultation__actions">
            <button
              type="button"
              className="action-btn back-btn"
              onClick={handleCancel}
              disabled={loadingComman}
            >
              Cancel
            </button>
            <button
              type="button"
              className="action-btn confirm-btn"
              onClick={handleNext}
              disabled={loadingComman}
            >
              {loadingComman
                ? "Processing..."
                : step === 1
                  ? "Continue"
                  : "Confirm Booking"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default BookConsultation;