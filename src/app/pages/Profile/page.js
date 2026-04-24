"use client";
import React, { useState, useEffect, Suspense } from 'react';
import './Profile.scss';
import { CgProfile } from "react-icons/cg";
import { FaRegCalendarCheck } from "react-icons/fa6";
import { FaAmazonPay } from "react-icons/fa6";
import { useRouter, useSearchParams } from 'next/navigation';
import { FaBars } from 'react-icons/fa';
import { IoIosCloseCircleOutline } from "react-icons/io";
import UserProfile from './UserProfile/page';
import Appointments from './Appointments/page';
import Payment from './Payment/page';
import PatientInformation from './PatientInformation/page';
import { MdOutlineMedicalInformation } from "react-icons/md";

function ProfileContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeSection, setActiveSection] = useState('UserProfile');

    useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab && ['UserProfile', 'Appointments', 'Payment', 'PatientInformation'].includes(tab)) {
            setActiveSection(tab);
        }
    }, [searchParams]);

    const sectionTitles = {
        'UserProfile': '',
        'Appointments': 'Appointments',
        'Payment': 'Payment History',
        'PatientInformation': 'Patient Information'
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleSectionChange = (section) => {
        setActiveSection(section);

        if (window.innerWidth <= 854) {
            setIsSidebarOpen((prevState) => !prevState);
        }
    };

    return (
        <div className="profile">
            <div className="profile-container">
                <div className={`profile-sidenav ${isSidebarOpen ? 'open' : 'closed'}`}>
                    <div className="menu" onClick={toggleSidebar}>
                        <IoIosCloseCircleOutline />
                    </div>
                    <div className="sideNav-lists">
                        <div className={`sideNav-list ${activeSection === 'UserProfile' ? 'active' : ''}`}
                            onClick={() => handleSectionChange('UserProfile')}>
                            <CgProfile /> <p>User Profile</p>
                        </div>
                        <div className={`sideNav-list ${activeSection === 'Appointments' ? 'active' : ''}`}
                            onClick={() => handleSectionChange('Appointments')}>
                            <FaRegCalendarCheck /> <p>Appointments</p>
                        </div>
                        <div className={`sideNav-list ${activeSection === 'Payment' ? 'active' : ''}`}
                            onClick={() => handleSectionChange('Payment')}>
                            <FaAmazonPay /> <p>Payment History</p>
                        </div>
                        <div className={`sideNav-list ${activeSection === 'PatientInformation' ? 'active' : ''}`}
                            onClick={() => handleSectionChange('PatientInformation')}>
                            <MdOutlineMedicalInformation /> <p>Patient Information</p>
                        </div>
                    </div>
                </div>

                <div className="profile-content">
                    <div className="profile-head">
                        <div className="menu" onClick={toggleSidebar}>
                            <FaBars />
                        </div>
                        <div className="text">
                            <h2>{sectionTitles[activeSection]}</h2>
                        </div>
                    </div>
                    <div className="main-content">
                        {activeSection === 'UserProfile' && <UserProfile />}
                        {activeSection === 'Appointments' && <Appointments />}
                        {activeSection === 'Payment' && <Payment />}
                        {activeSection === 'PatientInformation' && <PatientInformation />}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Main component with Suspense wrapper
function ProfilePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ProfileContent />
        </Suspense>
    );
}

export default ProfilePage;
