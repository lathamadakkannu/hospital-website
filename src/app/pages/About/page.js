"use client";
import React, { useEffect, useState, useMemo } from 'react';
import "./About.scss";
import { useRouter } from 'next/navigation';
import { 
  fetchAboutPageSection1, 
  fetchAboutPageSection2, 
  fetchAboutPageSection3, 
  fetchAboutPageSection4, 
  fetchAboutPageSection5 
} from '@/app/services/api';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';

function HospitalAbout() {
  const router = useRouter();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s1, s2, s3, s4, s5] = await Promise.all([
          fetchAboutPageSection1(),
          fetchAboutPageSection2(),
          fetchAboutPageSection3(),
          fetchAboutPageSection4(),
          fetchAboutPageSection5(),
        ]);
        
        // Create an array of all sections with their data and type
        const allSections = [
          {
            ...((s1?.data || s1)?.[0] || {}),
            type: 'hero',
            displayOrder: (s1?.data || s1)?.[0]?.displayOrder || 1
          },
          {
            ...((s2?.data || s2)?.[0] || {}),
            type: 'intro',
            displayOrder: (s2?.data || s2)?.[0]?.displayOrder || 2
          },
          {
            ...((s3?.data || s3)?.[0] || {}),
            type: 'facilities',
            displayOrder: (s3?.data || s3)?.[0]?.displayOrder || 3
          },
          {
            ...((s4?.data || s4)?.[0] || {}),
            type: 'awards',
            displayOrder: (s4?.data || s4)?.[0]?.displayOrder || 4
          },
          {
            ...((s5?.data || s5)?.[0] || {}),
            type: 'cta',
            displayOrder: (s5?.data || s5)?.[0]?.displayOrder || 5
          }
        ];
        
        // Sort sections by displayOrder
        const sortedSections = allSections.sort((a, b) => a.displayOrder - b.displayOrder);
        setSections(sortedSections);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [loading]);

  const Book = () => {
    router.push('/pages/BookConsultation');
  }

  const renderSection = (section, index) => {
    if (!section) return null;

    switch (section.type) {
      case 'hero':
        return (
          <div key={index} className="about-hero animate-on-scroll">
            <div className="hero-image-container">
              {section.imageUrl && (
                <>
                  <img
                    src={section.imageUrl}
                    alt={section.title || 'About us hero image'}
                    width={1200}
                    height={400}
                    className="hero-image"
                  />
                  <div className="hero-overlay">
                    <h1 className="hospital-name">{section.title || ''}</h1>
                    <p className="hospital-tagline">{section.description || ''}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        );

      case 'intro':
        return (
          <section key={index} className="about-intro-section animate-on-scroll">
            <div className="intro-text-container">
              <h2 className="section-title">{section.title}</h2>
              <p className="section-description">{section.description}</p>
            </div>

            {(section.expertDoctors || section.medicalSpecialities || section.patientsYearly || section.emergencyCare) && (
              <div className="stats-grid">
                {section.expertDoctors && (
                  <div className="stat-card">
                    <h3 className="stat-value">{section.expertDoctors}+</h3>
                    <p className="stat-label">Expert Doctors</p>
                  </div>
                )}
                {section.medicalSpecialities && (
                  <div className="stat-card">
                    <h3 className="stat-value">{section.medicalSpecialities}+</h3>
                    <p className="stat-label">Medical Specialties</p>
                  </div>
                )}
                {section.patientsYearly && (
                  <div className="stat-card">
                    <h3 className="stat-value">{section.patientsYearly}+</h3>
                    <p className="stat-label">Patients Yearly</p>
                  </div>
                )}
                {section.emergencyCare && (
                  <div className="stat-card">
                    <h3 className="stat-value">{section.emergencyCare}</h3>
                    <p className="stat-label">Emergency Care</p>
                  </div>
                )}
              </div>
            )}
          </section>
        );

      case 'facilities':
        return (
          section.title && (
            <section key={index} className="facilities-section animate-on-scroll">
              <h2 className="section-title">{section.title}</h2>
              <ul className="facilities-list">
                {section.point1 && <li className="facility-item">
                  <span className="facility-icon">+</span>
                  <span className="facility-text">{section.point1}</span>
                </li>}
                {section.point2 && <li className="facility-item">
                  <span className="facility-icon">+</span>
                  <span className="facility-text">{section.point2}</span>
                </li>}
                {section.point3 && <li className="facility-item">
                  <span className="facility-icon">+</span>
                  <span className="facility-text">{section.point3}</span>
                </li>}
                {section.point4 && <li className="facility-item">
                  <span className="facility-icon">+</span>
                  <span className="facility-text">{section.point4}</span>
                </li>}
                {section.point5 && <li className="facility-item">
                  <span className="facility-icon">+</span>
                  <span className="facility-text">{section.point5}</span>
                </li>}
                {section.point6 && <li className="facility-item">
                  <span className="facility-icon">+</span>
                  <span className="facility-text">{section.point6}</span>
                </li>}
              </ul>
            </section>
          )
        );

      case 'awards':
        return (
          section.title && (
            <section key={index} className="awards-section animate-on-scroll">
              <h2 className="section-title">{section.title}</h2>
              <div className="awards-grid">
                {section.award1 && <div className="award-card">
                  <div className="award-badge">🏆</div>
                  <p className="award-text">{section.award1}</p>
                </div>}
                {section.award2 && <div className="award-card">
                  <div className="award-badge">🏆</div>
                  <p className="award-text">{section.award2}</p>
                </div>}
                {section.award3 && <div className="award-card">
                  <div className="award-badge">🏆</div>
                  <p className="award-text">{section.award3}</p>
                </div>}
              </div>
            </section>
          )
        );

      case 'cta':
        return (
          section.title && (
            <section key={index} className="cta-section animate-on-scroll">
              <h2 className="cta-title">{section.title}</h2>
              <p className="cta-text">{section.description}</p>
              <div className="cta-buttons">
                <button className="primary-cta" onClick={Book}>
                  {section.button1}
                </button>
                <button className="secondary-cta">
                  {section.button2}
                </button>
              </div>
            </section>
          )
        );

      default:
        return null;
    }
  };

  // Check if we have mission and vision in intro section
  const introSection = sections.find(s => s.type === 'intro');
  const hasMissionVision = introSection && (introSection.ourMission || introSection.ourVision);

  if (loading) {
    return <LoadingComman />;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="hospital-about">
      <div className="about-content-container">
        {/* Render all sections in displayOrder */}
        {sections.map((section, index) => {
          if (section.type === 'intro' && hasMissionVision) {
            return (
              <React.Fragment key={index}>
                {renderSection(section, index)}
                {/* Mission and Vision Section */}
                <div className="two-column-section">
                  {introSection.ourMission && (
                    <section className="mission-section animate-on-scroll">
                      <h2 className="section-title">Our Mission</h2>
                      <p className="mission-text">{introSection.ourMission}</p>
                    </section>
                  )}
                  {introSection.ourVision && (
                    <section className="vision-section animate-on-scroll">
                      <h2 className="section-title">Our Vision</h2>
                      <p className="vision-text">{introSection.ourVision}</p>
                    </section>
                  )}
                </div>
              </React.Fragment>
            );
          }
          return renderSection(section, index);
        })}
      </div>
    </div>
  );
}

export default HospitalAbout;