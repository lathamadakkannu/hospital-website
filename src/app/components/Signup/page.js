"use client";
import React, { useState, useEffect, useRef } from "react";
import "./Signup.scss";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { MdDeleteForever } from 'react-icons/md';
import { FiUpload } from 'react-icons/fi';
import Image from "next/image";
import { createUser, getAllCountries, getAllStates, userProfileImageUpload, updateUserById } from "@/app/services/api";
import LoadingComman from "../LoadingComman/LoadingComman";

const Signup = () => {
  const router = useRouter();
  const isMountedRef = useRef(true);
  const fileInputRef = useRef(null);

  const today = new Date();

  const generateUniqueStringId = () => {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 8);
    return `PA-${timestamp}-${randomStr}`.toUpperCase();
  };

  const initialFormData = {
    userId: null,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    passwordHash: "",
    dateOfBirth: "",
    age: "",
    gender: "",
    address: "",
    city: "",
    stateId: "",
    zipCode: "",
    countryId: "",
    imageUrl: null,
    emergencyContactName: "",
    emergencyContactPhone: "",
    roleId: 6,
    activeStatus: true,
    uniqueStringId: "",
    createdAt: "",
    updatedAt: ""
  };

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(initialFormData);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const countriesData = await getAllCountries();
        console.log("✓ Countries loaded:", countriesData.length);
        if (isMountedRef.current) {
          setCountries(countriesData);
        }
      } catch (error) {
        console.error("✗ Failed to fetch countries:", error);
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const fetchStates = async () => {
      if (formData.countryId) {
        try {
          const statesData = await getAllStates();
          console.log("✓ States loaded:", statesData.length);
          if (isMountedRef.current) {
            setStates(statesData);
          }
        } catch (error) {
          console.error("✗ Failed to fetch states:", error);
        }
      } else {
        setStates([]);
      }
    };
    fetchStates();
  }, [formData.countryId]);


  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 0;

    const dob = new Date(dateOfBirth);
    const today = new Date();

    if (isNaN(dob.getTime())) return 0;

    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    return age;
  };

  const handleProfileFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setErrors(prev => ({ ...prev, imageUrl: "Please upload a valid image (JPG, PNG, or GIF)" }));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, imageUrl: "Image size should be less than 2MB" }));
      return;
    }

    setFormData(prev => ({ ...prev, imageUrl: file }));

    if (errors.imageUrl) {
      setErrors(prevErrors => {
        const updatedErrors = { ...prevErrors };
        delete updatedErrors.imageUrl;
        return updatedErrors;
      });
    }
  };

  const handleRemoveProfileImage = () => {
    setFormData(prev => ({ ...prev, imageUrl: null }));

    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }

    console.log("✓ Image removed");
  };

  const validateStep = (step, isFinalSubmit = false) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.firstName.trim()) {
        newErrors.firstName = "First name is required";
      }

      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/.test(formData.email)) {
        newErrors.email = "Please provide a valid email address (e.g., example@domain.com)";
      }

      if (!formData.phone.trim()) {
        newErrors.phone = "Phone number is required";
      } else if (!/^\d{10}$/.test(formData.phone)) {
        newErrors.phone = "Phone number must be 10 digits";
      }

      if (!formData.passwordHash.trim()) {
        newErrors.passwordHash = "Password is required";
      } else if (formData.passwordHash.length < 6) {
        newErrors.passwordHash = "Password must be at least 6 characters";
      }
    }

    if (step === 2) {
      if (!formData.dateOfBirth) {
        newErrors.dateOfBirth = "Date of birth is required";
      }

      if (!formData.gender) {
        newErrors.gender = "Gender is required";
      }

      if (!formData.emergencyContactName.trim()) {
        newErrors.emergencyContactName = "Emergency contact name is required";
      }

      if (!formData.emergencyContactPhone.trim()) {
        newErrors.emergencyContactPhone = "Emergency contact phone is required";
      } else if (!/^\d{10}$/.test(formData.emergencyContactPhone)) {
        newErrors.emergencyContactPhone = "Phone number must be 10 digits";
      }
    }

    if (step === 3 && isFinalSubmit) {
      if (formData.zipCode && !/^[1-9]\d*$/.test(formData.zipCode)) {
        newErrors.zipCode = "Zip code must be a positive number";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    // Handle phone number fields - only allow digits
    if (name === "phone" || name === "emergencyContactPhone") {
      const numericValue = value.replace(/[^0-9]/g, "");
      setFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
        ...(name === "dateOfBirth" && {
          age: calculateAge(value),
        }),
      }));
    }

    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prevErrors => {
        const updatedErrors = { ...prevErrors };
        delete updatedErrors[name];
        return updatedErrors;
      });
    }
  };

  const handleNext = () => {
    setErrors({});
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      console.log(`→ Moved to step ${currentStep + 1}`);
    }
  };

  const handlePrevious = () => {
    setErrors({});
    setCurrentStep((prev) => prev - 1);
    console.log(`← Moved back to step ${currentStep - 1}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (currentStep !== 3) return;

    const isValid = validateStep(3, true);
    if (!isValid) return;

    try {
      setLoading(true);
      console.log("📤 Starting registration process...");

      const age = calculateAge(formData.dateOfBirth);
      const uniqueStringId = generateUniqueStringId();

      const userData = {
        userId: null,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        uniqueStringId: uniqueStringId,
        email: formData.email.trim(),
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
        age: age,
        passwordHash: formData.passwordHash,
        gender: formData.gender,
        address: formData.address.trim(),
        emergencyContactName: formData.emergencyContactName.trim(),
        emergencyContactPhone: formData.emergencyContactPhone,
        city: formData.city.trim(),
        stateId: formData.stateId ? parseInt(formData.stateId, 10) : null,
        zipCode: formData.zipCode,
        countryId: formData.countryId ? parseInt(formData.countryId, 10) : null,
        activeStatus: true,
        createdAt: today.toISOString(),
        updatedAt: today.toISOString(),
        roleId: 6,
        imageUrl: null
      };

      console.log("1️⃣ Creating user account...");
      const userResponse = await createUser(userData);

      let userId =
        userResponse?.data?.userId ||
        userResponse?.userId ||
        userResponse?.data?.data?.userId ||
        userResponse?.id ||
        userResponse?.data?.id;

      if (!userId) {
        console.error("❌ Invalid user creation response:", userResponse);
        throw new Error("User ID not found in createUser response");
      }
      console.log("✅ User created. User ID:", userId);

      // Upload profile image if exists
      let uploadedImageUrl = null;
      if (formData.imageUrl && formData.imageUrl instanceof File) {
        console.log("2️⃣ Uploading profile image...");
        const uploadResponse = await userProfileImageUpload(userId, formData.imageUrl);
        console.log("📸 Upload response:", uploadResponse);

        uploadedImageUrl = typeof uploadResponse === "string"
          ? uploadResponse
          : uploadResponse?.imageUrl || uploadResponse?.url || null;

        if (!uploadedImageUrl) {
          console.warn("⚠️ Image uploaded but imageUrl not returned clearly");
        } else {
          console.log("✅ Image uploaded:", uploadedImageUrl);
        }
      }

      // Update user with image URL if uploaded
      if (uploadedImageUrl) {
        console.log("3️⃣ Updating user with image URL...");
        await updateUserById(userId, {
          imageUrl: uploadedImageUrl,
          updatedAt: new Date().toISOString()
        });
        console.log("✅ User updated with image URL");
      }

      if (isMountedRef.current) {
        setSuccessMessage("Account created successfully!");
        setLoading(false);
        setTimeout(() => {
          router.push("/components/Login");
        }, 1500);
      }

    } catch (error) {
      console.error("❌ Registration failed:", error);

      const message =
        error.response?.data?.message ||
        error.message ||
        "Registration failed. Please try again.";

      if (isMountedRef.current) {
        setErrors({ form: message });
      }
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  const getMaxDOB = () => {
    const today = new Date();
    today.setFullYear(today.getFullYear() - 20);
    return today.toISOString().split("T")[0];
  };


  return (
    <div className="signup">
      {loading && <LoadingComman />}

      <div className="signup-container">
        <div className="signup-form">
          <div className="signup-form-content">
            <div className="form-header">
              <h2>Create Your Account</h2>
              <p className="subtitle">Please fill in your information to register</p>
              {successMessage && <p className="success-message">{successMessage}</p>}
              {errors.form && <p className="error-message">{errors.form}</p>}
            </div>

            <form className="signup-form-fields">

              {currentStep === 1 && (
                <div className="form-step">
                  {/* Profile Image Upload */}
                  <div className="form-group image-upload-group">
                    <label>
                      {formData.imageUrl ? "Image Uploaded " : "Profile Image"}
                      <span style={{ color: '#95a5a6', fontWeight: 'normal' }}> (Optional)</span>
                    </label>
                    <div className="image-upload-container">
                      {!formData.imageUrl ? (
                        <div
                          className="upload-placeholder"
                          onClick={() => document.querySelector('.profile-image-input').click()}
                        >
                          <FiUpload className="upload-icon" />
                          <div className="upload-instructions">
                            <p>Click to select a photo</p>
                            <span>JPG, PNG (Max 2MB)</span>
                          </div>
                        </div>
                      ) : (
                        <div className="image-preview">
                          <img
                            src={URL.createObjectURL(formData.imageUrl)}
                            alt="Profile Preview"
                            onClick={() => document.querySelector('.profile-image-input').click()}
                          />
                          <div
                            className="delete-icon"
                            onClick={handleRemoveProfileImage}
                            title="Remove image"
                          >
                            <MdDeleteForever />
                          </div>
                        </div>
                      )}

                      <input
                        ref={fileInputRef}
                        type="file"
                        className="profile-image-input"
                        onChange={handleProfileFileChange}
                        style={{ display: 'none' }}
                        accept="image/*"
                      />
                    </div>
                    {errors.imageUrl && <span className="error-text">{errors.imageUrl}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>First Name <span className='red-mark'>*</span></label>
                      <div className="input-wrapper">
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="Enter your first name"
                          className={errors.firstName ? "input-error" : ""}
                          maxLength={50}
                        />
                      </div>
                      {errors.firstName && <span className="error-text">{errors.firstName}</span>}
                    </div>

                    <div className="form-group half-width">
                      <label>Last Name</label>
                      <div className="input-wrapper">
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Enter your last name"
                          className={errors.lastName ? "input-error" : ""}
                          maxLength={50}
                        />
                      </div>
                      {errors.lastName && <span className="error-text">{errors.lastName}</span>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Email Address <span className='red-mark'>*</span></label>
                    <div className="input-wrapper">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="your.email@example.com"
                        maxLength={100}
                        className={errors.email ? "input-error" : ""}
                        disabled={loading}
                      />
                    </div>
                    {errors.email && <span className="error-text">{errors.email}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>Phone Number <span className='red-mark'>*</span></label>
                      <div className="input-wrapper">
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="10-digit phone number"
                          maxLength={10}
                          inputMode="numeric"
                          className={errors.phone ? "input-error" : ""}
                          disabled={loading}
                        />
                      </div>
                      {errors.phone && <span className="error-text">{errors.phone}</span>}
                    </div>

                    <div className="form-group half-width">
                      <label>Password <span className='red-mark'>*</span></label>
                      <div className="input-wrapper password-wrapper">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="passwordHash"
                          value={formData.passwordHash}
                          onChange={handleChange}
                          placeholder="6-15 characters"
                          maxLength={30}
                          className={errors.passwordHash ? "input-error" : ""}
                          disabled={loading}
                        />
                        <span
                          className="eye-icon"
                          onClick={() => !loading && setShowPassword(!showPassword)}
                        >
                          {showPassword ? <AiOutlineEye /> : <AiOutlineEyeInvisible />}
                        </span>
                      </div>
                      {errors.passwordHash && <span className="error-text">{errors.passwordHash}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Personal Information */}
              {currentStep === 2 && (
                <div className="form-step">
                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>Date of Birth <span className='red-mark'>*</span></label>
                      <div className="input-wrapper">
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={formData.dateOfBirth}
                          onChange={handleChange}
                          max={getMaxDOB()}
                          className={errors.dateOfBirth ? "input-error" : ""}
                        />
                      </div>
                      {errors.dateOfBirth && <span className="error-text">{errors.dateOfBirth}</span>}
                    </div>

                    <div className="form-group half-width">
                      <label>Gender <span className='red-mark'>*</span></label>
                      <div className="input-wrapper">
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          className={errors.gender ? "input-error" : ""}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      {errors.gender && <span className="error-text">{errors.gender}</span>}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>Emergency Contact Name <span className='red-mark'>*</span></label>
                      <div className="input-wrapper">
                        <input
                          type="text"
                          name="emergencyContactName"
                          value={formData.emergencyContactName}
                          onChange={handleChange}
                          placeholder="Enter emergency contact name"
                          className={errors.emergencyContactName ? "input-error" : ""}
                          disabled={loading}
                          maxLength={50}
                        />
                      </div>
                      {errors.emergencyContactName && <span className="error-text">{errors.emergencyContactName}</span>}
                    </div>

                    <div className="form-group half-width">
                      <label>Emergency Contact Phone <span className='red-mark'>*</span></label>
                      <div className="input-wrapper">
                        <input
                          type="tel"
                          name="emergencyContactPhone"
                          value={formData.emergencyContactPhone}
                          onChange={handleChange}
                          placeholder="10-digit phone number"
                          maxLength={10}
                          inputMode="numeric"
                          className={errors.emergencyContactPhone ? "input-error" : ""}
                          disabled={loading}
                        />
                      </div>
                      {errors.emergencyContactPhone && <span className="error-text">{errors.emergencyContactPhone}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Location Information */}
              {currentStep === 3 && (
                <div className="form-step">
                  <div className="form-group">
                    <label>Address</label>
                    <div className="input-wrapper">
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Street address"
                        className={errors.address ? "input-error" : ""}
                        disabled={loading}
                        maxLength={100}
                      />
                    </div>
                    {errors.address && <span className="error-text">{errors.address}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>City</label>
                      <div className="input-wrapper">
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          placeholder="Enter city"
                          className={errors.city ? "input-error" : ""}
                          disabled={loading}
                          maxLength={50}
                        />
                      </div>
                      {errors.city && <span className="error-text">{errors.city}</span>}
                    </div>

                    <div className="form-group half-width">
                      <label>Zip Code</label>
                      <div className="input-wrapper">
                        <input
                          type="text"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleChange}
                          placeholder="Zip code"
                          maxLength={10}
                          className={errors.zipCode ? "input-error" : ""}
                          disabled={loading}
                        />
                      </div>
                      {errors.zipCode && <span className="error-text">{errors.zipCode}</span>}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>Country</label>
                      <div className="input-wrapper">
                        <select
                          name="countryId"
                          value={formData.countryId}
                          onChange={handleChange}
                          className={errors.countryId ? "input-error" : ""}
                          disabled={loading}
                        >
                          <option value="">Select Country</option>
                          {countries.map(c => (
                            <option key={c.countryId} value={c.countryId}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.countryId && <span className="error-text">{errors.countryId}</span>}
                    </div>

                    <div className="form-group half-width">
                      <label>State</label>
                      <div className="input-wrapper">
                        <select
                          name="stateId"
                          value={formData.stateId}
                          onChange={handleChange}
                          className={errors.stateId ? "input-error" : ""}
                          disabled={loading || states.length === 0}
                        >
                          <option value="">
                            {states.length === 0 ? "Select Country First" : "Select State"}
                          </option>
                          {states.map(s => (
                            <option key={s.stateId} value={s.stateId}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.stateId && <span className="error-text">{errors.stateId}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="form-navigation">
                {currentStep > 1 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handlePrevious}
                    disabled={loading}
                  >
                    Previous
                  </button>
                )}

                {currentStep < 3 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNext}
                    disabled={loading}
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? "Creating Account..." : "Create Account"}
                  </button>
                )}
              </div>

              <p className="login-link">
                Already have an account? <Link href="/components/Login">Sign In</Link>
              </p>
            </form>
          </div>
        </div>

        <div className="signup-image">
          <div className="image-overlay">
            <div className="welcome-text">
              <h1>Welcome to Our Healthcare Portal</h1>
              <p>Join thousands of patients managing their healthcare journey with us</p>
            </div>
          </div>
          <Image
            src="/images/4113244.jpg"
            alt="Healthcare"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      </div>
    </div>
  );
};

export default Signup;