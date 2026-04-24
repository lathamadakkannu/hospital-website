"use client";
import React, { useState, useEffect } from 'react';
import "./Doctors.scss";
import { useRouter } from 'next/navigation';
import { getDoctorsBySpecialization, fetchAllSpecializations } from '../../services/api';
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';
import { FiX } from 'react-icons/fi';

function DoctorsPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [hasMounted, setHasMounted] = useState(false);


  const [currentPage, setCurrentPage] = useState(0);
  const [doctorsPerPage, setDoctorsPerPage] = useState(6);

  console.log(doctors);


  const calculateDoctorsPerPage = () => {
    const width = window.innerWidth;

    if (width >= 1444) {
      return 8;
    } else if (width >= 1024) {
      return 6;
    } else if (width >= 768) {
      return 4;
    } else {
      return 6;
    }
  };


  const getCurrentDayOfWeek = () => {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const today = new Date();
    return days[today.getDay()];
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';

    const [hours, minutes] = timeString.split(':');
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';

    hour = hour % 12;
    hour = hour ? hour : 12;

    return `${hour}:${minutes} ${ampm}`;
  };

  const formatTodayAvailability = (doctorAvailability) => {
    if (!doctorAvailability || doctorAvailability.length === 0) {
      return 'Not available';
    }

    const currentDay = getCurrentDayOfWeek();

    const todaySlot = doctorAvailability.find(
      slot => slot.dayOfWeek === currentDay && slot.activeStatus
    );

    if (!todaySlot) {
      return 'Not available today';
    }

    const startTime = formatTime(todaySlot.startTime);
    const endTime = formatTime(todaySlot.endTime);

    return `${startTime} - ${endTime}`;
  };


  useEffect(() => {
    const handleResize = () => {
      const newDoctorsPerPage = calculateDoctorsPerPage();
      if (newDoctorsPerPage !== doctorsPerPage) {
        setDoctorsPerPage(newDoctorsPerPage);
        setCurrentPage(0);
      }
    };

    if (typeof window !== 'undefined') {
      setDoctorsPerPage(calculateDoctorsPerPage());
    }

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, [doctorsPerPage]);

  useEffect(() => {
    setHasMounted(true);
    const fetchData = async () => {
      try {
        setLoading(true);
        const specs = await fetchAllSpecializations();
        setSpecializations(specs || []);

        const docs = await getDoctorsBySpecialization();
        setDoctors(docs || []);
        setAllDoctors(docs || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSpecializationChange = async (e) => {
    const specId = e.target.value;
    setSelectedSpecialization(specId);
    setCurrentPage(0);

    try {
      setLoading(true);
      if (specId === '') {
        setDoctors(allDoctors);
      } else {
        const filteredDocs = await getDoctorsBySpecialization(specId);
        setDoctors(filteredDocs || []);
      }
    } catch (error) {
      console.error("Error filtering doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
    setCurrentPage(0);
  };

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.doctorName.toLowerCase().includes(searchTerm) ||
      (Array.isArray(doctor.specializationNames) &&
        doctor.specializationNames.some(spec =>
          spec.toLowerCase().includes(searchTerm)
        ));
    return matchesSearch;
  });

  // Get current doctors for pagination
  const indexOfLastDoctor = (currentPage + 1) * doctorsPerPage;
  const indexOfFirstDoctor = currentPage * doctorsPerPage;
  const currentDoctors = filteredDoctors.slice(indexOfFirstDoctor, indexOfLastDoctor);
  const pageCount = Math.ceil(filteredDoctors.length / doctorsPerPage);

  const handleBookAppointment = (doctorId) => {
    router.push(`/pages/BookConsultation?doctorId=${doctorId}`);
  };

  const handleViewProfile = (doctorId) => {
    router.push(`/pages/Doctors/DoctorView?id=${doctorId}`);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedSpecialization('');
    setCurrentPage(0);
    setLoading(true);
    setDoctors(allDoctors);
    setTimeout(() => setLoading(false), 200);
  };

  if (!hasMounted) {
    return <LoadingComman />;
  }

  const getDoctorImage = (url) => {
  if (!url || url === "string" || url.trim() === "") {
    return "/images/default.jpg";
  }
  return url;
};


  return (
    <div className='doctors-page'>
      {loading && <LoadingComman />}

      <h1 className='page-title'>Our Doctors</h1>
      <p className='page-description'>
        Meet our team of highly qualified and experienced medical professionals dedicated to your health.
      </p>

      <div className='search-filter'>
        <input
          type='text'
          placeholder='Search by doctors name...'
          className='search-input'
          value={searchTerm}
          onChange={handleSearch}
          disabled={loading}
        />
        <select
          className='specialization-filter'
          value={selectedSpecialization}
          onChange={handleSpecializationChange}
          disabled={loading}
        >
          <option value="">All Specializations</option>
          {specializations.map(spec => (
            <option key={spec.specializationId} value={spec.specializationId}>
              {spec.name}
            </option>
          ))}
        </select>

        {(searchTerm || selectedSpecialization) && (
          <button
            className='btn-clear-filters'
            onClick={handleClearFilters}
            disabled={loading}
            aria-label="Clear filters"
            style={{
              marginLeft: '12px',
              padding: '6px',
              borderRadius: '50%',
              border: '1px solid #ccc',
              background: '#f7f7f7',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
            }}
          >
            <FiX size={18} />
          </button>

        )}
      </div>

      {filteredDoctors.length === 0 && !loading ? (
        <div className='no-results'>
          <p>No doctors found matching your criteria</p>
        </div>
      ) : (
        <>
          <div className='doctors-grid'>
            {currentDoctors.map(doctor => (
              <div key={doctor.doctorId} className='doctor-card'>
                <div className='doctor-image-container'>
                  <img
                   src={getDoctorImage(doctor.userProfileUrl)}
                    alt={doctor.doctorName}
                    width={300}
                    height={300}
                    className='doctor-image'
                    loading="lazy"
                  />
                </div>

                <div className='doctor-details'>
                  <h2 className='doctor-name'>{doctor.doctorName}</h2>
                  <div className='doctor-bio'>
                    <div className='doctor-info'>
                      <p>
                        <strong>Specialization:</strong>
                        <span>
                          {doctor.primarySpecializationName || "General Practitioner"}
                        </span>
                      </p>
                      <p>
                        <strong>Experience:</strong>
                        <span>{doctor.yearsOfExperience || '5'} years</span>
                      </p>
                      <p>
                        <strong>Education:</strong>
                        <span>{doctor.courseDetails || 'MD, MBBS'}</span>
                      </p>
                      <p>
                        <strong>Availability:</strong>
                        <span>{formatTodayAvailability(doctor.doctorAvailability)}</span>
                      </p>


                    </div>
                  </div>

                  <div className='doctor-actions'>
                    <button
                      className='btn-book'
                      onClick={() => handleBookAppointment(doctor.doctorId)}
                      disabled={loading}
                    >
                      Book Appointment
                    </button>
                    <button
                      className='btn-profile'
                      onClick={() => handleViewProfile(doctor.doctorId)}
                      disabled={loading}
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pageCount > 1 && (
            <Pagination
              currentPage={currentPage}
              pageCount={pageCount}
              setCurrentPage={setCurrentPage}
              disabled={loading}
            />
          )}
        </>
      )}
    </div>
  );
}

export default DoctorsPage;