import axios from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const multipartApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// Login function
export const loginUser = async (credentials) => {
  try {
    console.log(credentials);
    const response = await api.post('/api/public/v1/login', credentials);
    return response.data;
  } catch (error) {
    console.error('Login failed:', error);
    return null;
  }
};


// Signup //


export const createUser = async (userData) => {
  try {
    console.log(userData);
    const response = await api.post('/api/public/v1/user', userData);
    console.log("Raw API response:", response);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error.response?.data || error.message);
    console.log("API Error:", error.response?.data);
    throw error;
  }
};



// Countries //

export const getAllCountries = async () => {
  try {
    const response = await api.get('/api/public/v1/country');
    return response.data;
  } catch (error) {
    console.error('Error fetching countries:', error.response?.data || error.message);
    throw error;
  }
};

// States //

export const getAllStates = async () => {
  try {
    const response = await api.get('/api/public/v1/state');
    return response.data;
  } catch (error) {
    console.error('Error fetching states:', error.response?.data || error.message);
    throw error;
  }
};


// reserveAppointment  ///

export const reserveAppointment = async (appointmentData) => {
  try {
    console.log(appointmentData);
    const res = await api.post('/api/public/v1/appointment/reserve', appointmentData);
    return res.data;
  } catch (error) {
    console.error('Failed to reserve appointment:', error);
    return null;
  }
};

export const cancelAppointmentByPatient = async (id, reason) => {
  try {
    const res = await api.post(`/api/public/v1/appointment/cancel/${id}?cancelReason=${encodeURIComponent(reason)}`);
    return res.data;
  } catch (error) {
    console.error(`Failed to cancel appointment (patient) with ID ${id}:`, error);
    return null;
  }
};


export const fetchAppointments = async (filters = {}) => {
  try {
    const params = {};

    if (filters.doctorId && filters.doctorId !== 0) {
      params.doctorId = filters.doctorId;
    }

    if (filters.userId && filters.userId !== 0) {
      params.userId = filters.userId;
    }

    if (filters.status) {
      params.status = filters.status;
    }

    if (filters.startDate) {
      params.startDate = filters.startDate;
    }
    if (filters.endDate) {
      params.endDate = filters.endDate;
    }
    console.log(params);

    const res = await api.get('/api/public/v1/appointment', { params });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch appointments:', error);
    return null;
  }
};



export const confirmAppointment = async (id) => {
  try {
    const res = await api.post(`/api/public/v1/appointment/confirm/${id}`);
    return res.data;
  } catch (error) {
    console.error(`Failed to confirm appointment ID ${id}:`, error);
    return null;
  }
};


///  getDoctorsBySpecialization  ///

