"use client";
import React, { useEffect, useState } from "react";
import {
  deleteImageOnly,
  fetchAllVitalSigns,
  getAllCountries,
  getAllStates,
  getUserById,
  updateUserById,
  userProfileImageUpload
} from "../../../services/api";
import { MdDeleteForever, MdEdit, MdCameraAlt, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { useSelector } from 'react-redux';
import './UserProfile.scss';
import LoadingComman from "../../../components/LoadingComman/LoadingComman";
import { MdInfoOutline } from 'react-icons/md';
import AlertMsg from "@/app/components/AlertMsg/AlertMsg";

const calculateAge = (birthDate) => {
  if (!birthDate) return 0;
  const today = new Date();
  const birthDateObj = new Date(birthDate);

  // Handle invalid dates
  if (isNaN(birthDateObj.getTime())) return 0;

  let age = today.getFullYear() - birthDateObj.getFullYear();
  const monthDiff = today.getMonth() - birthDateObj.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
    age--;
  }

  return age;
};

const UserProfile = () => {
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const isEditMode = !!userId;
  const today = new Date().toISOString();
  const initialFormData = {
    userId: null,
    firstName: "",
    lastName: "",
    uniqueStringId: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    age: 0,
    passwordHash: "",
    roleId: 6,
    gender: "",
    address: "",
    city: "",
    stateId: "",
    zipCode: "",
    countryId: "",
    imageUrl: null,
    activeStatus: true,
    emergencyContactName: "",
    emergencyContactPhone: "",
  };
  const [formData, setFormData] = useState(initialFormData);
  const [originalFormData, setOriginalFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: '', type: '' });
  const [hasMounted, setHasMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [patientData, setPatient] = useState();
  const [original, setOriginal] = useState();

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const fetchVitalSigns = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const vitalSigns = await fetchAllVitalSigns(userId);
        if (vitalSigns && vitalSigns.length > 0) {
          // Get the most recent vital signs
          const latestVitalSign = vitalSigns.reduce((prev, current) =>
            new Date(prev.visitDate || 0) > new Date(current.visitDate || 0) ? prev : current
          );

          const formattedData = {
            ...latestVitalSign,
            visitDate: latestVitalSign.visitDate ? latestVitalSign.visitDate.split('T')[0] : null
          };
          setPatient(formattedData);
          setOriginal(formattedData);
        }
      } catch (error) {
        console.error("Failed to fetch vital signs:", error);
        setAlert({
          visible: true,
          message: 'Failed to load vital signs data. Please try again.',
          type: "error"
        });
        setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 2500);
      } finally {
        setLoading(false);
      }
    };
    fetchVitalSigns();
  }, [userId]);

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!isEditMode) {
        setLoading(false);
        return;
      }
      try {
        const [user, statesRes, countriesRes] = await Promise.all([
          getUserById(userId),
          getAllStates(),
          getAllCountries()
        ]);
        const userData = {
          userId: user.userId,
          firstName: user.firstName,
          lastName: user.lastName,
          uniqueStringId: user.uniqueStringId || "",
          email: user.email,
          phone: user.phone,
          dateOfBirth: user.dateOfBirth,
          age: user.age || calculateAge(user.dateOfBirth),
          passwordHash: user.passwordHash,
          gender: user.gender,
          address: user.address,
          city: user.city,
          stateId: user.stateId,
          zipCode: user.zipCode,
          countryId: user.countryId,
          activeStatus: user.activeStatus,
          roleId: user.roleId,
          imageUrl: user.imageUrl || null,
          emergencyContactName: user.emergencyContactName || "", // ADD THIS
          emergencyContactPhone: user.emergencyContactPhone || "",
        };
        setFormData(userData);
        setOriginalFormData(userData);
        setStates(statesRes || []);
        setCountries(countriesRes || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        setAlert({
          visible: true,
          message: 'Failed to load data. Please try again.',
          type: "error"
        });
        setTimeout(() => {
          setAlert(prev => ({ ...prev, visible: false }));
        }, 2500);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [isEditMode, userId]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName?.trim()) newErrors.firstName = "First name is required";
    if (!formData.email?.trim()) {
      newErrors.email = "Please provide your email address.";
    } else if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/.test(formData.email)) {
      newErrors.email = "Please provide a valid email address (lowercase letters only).";
    }
    if (!formData.phone) {
      newErrors.phone = "Phone is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone must be 10 digits";
    }
    if (!formData.dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
    if (!formData.passwordHash) {
      newErrors.passwordHash = "Password is required";
    } else if (formData.passwordHash.length < 6) {
      newErrors.passwordHash = "Password must be at least 6 characters long";
    }
    if (!formData.gender) newErrors.gender = "Gender is required";
    if (!formData.address?.trim()) newErrors.address = "Address is required";

    if (formData.zipCode && !/^[1-9]\d*$/.test(formData.zipCode)) {
      newErrors.zipCode = "Zip code must be a positive number";
    }

    if (!formData.emergencyContactName?.trim()) {
      newErrors.emergencyContactName = "Emergency contact name is required";
    }
    if (!formData.emergencyContactPhone) {
      newErrors.emergencyContactPhone = "Emergency phone is required";
    } else if (!/^\d{10}$/.test(formData.emergencyContactPhone)) {
      newErrors.emergencyContactPhone = "Emergency phone must be 10 digits";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "phone" || name === "emergencyContactPhone") {
      const numericValue = value.replace(/[^0-9]/g, '');
      setFormData(prev => ({ ...prev, [name]: numericValue }));
    } else {
      setFormData(prev => {
        const newFormData = {
          ...prev,
          [name]: type === "checkbox" ? checked : value,
        };

        // Auto-calculate age when dateOfBirth changes
        if (name === "dateOfBirth") {
          newFormData.age = calculateAge(value);
        }

        return newFormData;
      });
    }

    if (errors[name]) {
      setErrors(prev => {
        const updatedErrors = { ...prev };
        delete updatedErrors[name];
        return updatedErrors;
      });
    }
  };


  const handleProfileFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setAlert({
        visible: true,
        message: 'Please select a valid image file (JPEG, PNG, GIF, or WebP).',
        type: "error"
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAlert({
        visible: true,
        message: 'Image size should be less than 2MB.',
        type: "error"
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
      return;
    }
    setFormData(prev => ({
      ...prev,
      imageUrl: file,
    }));
    if (errors.imageUrl) {
      setErrors(prev => {
        const updatedErrors = { ...prev };
        delete updatedErrors.imageUrl;
        return updatedErrors;
      });
    }
  };

  const handleRemoveProfileImage = async () => {
    if (typeof formData.imageUrl === "string") {
      try {
        await deleteImageOnly(formData.imageUrl);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
    setFormData(prev => ({ ...prev, imageUrl: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      await updateExistingUser();
      setIsEditing(false);
      setAlert({
        visible: true,
        message: 'Profile updated successfully!',
        type: "success"
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
      // setOriginalFormData({ ...formData });
    } catch (error) {
      console.error("Error updating profile:", error);
      setAlert({
        visible: true,
        message: 'Failed to update profile. Please try again.',
        type: "error"
      });
      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
    } finally {
      setLoading(false);
    }
  };

  const updateExistingUser = async () => {
    let finalImageUrl = formData.imageUrl;
    if (formData.imageUrl instanceof File) {
      const res = await userProfileImageUpload(formData.userId, formData.imageUrl);
      finalImageUrl = res.imageUrl || res.url || res;
    }

    // Preserve uniqueStringId and calculate fresh age
    const userData = {
      ...formData,
      uniqueStringId: originalFormData.uniqueStringId,
      age: calculateAge(formData.dateOfBirth),
      imageUrl: finalImageUrl,
      updatedAt: today
    };

    console.log('Update payload:', userData);
    await updateUserById(formData.userId, userData);
  };


  const handleCancel = () => {
    setIsEditing(false);
    setFormData({ ...originalFormData });
    setErrors({});
    setShowPassword(false);
  };

  const getImageSrc = () => {
    if (!formData.imageUrl) return null;
    if (typeof formData.imageUrl === "string") {
      return formData.imageUrl;
    }
    return URL.createObjectURL(formData.imageUrl);
  };

  const formatBloodGroup = (bloodGroup) => {
    if (!bloodGroup) return 'N/A';

    return bloodGroup
      .replace('_POSITIVE', '+')
      .replace('_NEGATIVE', '-');
  };


  const getMaxDOB = () => {
    const today = new Date();
    today.setFullYear(today.getFullYear() - 20);
    return today.toISOString().split("T")[0];
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  if (!hasMounted) {
    return <LoadingComman />;
  }

  return (
    <>
      <section className="user-profile-section">
        {loading && <LoadingComman />}

        <AlertMsg
          visible={alert.visible}
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
        />

        {!loading && (
          <div className="details-container">
            <div className="container-head">
              <div className="head-content">
                <h2>User Profile</h2>
                <p className="subtitle">Manage your personal information</p>
              </div>
              {isEditMode && !isEditing && (
                <button
                  className="edit-btn"
                  onClick={() => setIsEditing(true)}
                >
                  <MdEdit /> Edit Profile
                </button>
              )}
            </div>
            <div className="profile-image-section">
              <div className="image-container">
                {getImageSrc() ? (
                  <img
                    src={getImageSrc()}
                    alt="Profile"
                    className="profile-image"
                  />
                ) : (
                  <div className="no-image-placeholder">
                    <MdCameraAlt />
                    <span>No Image</span>
                  </div>
                )}
              </div>
              <div className="profile-info">
                <h3>{formData.firstName} {formData.lastName}</h3>
                <p>{formData.email}</p>
                {/* Image actions moved here */}
                {isEditing && (
                  <div className="image-actions">
                    <label htmlFor="profileImage" className="upload-btn">
                      <MdCameraAlt />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        id="profileImage"
                        accept="image/*"
                        onChange={handleProfileFileChange}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {formData.imageUrl && (
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={handleRemoveProfileImage}
                      >
                        <MdDeleteForever />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            {/* Tab Navigation */}
            <div className="tabs-container">
              {/* <div className="tabs-header">
                <button
                  className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
                  onClick={() => setActiveTab('personal')}
                >
                  Personal Info
                </button>
                <button
                  className={`tab-btn ${activeTab === 'medical' ? 'active' : ''}`}
                  onClick={() => setActiveTab('medical')}
                >
                  Medical Info
                </button>
              </div> */}

              <form onSubmit={handleSubmit} className="profile-form">

                <div className="tab-content active">
                  <div className="form-section">

                    <div className="details-row">
                      <div className={`inputs-details ${errors.firstName ? "error" : ""}`}>
                        <label>First Name<span className="required">*</span></label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          maxLength={50}
                          placeholder="Enter first name"
                          className={errors.firstName ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                      </div>
                      <div className={`inputs-details ${errors.lastName ? "error" : ""}`}>
                        <label>Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          maxLength={50}
                          placeholder="Enter last name"
                          className={errors.lastName ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                      </div>
                    </div>
                    <div className="details-row">
                      <div className={`inputs-details ${errors.dateOfBirth ? "error" : ""}`}>
                        <label>Date of Birth<span className="required">*</span></label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={formData.dateOfBirth}
                          onChange={handleChange}
                          className={errors.dateOfBirth ? "input-error" : ""}
                          max={getMaxDOB()}
                          disabled={!isEditing}
                        />
                        {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
                        <span className="info-message">
                          Age: {formData.age || 0} years
                        </span>

                      </div>
                      <div className={`inputs-details ${errors.gender ? "error" : ""}`}>
                        <label>Gender<span className="required">*</span></label>
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          className={errors.gender ? "input-error" : ""}
                          disabled={!isEditing}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                        {errors.gender && <span className="error-message">{errors.gender}</span>}
                      </div>
                    </div>

                    <div className="details-row">
                      <div className={`inputs-details ${errors.email ? "error" : ""}`}>
                        <label>Email<span className="required">*</span></label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          maxLength={100}
                          placeholder="Enter email address"
                          className={errors.email ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                      </div>


                      <div className={`inputs-details ${errors.passwordHash ? "error" : ""} password-field`}>
                        <label>Password<span className="required">*</span></label>
                        <div className="password-input-wrapper">
                          <input
                            type={showPassword ? "text" : "password"}
                            name="passwordHash"
                            value={formData.passwordHash}
                            onChange={handleChange}
                            className={errors.passwordHash ? "input-error" : ""}
                            disabled={!isEditing}
                            placeholder="Enter your password"
                            style={{ paddingRight: '50px' }} 
                          />
                          {isEditing && (
                            <button
                              type="button"
                              className="password-toggle-btn"
                              onClick={togglePasswordVisibility}
                              tabIndex={0}
                            >
                              {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
                            </button>
                          )}
                        </div>
                        {errors.passwordHash && <span className="error-message">{errors.passwordHash}</span>}
                      </div>


                    </div>

                    <div className="details-row">
                      <div className={`inputs-details ${errors.phone ? "error" : ""}`}>
                        <label>Phone<span className="required">*</span></label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          maxLength={10}
                          inputMode="numeric"
                          placeholder="Enter phone number"
                          className={errors.phone ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.phone && <span className="error-message">{errors.phone}</span>}
                      </div>
                      <div className={`inputs-details ${errors.address ? "error" : ""}`}>
                        <label>Address<span className="required">*</span></label>
                        <input
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          maxLength={100}
                          placeholder="Enter full address"
                          className={errors.address ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.address && <span className="error-message">{errors.address}</span>}
                      </div>
                    </div>
                    <div className="details-row">
                      <div className={`inputs-details ${errors.emergencyContactName ? "error" : ""}`}>
                        <label>Emergency Contact Name<span className="required">*</span></label>
                        <input
                          type="text"
                          name="emergencyContactName"
                          value={formData.emergencyContactName}
                          onChange={handleChange}
                          maxLength={50}
                          placeholder="Enter emergency contact name"
                          className={errors.emergencyContactName ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.emergencyContactName && <span className="error-message">{errors.emergencyContactName}</span>}
                      </div>
                      <div className={`inputs-details ${errors.emergencyContactPhone ? "error" : ""}`}>
                        <label>Emergency Contact Phone<span className="required">*</span></label>
                        <input
                          type="tel"
                          name="emergencyContactPhone"
                          value={formData.emergencyContactPhone}
                          onChange={handleChange}
                          maxLength={10}
                          inputMode="numeric"
                          placeholder="Enter emergency phone"
                          className={errors.emergencyContactPhone ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.emergencyContactPhone && <span className="error-message">{errors.emergencyContactPhone}</span>}
                      </div>
                    </div>

                    <div className="details-row">
                      <div className={`inputs-details ${errors.city ? "error" : ""}`}>
                        <label>City</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          maxLength={50}
                          placeholder="Enter city"
                          className={errors.city ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.city && <span className="error-message">{errors.city}</span>}
                      </div>
                      <div className={`inputs-details ${errors.zipCode ? "error" : ""}`}>
                        <label>Zip Code</label>
                        <input
                          type="text"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleChange}
                          maxLength={20}
                          placeholder="Enter zip code"
                          className={errors.zipCode ? "input-error" : ""}
                          disabled={!isEditing}
                        />
                        {errors.zipCode && <span className="error-message">{errors.zipCode}</span>}
                      </div>
                    </div>
                    <div className="details-row">
                      <div className={`inputs-details ${errors.stateId ? "error" : ""}`}>
                        <label>State</label>
                        <select
                          name="stateId"
                          value={formData.stateId}
                          onChange={handleChange}
                          className={errors.stateId ? "input-error" : ""}
                          disabled={!isEditing}
                        >
                          <option value="">Select State</option>
                          {states.map((state) => (
                            <option key={state.stateId} value={state.stateId}>
                              {state.name}
                            </option>
                          ))}
                        </select>
                        {errors.stateId && <span className="error-message">{errors.stateId}</span>}
                      </div>
                      <div className={`inputs-details ${errors.countryId ? "error" : ""}`}>
                        <label>Country</label>
                        <select
                          name="countryId"
                          value={formData.countryId}
                          onChange={handleChange}
                          className={errors.countryId ? "input-error" : ""}
                          disabled={!isEditing}
                        >
                          <option value="">Select Country</option>
                          {countries.map((country) => (
                            <option key={country.countryId} value={country.countryId}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                        {errors.countryId && <span className="error-message">{errors.countryId}</span>}
                      </div>
                    </div>


                  </div>
                </div>



                {isEditing && (
                  <div className="form-actions">
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="save-btn">
                      Save
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default UserProfile;