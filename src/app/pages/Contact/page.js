"use client";
import React, { useEffect, useState } from 'react';
import './Contact.scss';
import { SiGmail } from "react-icons/si";
import { MdAddIcCall } from "react-icons/md";
import { FaMapLocationDot, FaPaperPlane } from "react-icons/fa6";
import { fetchContactPage1 } from '@/app/services/api';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';
import AlertMsg from '@/app/components/AlertMsg/AlertMsg';

function Page() {
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');

  const [errors, setErrors] = useState({ name: '', email: '', subject: '', message: '' });

  const [alert, setAlert] = useState({ visible: false, message: '', type: '' });

  useEffect(() => {
    const fetchContactData = async () => {
      try {
        const res = await fetchContactPage1();
        if (res && res.length > 0) {
          setContactData(res[0]);
        }
      } catch (err) {
        console.error('Failed to fetch contact page info:', err);
        setError('Failed to load contact information');
      } finally {
        setLoading(false);
      }
    };

    fetchContactData();
  }, []);

  const validate = () => {
    const newErrors = { name: '', email: '', subject: '', message: '' };
    let isValid = true;

    if (!name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    } else if (!/^[A-Za-z\s]+$/.test(name)) {
      newErrors.name = 'Name should contain only letters';
      isValid = false;
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
      isValid = false;
    }

    if (!subject.trim()) {
      newErrors.subject = 'Subject is required';
      isValid = false;
    }

    if (!message.trim()) {
      newErrors.message = 'Message is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      console.log("📨 Form submitted:", { name, email, subject, message });

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');

      setAlert({
        visible: true,
        message: 'Thank you for reaching out! We will get back to you soon.',
        type: "success",
      });

      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);

    } catch (error) {
      console.error(" Error submitting form:", error);

      setAlert({
        visible: true,
        message: 'Failed to submit form. Please try again later.',
        type: "error",
      });

      setTimeout(() => {
        setAlert(prev => ({ ...prev, visible: false }));
      }, 2500);
    } finally {
      setIsSubmitting(false);
    }
  };



  const handleFieldChange = (field, value) => {
    switch (field) {
      case 'name':
        setName(value);
        if (value.trim() && /^[A-Za-z\s]+$/.test(value)) {
          setErrors((prev) => ({ ...prev, name: '' }));
        }
        break;

      case 'email':
        setEmail(value);
        if (value.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          setErrors((prev) => ({ ...prev, email: '' }));
        }
        break;

      case 'subject':
        setSubject(value);
        if (value.trim().length > 2) {
          setErrors((prev) => ({ ...prev, subject: '' }));
        }
        break;

      case 'message':
        setMessage(value);
        if (value.trim().length > 0) {
          setErrors((prev) => ({ ...prev, message: '' }));
        }
        break;

      default:
        break;
    }
  };


  if (loading) {
    return <LoadingComman />;
  }

  if (error) {
    return <div className="contact error-message">{error}</div>;
  }

  if (!contactData) {
    return <div className="contact no-data-message">No contact information available</div>;
  }

  return (
    <>
      <AlertMsg
        visible={alert.visible}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
      />

      <div className="contact">
        <div className="contact-tittle-container">
          <div className="title-overlay">
            <h2 className="contact__title h2"><span>Contact</span> Us</h2>
            <p className="subtitle">Get in touch with our team</p>
          </div>
          {contactData.imageUrl && (
            <img
              className="tittle-image"
              src={contactData.imageUrl}
              alt="Contact Us"
              width={1000}
              height={300}
              loading="lazy"
            />
          )}
        </div>

        <div className="contact__cards">
          <div className="contact__card">
            <div className="contact__icon"><SiGmail /></div>
            <h3 className="card-title">Email Us</h3>
            <p className="p">{contactData.email1}</p>
            {contactData.email2 && <p className="p">{contactData.email2}</p>}
            <a href={`mailto:${contactData.email1}`} className="contact-link">Send Email</a>
          </div>

          <div className="contact__card">
            <div className="contact__icon"><MdAddIcCall /></div>
            <h3 className="card-title">Call Us</h3>
            <p className="p">{contactData.contact1}</p>
            {contactData.contact2 && <p className="p">{contactData.contact2}</p>}
            <a href={`tel:${contactData.contact1.replace(/\D/g, '')}`} className="contact-link">Call Now</a>
          </div>

          <div className="contact__card">
            <div className="contact__icon"><FaMapLocationDot /></div>
            <h3 className="card-title">Visit Us</h3>
            <p className="p">{contactData.address1}</p>
            {contactData.address2 && (
              <p className="p">{contactData.address2}</p>
            )}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactData.address1)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-link"
            >
              View on Map
            </a>
          </div>
        </div>

        <div className="contact-form-section">
          <h3 className="contact__subtitle h3">Send Us a Message</h3>
          <p className="form-description">Have questions or feedback? We'd love to hear from you.</p>

          <form className="contact__form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name" className="input-label">Your Name</label>
              <input
                type="text"
                id="name"
                placeholder="Enter your name"
                className={`input ${errors.name ? 'input-error' : ''}`}
                value={name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                maxLength={50}
              />
              {errors.name && <p className="error-text">{errors.name}</p>}

            </div>

            <div className="form-group">
              <label htmlFor="email" className="input-label">Your Email</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                maxLength={50}

              />
              {errors.email && <p className="error-text">{errors.email}</p>}

            </div>

            <div className="form-group">
              <label htmlFor="subject" className="input-label">Subject</label>
              <input
                type="text"
                id="subject"
                placeholder="What's this about?"
                className={`input ${errors.subject ? 'input-error' : ''}`}
                value={subject}
                onChange={(e) => handleFieldChange('subject', e.target.value)}
                maxLength={50}

              />
              {errors.subject && <p className="error-text">{errors.subject}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="message" className="input-label">Your Message</label>
              <textarea
                id="message"
                placeholder="Type your message here..."
                className={`input ${errors.message ? 'input-error' : ''}`}
                value={message}
                onChange={(e) => handleFieldChange('message', e.target.value)}
                maxLength={200}
              ></textarea>
              {errors.message && <p className="error-text">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className={`contact__submit ${isSubmitting ? 'submitting' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                'Sending...'
              ) : (
                <>
                  <FaPaperPlane className="submit-icon" /> Send Message
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default Page;