export const getDoctorsBySpecialization = async (specializationId) => {
  try {
    const response = await api.get('/api/public/v1/doctors', {
      params: {
        specializationId: specializationId
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching doctors by specialization:', error.response?.data || error.message);
    throw error;
  }
};


export const getDoctorById = async (id) => {
  try {
    const response = await api.get(`/api/public/v1/doctors/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching doctor with ID ${id}:`, error.response?.data || error.message);
    throw error;
  }
};



///  fetchAvailableDoctorSlots  ///


export const fetchAvailableDoctorSlots = async (doctorId, date, dayOfWeek) => {
  try {
    const params = { doctorId, date };
    if (dayOfWeek) params.dayOfWeek = dayOfWeek;

    const res = await api.get(
      "/api/public/v1/doctor-time-slots/geAvailableSlots",
      { params }
    );
    return res.data;
  } catch (error) {
    console.error("Failed to fetch available doctor slots:", error);
    return null;
  }
};




///  fetchAllSpecializations ///

export const fetchAllSpecializations = async () => {
  try {
    const res = await api.get('/api/public/v1/specialization');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch specializations:', error);
    return null;
  }
};



/// User  ///


export const getUserById = async (id) => {
  try {
    const response = await api.get(`/api/public/v1/user/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user with ID ${id}:`, error.response?.data || error.message);
    throw error;
  }
};

export const updateUserById = async (id, userData) => {
  try {
    const response = await api.put(`/api/public/v1/user/${id}`, userData);
    return response.data;
  } catch (error) {
    console.error(`Error updating user with ID ${id}:`, error.response?.data || error.message);
    throw error;
  }
};


//Image Upload


export const uploadImageOnly = async (formData) => {
  try {
    const response = await multipartApi.post('/api/public/images/upload/imageOnly', formData);
    return response;
  } catch (error) {
    console.error('API Upload Error (imageOnly):', error);
    throw error;
  }
};


export const imageUpload = async (doctorId, file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const url = `/api/public/images/imageUpload/${doctorId}?doctorId=${doctorId}`;

    const response = await multipartApi.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log("Image Upload Response:", response.data);

    return response.data;
  } catch (error) {
    console.error("API Upload Error:", error);
    throw error;
  }
};

export const userProfileImageUpload = async (userId, file) => {
  try {
    const formData = new FormData();
    formData.append("file", file); // ✅ append the File here

    const url = `/api/public/images/imageUpload/userProfile/${userId}?userId=${userId}`;

    console.log("Uploading to URL:", url);
    console.log("File object:", file);

    const response = await multipartApi.post(url, formData); // Axios handles Content-Type automatically

    console.log("User Profile Image Upload Response:", response.data);

    return response.data;
  } catch (error) {
    console.error("User Profile Image Upload Error:", error.response?.data || error);
    throw error;
  }
};


export const deleteImageOnly = async (fileUrl) => {
  try {
    const response = await api.delete('/api/public/images/delete/imageOnly', {
      params: { fileUrl }
    });
    return response;
  } catch (error) {
    console.error('API Delete Error (imageOnly):', error);
    throw error;
  }
};


////   payment history ///

export const fetchPaymentsByUserId = async ({ userId, paymentStatus } = {}) => {
  try {
    const params = {};

    if (userId) params.userId = userId;
    if (paymentStatus) params.paymentStatus = paymentStatus;

    const res = await api.get('/api/public/payment/getByUserId', { params });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch payments by user ID:', error);
    return null;
  }
};


///  Home section 1 ///


export const fetchHomePageSection1 = async () => {
  try {
    const res = await api.get('/api/public/v1/homePageSection1/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch homepage section 1 content:', error);
    return null;
  }
};



///  Home section 2 ///


export const fetchHomePageSection2 = async () => {
  try {
    const res = await api.get('/api/public/v1/homePageSection2/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch homepage section 2 content:', error);
    return null;
  }
};


///  Home section 3 ///


export const fetchHomePageSection3 = async () => {
  try {
    const res = await api.get('/api/public/v1/homePageSection3/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch homepage section 3 content:', error);
    return null;
  }
};


///  Home section 4 ///

export const fetchHomePageSection4 = async () => {
  try {
    const res = await api.get('/api/public/v1/homePageSection4/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch homepage section 4 content:', error);
    return null;
  }
};




///  Home section 5 ///

export const fetchHomePageSection5 = async () => {
  try {
    const res = await api.get('/api/public/v1/homePageSection5/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch homepage section 5 content:', error);
    return null;
  }
};


///  About section 1 ///


export const fetchAboutPageSection1 = async () => {
  try {
    const res = await api.get('/api/public/v1/aboutPageSection1/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch About Page Section 1 content:', error);
    return null;
  }
};



///  About section 2 ///


export const fetchAboutPageSection2 = async () => {
  try {
    const res = await api.get('/api/public/v1/aboutPageSection2/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch About Page Section 2 content:', error);
    return null;
  }
};


///  About section 3///


export const fetchAboutPageSection3 = async () => {
  try {
    const res = await api.get('/api/public/v1/aboutPageSection3/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch About Page Section 3 content:', error);
    return null;
  }
};


///  About section 4 ///

export const fetchAboutPageSection4 = async () => {
  try {
    const res = await api.get('/api/public/v1/aboutPageSection4/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch About Page Section 4 content:', error);
    return null;
  }
};


///  About section 5 ///



export const fetchAboutPageSection5 = async () => {
  try {
    const res = await api.get('/api/public/v1/aboutPageSection5/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch About Page Section 5 content:', error);
    return null;
  }
};


/// service-page-1  ///


export const fetchServicePage1 = async () => {
  try {
    const res = await api.get('/api/public/v1/servicePage1/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch Service Page 1 content:', error);
    return null;
  }
};



///  service-page-2 ///


export const fetchServicePage2 = async () => {
  try {
    const res = await api.get('/api/public/v1/servicePage2/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch Service Page 2 content:', error);
    return null;
  }
};



///  Contact-page-1 ///


export const fetchContactPage1 = async () => {
  try {
    const res = await api.get('/api/public/v1/contactPage1/getAll');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch contact page info:', error);
    return null;
  }
};



///  Add-reviews ///

export const submitDoctorReview = async (reviewData) => {
  try {
    const res = await api.post('/api/public/v1/reviews/add', reviewData);
    return res.data;
  } catch (error) {
    console.error('Failed to submit review:', error);
    return null;
  }
};


///  payment ///


export const submitPayment = async (paymentData) => {
  try {
    const res = await api.post('/api/public/payment/add', paymentData);
    return res.data;
  } catch (error) {
    console.error('Failed to submit payment:', error);
    return null;
  }
};



///  Service page view ///

export const fetchServicePage1Card2 = async (service1CardId) => {
  try {
    console.log(service1CardId);
    const res = await api.get('/api/public/v1/servicePage1Card2/getByService1CardId', {
      params: {
        service1CardId
      }
    });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch servicePage1Card2 data:', error);
    return null;
  }
};


///  VitalSigns  ///

export const fetchAllVitalSigns = async (userId) => {
  try {
    const res = await api.get('/api/public/v1/vitalsigns', {
      params: { userId },
    });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch vital signs for userId:', userId, error);
    return null;
  }
};

//Medical Records  ///

export const fetchAllMedicalRecords = async (userId) => {
  try {
    const res = await api.get('/api/public/v1/medical-records', {
      params: { userId },
    });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch medical records for userId:', userId, error);
    return null;
  }
};

//Lab test details///

export const fetchLabTestsByMedicalRecord = async (medicalRecordId) => {
  try {
    const res = await api.get('/api/public/v1/lab-tests', {
      params: { medicalRecordId },
    });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch lab tests for medicalRecordId:', medicalRecordId, error);
    return null;
  }
};


//Past-Record-History Controller  ///

export const fetchAllPastMedicalHistories = async (userId) => {
  try {
    const res = await api.get('/api/public/v1/pastMedicalHistory', {
      params: { userId },
    });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch past medical history for userId:', userId, error);
    return null;
  }
};


//allergy //

export const fetchAllAllergies = async (userId) => {
  try {
    const res = await api.get('/api/public/v1/allergy', {
      params: { userId },
    });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch allergy records for userId:', userId, error);
    return null;
  }
};


///  refund-request ///


export const createRefundRequest = async (refundData) => {
  try {
    const res = await api.post('/api/public/v1/RefundRequest', refundData);
    return res.data;
  } catch (error) {
    console.error('Failed to create refund request:', error);
    return null;
  }
};


//prescription

export const fetchPrescriptionPanelByAppointmentId = async (appointmentId) => {
  try {
    const res = await api.get(`/api/public/v1/prescription/getPrescriptionPanel`, {
      params: { appointmentId },
    });
    return res.data;
  } catch (error) {
    if (error.response?.status === 500) {
      console.warn(`No prescription found for appointment ${appointmentId}`);
      return null;
    }
    console.error("Failed to fetch prescription panel:", error);
    throw error;
  }
};

export const fetchAllPrescriptionItems = async (prescriptionId) => {
  try {
    const res = await api.get("/api/public/v1/prescriptionItem", {
      params: { prescriptionId },
    });
    return res.data;
  } catch (error) {
    console.error("Failed to fetch all prescription items:", error);
    return null;
  }
};

export const fetchAllFollowUpAppointments = async (appointmentId) => {
  try {
    const res = await api.get(
      "/api/public/v1/followUpAppointment/getAll",
      {
        params: { appointmentId },
      }
    );
    return res.data;
  } catch (error) {
    console.error("Failed to fetch follow-up appointments:", error);
    return null;
  }
};


export const fetchAllPatientVisitDetails = async (appointmentId) => {
  try {
    const res = await api.get(
      "/api/public/v1/patientVisitDetails/getAll",
      {
        params: { appointmentId },
      }
    );
    return res.data;
  } catch (error) {
    console.error("Failed to fetch patient visit details:", error);
    return null;
  }
};


//time slot patch method

// src/app/services/api.js
export const updateSlotActiveStatus = async (slotId, activeStatus, date) => {
  try {
    // Validate required parameters
    if (!slotId || !date) {
      throw new Error('slotId and date are required parameters');
    }
    
    const res = await api.patch(
      `/api/public/v1/doctor-time-slots/updateActiveStatus/${slotId}`,
      null,
      {
        params: {
          slotId,
          date,
          activeStatus
        }
      }
    );
    return res.data;
  } catch (error) {
    console.error(
      `Failed to update active status for slot ID ${slotId}:`,
      error
    );
    throw error;
  }
};