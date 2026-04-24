'use client';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import "./MedicalRecords.scss";
import { fetchAllMedicalRecords } from '@/app/services/api';
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import { FaEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";

function MedicalRecords() {
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedRecordId, setExpandedRecordId] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [recordsPerPage] = useState(5);

  // Truncate description function
  const truncateDescription = (description, maxLength = 40) => {
    if (!description) return "";
    return description.length > maxLength
      ? description.slice(0, maxLength) + "..."
      : description;
  };

  useEffect(() => {
    const loadMedicalRecords = async () => {
      try {
        const records = await fetchAllMedicalRecords(userId);
        if (records) {
          const sorted = records.sort((a, b) => b.recordId - a.recordId);
          setMedicalRecords(sorted);
          setCurrentPage(0);
        }

        else {
          setError("Failed to load medical records");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadMedicalRecords();
    }
  }, [userId]);

  function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  const toggleRecordExpansion = (recordId) => {
    setExpandedRecordId(expandedRecordId === recordId ? null : recordId);
  };

  const indexOfLastRecord = (currentPage + 1) * recordsPerPage;
  const indexOfFirstRecord = currentPage * recordsPerPage;
  const currentRecords = medicalRecords.slice(indexOfFirstRecord, indexOfLastRecord);
  const pageCount = Math.ceil(medicalRecords.length / recordsPerPage);

  if (loading) {
    return <div className="medical-records-loading">Loading medical records...</div>;
  }

  if (error) {
    return <div className="medical-records-error">Error: {error}</div>;
  }

  if (medicalRecords.length === 0) {
    return <div className="medical-records-empty">No medical records found</div>;
  }

  return (
    <div className="medical-records">
      <h1 className="medical-records-title">Medical Records</h1>
      <div className="table-container">
        <table className="medical-records-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Date</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentRecords.map(record => (
              <React.Fragment key={record.recordId}>
                <tr className="record-row">
                  <td className="record-title">{truncateDescription(record.title, 20)}</td>
                  <td className="record-type">
                    <span className={`type-badge ${record.recordType}`}>
                      {record.recordType}
                    </span>
                  </td>
                  <td className="record-date">{formatDate(record.recordDate)}</td>

                  <td className="record-description">
                    {truncateDescription(record.description, 20) || 'No details available'}
                  </td>
                  <td className="record-actions">
                    <button
                      className="expand-btn"
                      onClick={() => toggleRecordExpansion(record.recordId)}
                      aria-label={expandedRecordId === record.recordId ? "Collapse details" : "Expand details"}
                    >
                      {expandedRecordId === record.recordId ? <FaRegEyeSlash /> : <FaEye />}
                    </button>
                  </td>
                </tr>
                {expandedRecordId === record.recordId && (
                  <tr className="expanded-details">
                    <td colSpan="5">
                      <div className="details-content">
                        <div className="full-details-grid">
                          <div className="detail-row">
                            <div className="detail-section">
                              <h4>Title:</h4>
                              <p>{record.title}</p>
                            </div>
                            <div className="detail-section">
                              <h4>Description:</h4>
                              <p>{record.description || 'No details available'}</p>
                            </div>

                          </div>
                        </div>

                        {record.labTest && record.labTest.length > 0 && (
                          <div className="lab-tests-section">
                            <h4>Lab Tests</h4>
                            <div className="lab-tests-grid">
                              {record.labTest.map((test, index) => (
                                <div key={index} className="lab-test-card">
                                  <div className="lab-test-header">
                                    <h5>{test.testName}</h5>
                                  </div>
                                  <div className="lab-test-details">
                                    <div className="detail-row">
                                      <span className="detail-label">Lab Name:</span>
                                      <span className="detail-value">{test.labName || 'N/A'}</span>
                                    </div>
                                    <div className="detail-row">
                                      <span className="detail-label">Test Date:</span>
                                      <span className="detail-value">{formatDate(test.testDate)}</span>
                                    </div>
                                    {test.resultDate && (
                                      <div className="detail-row">
                                        <span className="detail-label">Result Date:</span>
                                        <span className="detail-value">{formatDate(test.resultDate)}</span>
                                      </div>
                                    )}
                                    {test.results && (
                                      <div className="detail-row">
                                        <span className="detail-label">Results:</span>
                                        <span className="detail-value">{test.results}</span>
                                      </div>
                                    )}
                                    {test.notes && (
                                      <div className="detail-row">
                                        <span className="detail-label">Notes:</span>
                                        <span className="detail-value">{test.notes}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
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

export default MedicalRecords;