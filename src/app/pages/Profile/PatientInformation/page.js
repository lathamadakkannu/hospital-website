'use client';
import React, { useState } from 'react';
import './PatientInformation.scss'; 
import MedicalRecords from './MedicalRecords/page';
import PastMedicalRecords from './PastMedicalRecords/page';
import Allergy from './Allergy/page';
import VitalSigns from './VitalSigns/page';

function PatientInformation() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    { id: 0, name: 'Medical Records' },
    { id: 1, name: 'Past Medical Records' },
    { id: 2, name: 'Allergy' },
    { id: 3, name: 'Vital Signs' }
  ];

  const renderTabContent = () => {
    switch(activeTab) {
      case 0:
        return <div className="tab-content"><MedicalRecords/></div>;
      case 1:
        return <div className="tab-content"><PastMedicalRecords/></div>;
      case 2:
        return <div className="tab-content"><Allergy/></div>;
      case 3:
        return <div className="tab-content"><VitalSigns/></div>;
      default:
        return <div className="tab-content">Select a tab</div>;
    }
  };

  return (
    <div className="patient-info-container">
      <div className="tabs-container">
        <div className="tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.name}
            </button>
          ))}
        </div>
        
        <div className="tab-content-container">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}

export default PatientInformation;