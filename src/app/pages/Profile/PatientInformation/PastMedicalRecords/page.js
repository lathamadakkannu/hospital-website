'use client';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchAllPastMedicalHistories } from '@/app/services/api';
import "./PastMedicalRecords.scss";
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import { FaEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";

function PastMedicalRecords() {
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedRecordId, setExpandedRecordId] = useState(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [recordsPerPage] = useState(6);

  useEffect(() => {
    const loadPastMedicalHistories = async () => {
      try {
        const records = await fetchAllPastMedicalHistories(userId);
        if (records) {
          const sorted = records.sort((a, b) => b.historyId - a.historyId);
          setHistories(sorted);
          setCurrentPage(0);
        }

        else {
          setError("Failed to load past medical histories");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadPastMedicalHistories();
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

  const truncateDescription = (description, maxLength = 40) => {
    if (!description) return "";
    return description.length > maxLength
      ? description.slice(0, maxLength) + "..."
      : description;
  };

  const toggleRecordExpansion = (historyId) => {
    setExpandedRecordId(expandedRecordId === historyId ? null : historyId);
  };

  const indexOfLastRecord = (currentPage + 1) * recordsPerPage;
  const indexOfFirstRecord = currentPage * recordsPerPage;
  const currentRecords = histories.slice(indexOfFirstRecord, indexOfLastRecord);
  const pageCount = Math.ceil(histories.length / recordsPerPage);

  if (loading) {
    return <div className="past-medical-records-loading">Loading past medical records...</div>;
  }

  if (error) {
    return <div className="past-medical-records-error">Error: {error}</div>;
  }

  if (histories.length === 0) {
    return <div className="past-medical-records-empty">No past medical records found</div>;
  }

  return (
    <div className="past-medical-records">
      <h1 className="past-medical-records-title">Past Medical History</h1>

      <div className="table-container">
        <table className="past-medical-records-table">
          <thead>
            <tr>
              <th>Condition</th>
              <th>Diagnosis Date</th>
              <th>Treatment</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentRecords.map(history => (
              <React.Fragment key={history.historyId}>
                <tr className="record-row">
                  <td className="condition-name">{history.conditionName}</td>
                  <td className="diagnosis-date">{formatDate(history.diagnosisDate)}</td>
                  <td className="treatment-preview">
                    {truncateDescription(history.treatment, 20)}
                  </td>
                  <td className="notes-preview">
                    {truncateDescription(history.notes, 20)}
                  </td>
                  <td className="record-actions">
                    <button
                      className="expand-btn"
                      onClick={() => toggleRecordExpansion(history.historyId)}
                      aria-label={expandedRecordId === history.historyId ? "Collapse details" : "Expand details"}
                    >
                      {expandedRecordId === history.historyId ? <FaRegEyeSlash /> : <FaEye />}
                    </button>
                  </td>
                </tr>
                {expandedRecordId === history.historyId && (
                  <tr className="expanded-details">
                    <td colSpan="5">
                      <div className="details-content">
                        <div className="two-column-grid">
                          {/* First row: Condition and Date */}
                          <div className="grid-row">
                            <div className="grid-item">
                              <h4>Condition:</h4>
                              <p>{history.conditionName}</p>
                            </div>
                            <div className="grid-item">
                              <h4>Diagnosis Date:</h4>
                              <p>{formatDate(history.diagnosisDate)}</p>
                            </div>
                          </div>

                          <div className="grid-row">
                            <div className="grid-item">
                              <h4>Treatment:</h4>
                              <p>{history.treatment || 'No treatment details available'}</p>
                            </div>
                            <div className="grid-item">
                              <h4>Notes:</h4>
                              <p>{history.notes || 'No notes available'}</p>
                            </div>
                          </div>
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

export default PastMedicalRecords;