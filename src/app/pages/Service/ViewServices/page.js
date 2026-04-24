"use client";
import React, { useEffect, useState } from 'react';
import "./ViewServices.scss";
import { useSearchParams, useRouter } from 'next/navigation';
import { fetchServicePage1Card2 } from '@/app/services/api';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';
import AlertMsg from '@/app/components/AlertMsg/AlertMsg';

function ViewServices() {
    const router = useRouter();
    const [serviceData, setServiceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    const [errors, setErrors] = useState({});

    const searchParams = useSearchParams();
    const service1CardId = searchParams.get('id');

    const [alert, setAlert] = useState({ visible: false, message: '', type: '' });

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (service1CardId) {
                    const data = await fetchServicePage1Card2(service1CardId);

                    if (data) {
                        setServiceData(data);
                    } else {
                        setError('No data found for this service');
                    }
                }
            } catch (err) {
                console.error('Error fetching service data:', err);
                setError('Failed to load service data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [service1CardId]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = "Name is required";

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
            newErrors.email = "Enter a valid email";
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Phone number is required";
        } else if (!/^\d{10}$/.test(formData.phone)) {
            newErrors.phone = "Phone number must be 10 digits";
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            console.log('Form submitted:', formData);
            setFormData({
                name: '',
                email: '',
                phone: '',
                message: ''
            });
            setAlert({
                visible: true,
                message: 'Thank you for your inquiry! We will contact you soon.!',
                type: "success"
            });
            setTimeout(() => {
                setAlert(prev => ({ ...prev, visible: false }));
            }, 2500);

        } catch (error) {
            console.error('Error submitting form:', error);
            setAlert({
                visible: true,
                message: 'Failed to submit form. Please try again.',
                type: "error"
            });
            setTimeout(() => {
                setAlert(prev => ({ ...prev, visible: false }));
            }, 2500);
        }
    };

    const handleBack = () => {
        router.push('/pages/Service');
    };

    if (loading) {
        return (<LoadingComman />);
    }

    if (error) {
        return (
            <div className="view-services-container error-state">
                <div className="error-icon">!</div>
                <h3>{error}</h3>
                <button className="retry-button" onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    if (!serviceData) {
        return (
            <div className="view-services-container no-data">
                <button onClick={handleBack} className="back-button">
                    ← Back to Services
                </button>
                <div className="error-message">Service not found</div>
            </div>
        );
    }


    return (
        <>
            <AlertMsg
                visible={alert.visible}
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
            />

            <div className="view-services-container">
                <button onClick={handleBack} className="back-button">
                    ← Back to Services
                </button>
                <div className="service-header">
                    <h1 className="service-title">{serviceData.title}</h1>
                    <p className="service-subtitle">{serviceData.shortDescription}</p>
                    <div className="service-meta">
                        {serviceData.category && <span className="category">{serviceData.category}</span>}
                        {serviceData.duration && <span className="duration">⏱️ {serviceData.duration}</span>}
                    </div>
                </div>

                <div className="service-content">
                    <div className="service-image-container">
                        <img
                            src={serviceData.imageUrl}
                            alt={serviceData.title}
                            className="service-image"
                            loading="lazy"
                        />
                        {serviceData.imageCaption &&
                            <p className="image-caption">{serviceData.imageCaption}</p>
                        }
                    </div>

                    <div className="service-details">
                        <h2 className="details-title">Service Details</h2>
                        <p
                            className="details-description"
                            dangerouslySetInnerHTML={{ __html: serviceData.description }}
                        ></p>


                        {serviceData.features && serviceData.features.length > 0 && (
                            <div className="features-section">
                                <h3 className="features-title">Key Features</h3>
                                <ul className="features-list">
                                    {serviceData.features.map((feature, index) => (
                                        <li key={index} className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="additional-info">
                            {serviceData.price && (
                                <div className="info-card pricing">
                                    <h4 className="info-title">Pricing</h4>
                                    <p className="info-text">{serviceData.price}</p>
                                </div>
                            )}
                            {serviceData.availability && (
                                <div className="info-card availability">
                                    <h4 className="info-title">Availability</h4>
                                    <p className="info-text">{serviceData.availability}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {serviceData.testimonials && serviceData.testimonials.length > 0 && (
                    <div className="service-testimonials">
                        <h2 className="testimonials-title">What Our Clients Say</h2>
                        <div className="testimonials-grid">
                            {serviceData.testimonials.map((testimonial, index) => (
                                <div key={index} className="testimonial-card">
                                    <p className="testimonial-text">"{testimonial.text}"</p>
                                    <div className="testimonial-author">
                                        <span className="author-name">{testimonial.name}</span>
                                        {testimonial.position &&
                                            <span className="author-position">{testimonial.position}</span>
                                        }
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="contact-section">
                    <div className="contact-info">
                        <h2 className="contact-title">Get In Touch</h2>
                        <p className="contact-description">
                            Have questions about this service? Fill out the form below and our team will get back to you within 24 hours.
                        </p>
                        <div className="contact-methods">
                            <div className="contact-method">
                                <span className="method-icon">✉️</span>
                                <span className="method-text">contact@example.com</span>
                            </div>
                            <div className="contact-method">
                                <span className="method-icon">📞</span>
                                <span className="method-text">+1 (555) 123-4567</span>
                            </div>
                        </div>
                    </div>

                    <form className="contact-form" onSubmit={handleSubmit}>
                        <h2 className="form-title">Send Us a Message</h2>
                        <div className="form-group">
                            <input
                                type="text"
                                name="name"
                                className={`form-input ${errors.name ? "error-border" : ""}`}
                                placeholder="Your Name"
                                value={formData.name}
                                onChange={handleInputChange}
                                maxLength={50}
                            />
                            {errors.name && <p className="error-text">{errors.name}</p>}
                        </div>
                        <div className="form-group">
                            <input
                                type="email"
                                name="email"
                                className={`form-input ${errors.email ? "error-border" : ""}`}
                                placeholder="Your Email"
                                value={formData.email}
                                onChange={handleInputChange}
                                maxLength={50}
                            />
                            {errors.email && <p className="error-text">{errors.email}</p>}
                        </div>
                        <div className="form-group">
                            <input
                                type="tel"
                                name="phone"
                                className={`form-input ${errors.phone ? "error-border" : ""}`}
                                placeholder="Your Phone Number"
                                value={formData.phone}
                                onChange={handleInputChange}
                                maxLength={10}
                            />
                              {errors.phone && <p className="error-text">{errors.phone}</p>}
                        </div>
                        <div className="form-group">
                            <textarea
                                name="message"
                                className="form-textarea"
                                placeholder="Your Message"
                                rows="5"
                                value={formData.message}
                                onChange={handleInputChange}
                                maxLength={200}
                            ></textarea>
                        </div>
                        <button type="submit" className="submit-button">
                            Submit Inquiry
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default ViewServices;