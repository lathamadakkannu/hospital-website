'use client';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchAllVitalSigns } from '@/app/services/api';
import "./VitalSigns.scss";
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import { FaEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";

function VitalSigns() {
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedRecordId, setExpandedRecordId] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [recordsPerPage] = useState(6);

  useEffect(() => {
    const loadVitalSigns = async () => {
      try {
        const records = await fetchAllVitalSigns(userId);
        if (records) {
          const sorted = records.sort((a, b) => b.vitalId - a.vitalId);
          setVitals(sorted);
          setCurrentPage(0);
        }
        else {
          setError("Failed to load vital signs");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (userId) {
      loadVitalSigns();
    }
  }, [userId]);

  const toggleRecordExpansion = (vitalId) => {
    setExpandedRecordId(expandedRecordId === vitalId ? null : vitalId);
  };

  const indexOfLastRecord = (currentPage + 1) * recordsPerPage;
  const indexOfFirstRecord = currentPage * recordsPerPage;
  const currentVitals = vitals.slice(indexOfFirstRecord, indexOfLastRecord);
  const pageCount = Math.ceil(vitals.length / recordsPerPage);

  const formatBloodGroup = (bloodGroup) => {
    if (!bloodGroup) return 'N/A';

    return bloodGroup
      .replace('_POSITIVE', '+')
      .replace('_NEGATIVE', '-');
  };


  if (loading) {
    return <div className="vital-signs-loading">Loading vital signs...</div>;
  }
  if (error) {
    return <div className="vital-signs-error">Error: {error}</div>;
  }
  if (vitals.length === 0) {
    return <div className="vital-signs-empty">No vital signs records found</div>;
  }

  return (
    <div className="vital-signs">
      <h1 className="vital-signs-title">Vital Signs</h1>
      <div className="table-container">
        <table className="vital-signs-table">
          <thead>
            <tr>
              <th>Recorded By</th>
              <th>Height(cm)</th>
              <th>Weight(kg)</th>
              <th>BP</th>
              <th>Temperature(°C)</th>
              <th>Pulse(bpm)</th>
              <th>Blood Group</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentVitals.map(vital => (
              <React.Fragment key={vital.vitalId}>
                <tr className="record-row">
                  <td className="employee-name" data-label="Recorded By">{vital.employeeName}</td>
                  <td className="height" data-label="Height">{vital.height}</td>
                  <td className="weight" data-label="Weight">{vital.weight}</td>
                  <td className="blood-pressure" data-label="Blood Pressure">{vital.bloodPressure}</td>
                  <td className="temperature" data-label="Temperature">{vital.temperature}</td>
                  <td className="pulse" data-label="Pulse">{vital.pulseRate}</td>
                  <td className="blood-group" data-label="Blood Group">{formatBloodGroup(vital.bloodGroup)}</td>

                  <td className="record-actions" data-label="Actions">
                    <button
                      className="expand-btn"
                      onClick={() => toggleRecordExpansion(vital.vitalId)}
                      aria-label={expandedRecordId === vital.vitalId ? "Collapse details" : "Expand details"}
                    >
                      {expandedRecordId === vital.vitalId ? <FaRegEyeSlash /> : <FaEye />}
                    </button>
                  </td>
                </tr>
                {expandedRecordId === vital.vitalId && (
                  <tr className="expanded-details">
                    <td colSpan="9">
                      <div className="details-content">
                        <div className="full-details two-column-grid-vitals">
                          <div className="detail-section">
                            <h4>Recorded By:</h4>
                            <p>{vital.employeeName}</p>
                          </div>

                          <div className="detail-section">
                            <h4>Height (cm):</h4>
                            <p>{vital.height}</p>
                          </div>
                          <div className="detail-section">
                            <h4>Weight (kg):</h4>
                            <p>{vital.weight} </p>
                          </div>
                          <div className="detail-section">
                            <h4>Blood Pressure:</h4>
                            <p>{vital.bloodPressure}</p>
                          </div>
                          <div className="detail-section">
                            <h4>Temperature (°C):</h4>
                            <p>{vital.temperature} </p>
                          </div>
                          <div className="detail-section">
                            <h4>Pulse Rate (bpm):</h4>
                            <p>{vital.pulseRate}</p>
                          </div>
                          <div className="detail-section">
                            <h4>Blood Group:</h4>
                            <p>{formatBloodGroup(vital.bloodGroup)}</p>
                          </div>
                          <div className="detail-section">
                            <h4>Oxygen Level (%):</h4>
                            <p>{vital.oxygenLevel}</p>
                          </div>

                        </div>
                        <div className="detail-section full-width" style={{ paddingTop: '8px' }}>
                          <h4>Notes:</h4>
                          <p>{vital.notes || 'No additional notes'}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {pageCount > 1 && (
        <Pagination
          currentPage={currentPage}
          pageCount={pageCount}
          setCurrentPage={setCurrentPage}
          disabled={loading}
        />
      )}
    </div>
  );
}

export default VitalSigns;