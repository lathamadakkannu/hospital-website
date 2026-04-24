"use client";
import React, { useState, useEffect } from 'react';
import "./Service.scss";
import { MdEmergency } from "react-icons/md";
import { FaHeartCircleBolt } from "react-icons/fa6";
import { FaHandsHoldingChild } from "react-icons/fa6";
import { LiaCutSolid } from "react-icons/lia";
import { PiBrainBold } from "react-icons/pi";
import { MdBabyChangingStation } from "react-icons/md";
import { fetchServicePage1, fetchServicePage2 } from '@/app/services/api';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';
import { useRouter } from 'next/navigation';

function page() {
  const router = useRouter();
  const [servicePage1Data, setServicePage1Data] = useState(null);
  const [servicePage2Data, setServicePage2Data] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredServices, setFilteredServices] = useState([]);

  const iconMap = {
    "Emergency Care": <MdEmergency/>,
    "Cardiology": <FaHeartCircleBolt/>,
    "Pediatrics": <FaHandsHoldingChild/>,
    "Orthopedics": <LiaCutSolid/>,
    "Neurology": <PiBrainBold/>,
    "Maternity": <MdBabyChangingStation/>
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [page1Data, page2Data] = await Promise.all([
          fetchServicePage1(),
          fetchServicePage2()
        ]);
        
        setServicePage1Data(page1Data);
        setServicePage2Data(page2Data);
      } catch (err) {
        setError('Failed to load services data');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (servicePage1Data?.[0]?.servicePage1Card) {
      const filtered = searchTerm.trim() === '' 
        ? [] 
        : servicePage1Data[0].servicePage1Card.filter(service => 
            service.title.toLowerCase().includes(searchTerm.toLowerCase())
          );
      setFilteredServices(filtered);
    }
  }, [searchTerm, servicePage1Data]);

  const handleResetSearch = () => {
    if (searchTerm.trim()) {
      setSearchTerm('');
      setFilteredServices([]);
    }
  };

  if (loading) {
    return <LoadingComman/>;
  }

  if (error) {
    return (
      <div className="services-page">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  const handleViewService = (id) => {
    router.push(`/pages/Service/ViewServices?id=${id}`);
  };

  const page1Content = servicePage1Data && servicePage1Data.length > 0 ? servicePage1Data[0] : null;
  const page2Content = servicePage2Data && servicePage2Data.length > 0 ? servicePage2Data[0] : null;

 const servicesToDisplay = searchTerm.trim() ? filteredServices : page1Content?.servicePage1Card;

  return (
    <div className="services-page">
      <div className="services-header">
        <h1 className="services-title">
          {page1Content?.title || "Our Hospital Services"}
        </h1>
        <p className="services-subtitle">
          {page1Content?.shortDescription || "Comprehensive healthcare services for all your needs"}
        </p>
        
       <div className="search-container">
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button 
            className={`search-button ${!searchTerm.trim() ? 'disabled' : ''}`} 
            onClick={handleResetSearch}
            disabled={!searchTerm.trim()}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="services-grid">
        {servicesToDisplay?.length > 0 ? (
          servicesToDisplay.map((service, index) => (
            <div className="service-card" key={service.id || index}>
              <div className="service-icon">
                {iconMap[service.title] || <MdEmergency/>}
              </div>
              <h2 className="service-name">{service.title}</h2>
              <p className="service-description">{service.shortDescription}</p>
              <button 
                onClick={() => handleViewService(service.id)} 
                className="learn-more"
              >
                {service.button || "Learn More"}
              </button>
            </div>
          ))
        ) : (
          <div className="no-results">
            {searchTerm.trim() ? "No services found matching your search." : "No services available."}
          </div>
        )}
      </div>

      {page2Content && (
        <div className="additional-services">
          <h2 className="additional-title">{page2Content.title}</h2>
          <div className="service-list">
            {page2Content.point1 && <p className="service-item">{page2Content.point1}</p>}
            {page2Content.point2 && <p className="service-item">{page2Content.point2}</p>}
            {page2Content.point3 && <p className="service-item">{page2Content.point3}</p>}
            {page2Content.point4 && <p className="service-item">{page2Content.point4}</p>}
            {page2Content.point5 && <p className="service-item">{page2Content.point5}</p>}
            {page2Content.point6 && <p className="service-item">{page2Content.point6}</p>}
            {page2Content.point7 && <p className="service-item">{page2Content.point7}</p>}
            {page2Content.point8 && <p className="service-item">{page2Content.point8}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default page;