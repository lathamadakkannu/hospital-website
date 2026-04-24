"use client";
import React, { useEffect, useState } from 'react';
import {
    fetchHomePageSection1,
    fetchHomePageSection2,
    fetchHomePageSection3,
    fetchHomePageSection4,
    fetchHomePageSection5,
} from '@/app/services/api';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';
import {
    FaHeartPulse,
    FaBrain,
    FaUserDoctor,
    FaHospital,
    FaBriefcaseMedical
} from "react-icons/fa6";
import { GiMedicinePills } from "react-icons/gi";
import { FaClinicMedical, FaAmbulance } from "react-icons/fa";
import { useRouter } from 'next/navigation';

function HomePage() {
    
    const router = useRouter();
    const [heroData, setHeroData] = useState(null);
    const [section2Data, setSection2Data] = useState(null);
    const [section3Data, setSection3Data] = useState(null);
    const [section4Data, setSection4Data] = useState(null);
    const [section5Data, setSection5Data] = useState(null);
    const [sortedSection2Cards, setSortedSection2Cards] = useState([]);
    const [sortedSection3Cards, setSortedSection3Cards] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const serviceIcons = {
        "General Medicine": <FaHeartPulse className="service-icon" />,
        "Cardiology": <FaHeartPulse className="service-icon" />,
        "Neurology": <FaBrain className="service-icon" />,
        "ENT": <FaUserDoctor className="service-icon" />,
        "Primary Care": <FaUserDoctor className="service-icon" />,
        "Emergency Care": <FaAmbulance className="service-icon" />,
        "First Aid": <FaBriefcaseMedical className="service-icon" />,
        "Clinics": <FaClinicMedical className="service-icon" />,
        "Pharmacy": <GiMedicinePills className="service-icon" />,
        "default": <FaHospital className="service-icon" />
    };

    const loadImage = (src) => {
        return src || "/default-images/default-placeholder.jpg";
    };

    useEffect(() => {
        const fetchAllData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const [
                    heroResponse,
                    section2Response,
                    section3Response,
                    section4Response,
                    section5Response,
                ] = await Promise.all([
                    fetchHomePageSection1(),
                    fetchHomePageSection2(),
                    fetchHomePageSection3(),
                    fetchHomePageSection4(),
                    fetchHomePageSection5(),
                ]);

                // Process all responses
                setHeroData(Array.isArray(heroResponse) ? heroResponse[0] : heroResponse);
                setSection2Data(Array.isArray(section2Response) ? section2Response[0] : section2Response);
                setSection3Data(Array.isArray(section3Response) ? section3Response[0] : section3Response);
                setSection4Data(Array.isArray(section4Response) ? section4Response[0] : section4Response);
                setSection5Data(Array.isArray(section5Response) ? section5Response[0] : section5Response);

            } catch (err) {
                console.error("Error fetching data:", err);
                setError("Failed to load data. Please try again later.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllData();
    }, []);

    // Sort Section 2 cards by displayOrder
    useEffect(() => {
        if (section2Data?.homePageSection2Card) {
            const sortedCards = [...section2Data.homePageSection2Card].sort((a, b) => {
                const orderA = a.displayOrder || 9999;
                const orderB = b.displayOrder || 9999;
                return orderA - orderB;
            });
            setSortedSection2Cards(sortedCards);
        }
    }, [section2Data]);

    // Sort Section 3 cards by displayOrder
    useEffect(() => {
        if (section3Data?.homePageSection3Card) {
            const sortedCards = [...section3Data.homePageSection3Card].sort((a, b) => {
                const orderA = a.displayOrder || 9999;
                const orderB = b.displayOrder || 9999;
                return orderA - orderB;
            });
            setSortedSection3Cards(sortedCards);
        }
    }, [section3Data]);

    const getServiceIcon = (serviceTitle) => {
        if (!serviceTitle) return serviceIcons.default;

        const iconKey = Object.keys(serviceIcons).find(key =>
            serviceTitle.toLowerCase().includes(key.toLowerCase())
        );
        return iconKey ? serviceIcons[iconKey] : serviceIcons.default;
    };

    if (isLoading) {
        return <LoadingComman />;
    }

    if (error) {
        return (
            <div className="error-container">
                <p className="error-message">{error}</p>
            </div>
        );
    }


    const handleViewProfile = (doctorId) => {
        router.push(`/pages/Doctors/DoctorView?id=${doctorId}`);
    };

    return (
        <div className="home">
            {/* Hero Section */}
            {heroData && (
                <section className="hero">
                    <div className="hero-content">
                        <div className="hero-text">
                            <p className="sub-title">{heroData.title}</p>
                            <h1 className="main-title">
                                {heroData.shortDescription}
                            </h1>
                            <p className="hero-description">
                                {heroData.description}
                            </p>
                            <a href="/pages/BookConsultation" className="button primary">
                                {heroData.button || "Book Consultation"}
                            </a>
                        </div>
                        {heroData.imageUrl && (
                            <div className="profile-image-content">
                                <img
                                    src={loadImage(heroData.imageUrl)}
                                    alt="Doctor"
                                    width={400}
                                    height={400}
                                    className="profile-image"
                                    loading="eager"
                                />
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Why Choose Us Section */}
            {section2Data && (
                <section className="choose-us">
                    <div className='section-title'>
                        {section2Data?.title && (() => {
                            const [firstPart, ...rest] = section2Data.title.split(' ');
                            return (
                                <h2 className="section-head1">
                                    {firstPart} <span>{rest.join(' ')}</span>
                                </h2>
                            );
                        })()}

                        <p className='section-head2'>
                            {section2Data.description}
                        </p>
                    </div>
                    {sortedSection2Cards.length > 0 && (
                        <div className="cards-row">
                            {sortedSection2Cards.map((item) => (
                                <div key={item.id} className="choose-card">
                                    {item.imageUrl && (
                                        <div className="cardimg-container">
                                            <img
                                                src={loadImage(item.imageUrl)}
                                                alt={item.title}
                                                width={300}
                                                height={200}
                                                className="card-img"
                                                loading="eager"
                                            />
                                        </div>
                                    )}
                                    <h3 className="card-title">{item.title}</h3>
                                    <p className="card-description">{item.description}</p>
                                    {/* Optional: Display order badge for debugging */}
                                    {/* {item.displayOrder && <div className="display-order-badge">Order: {item.displayOrder}</div>} */}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Our Services Section */}
            {section3Data && (
                <section className="services">
                    <div className='section-tittle'>
                        {section3Data?.title && (() => {
                            const [firstPart, ...rest] = section3Data.title.split(' ');
                            return (
                                <h2 className="section-head1">
                                    {firstPart} <span>{rest.join(' ')}</span>
                                </h2>
                            );
                        })()}

                        <p className='section-head2'>
                            {section3Data.description}
                        </p>
                    </div>
                    {sortedSection3Cards.length > 0 && (
                        <div className="service-tabs">
                            {sortedSection3Cards.map((service) => (
                                <div key={service.id} className="service-card">
                                    <div className='icon-service'>
                                        {getServiceIcon(service.title)}
                                    </div>
                                    <h3 className="service-title">{service.title}</h3>
                                    <p className="service-description">{service.description}</p>
                                    {/* Optional: Display order badge for debugging */}
                                    {/* {service.displayOrder && <div className="display-order-badge">Order: {service.displayOrder}</div>} */}
                                    <a href={service.link || "#"} className="service-link">
                                        {service.button || "Learn More"}
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Meet Our Specialists Section */}
            {section4Data && (
                <section className="specialists">
                    <div className='section-tittle'>
                        {section4Data?.title && (() => {
                            const [firstPart, ...rest] = section4Data.title.split(' ');
                            return (
                                <h2 className="section-head1">
                                    {firstPart} <span>{rest.join(' ')}</span>
                                </h2>
                            );
                        })()}

                        <p className='section-head2'>
                            {section4Data.description}
                        </p>
                    </div>
                    {section4Data.doctors && section4Data.doctors.length > 0 && (
                        <div className="specialist-grid">
                            {section4Data.doctors.map((doctor, index) => (
                                <div key={index} className="doctor-card" onClick={() => handleViewProfile(doctor.doctorId)}>
                                    <img
                                        // src={loadImage(doctor.imageUrl)}
                                        src={
                                            doctor.userProfileUrl
                                                ? loadImage(doctor.userProfileUrl)
                                                : '/images/default.jpg'
                                        }
                                        alt={doctor.doctorName}
                                        width={200}
                                        height={200}
                                        className='specialist-img'
                                        loading="eager"
                                    />
                                    <h4 className="doctor-name">{doctor.doctorName}</h4>
                                    <p className="doctor-specialty">{doctor.specializationName}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Facilities Section */}
            {section5Data && (
                <section className="facilities">
                    <div className='section-tittle'>
                        {section5Data?.title && (() => {
                            const [firstPart, ...rest] = section5Data.title.split(' ');
                            return (
                                <h2 className="section-head1">
                                    {firstPart} <span>{rest.join(' ')}</span>
                                </h2>
                            );
                        })()}

                        <p className='section-head2'>
                            {section5Data.description}
                        </p>
                    </div>
                    {section5Data.homePage5Card && (
                        <div className="facility-grid">
                            {section5Data.homePage5Card.map((facility) => (
                                <img
                                    key={facility.id}
                                    src={loadImage(facility.imageUrl)}
                                    alt={`Facility ${facility.id}`}
                                    width={250}
                                    height={200}
                                    className='facility-img'
                                    loading="eager"
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default HomePage;