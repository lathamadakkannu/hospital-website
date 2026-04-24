'use client';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchAllAllergies } from '@/app/services/api';
import "./Allergy.scss";
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import { FaEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";

function Allergy() {
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const [allergies, setAllergies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedAllergyId, setExpandedAllergyId] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [allergiesPerPage] = useState(6);

  useEffect(() => {
    const loadAllergies = async () => {
      try {
        const records = await fetchAllAllergies(userId);

        if (records) {
          const sorted = records.sort((a, b) => b.allergyId - a.allergyId);
          setAllergies(sorted);
          setCurrentPage(0);
        } else {
          setError("Failed to load allergy records");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadAllergies();
    }
  }, [userId]);

  function formatDate(dateString) {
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

  const toggleAllergyExpansion = (allergyId) => {
    setExpandedAllergyId(expandedAllergyId === allergyId ? null : allergyId);
  };

  const indexOfLastAllergy = (currentPage + 1) * allergiesPerPage;
  const indexOfFirstAllergy = currentPage * allergiesPerPage;
  const currentAllergies = allergies.slice(indexOfFirstAllergy, indexOfLastAllergy);
  const pageCount = Math.ceil(allergies.length / allergiesPerPage);

  if (loading) {
    return <div className="allergy-records-loading">Loading allergy records...</div>;
  }
  if (error) {
    return <div className="allergy-records-error">Error: {error}</div>;
  }
  if (allergies.length === 0) {
    return <div className="allergy-records-empty">No allergy records found</div>;
  }

  return (
    <div className="allergy-records">
      <h1 className="allergy-records-title">Allergy Records</h1>
      <div className="table-container">
        <table className="allergy-records-table">
          <thead>
            <tr>
              <th>Allergen</th>
              <th>Onset Date</th>
              <th>Reaction</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentAllergies.map(allergy => (
              <React.Fragment key={allergy.allergyId}>
                <tr className="record-row">
                  <td className="allergen-name">
                    {truncateDescription(allergy.allergen, 20) || 'No reaction details'}
                  </td>
                  <td className="onset-date">{formatDate(allergy.onsetDate)}</td>
                  <td className="reaction-preview">
                    {truncateDescription(allergy.reaction, 20) || 'No reaction details'}
                  </td>
                  <td className="notes-preview">
                    {truncateDescription(allergy.notes, 20) || 'No notes'}
                  </td>
                  <td className="record-actions">
                    <button
                      className="expand-btn"
                      onClick={() => toggleAllergyExpansion(allergy.allergyId)}
                      aria-label={expandedAllergyId === allergy.allergyId ? "Collapse details" : "Expand details"}
                    >
                      {expandedAllergyId === allergy.allergyId ? <FaRegEyeSlash /> : <FaEye />}
                    </button>
                  </td>
                </tr>
                {expandedAllergyId === allergy.allergyId && (
                  <tr className="expanded-details">
                    <td colSpan="5">
                      <div className="details-content">
                        <div className="full-details-grid">
                          <div className="detail-row">
                            <div className="detail-section">
                              <h4>Allergen:</h4>
                              <p>{allergy.allergen}</p>
                            </div>

                            <div className="detail-section">
                              <h4>Severity:</h4>
                              <p>{allergy.severity}</p>
                            </div>

                          </div>
                          <div className="detail-row">
                            <div className="detail-section">
                              <h4>Reaction:</h4>
                              <p>{allergy.reaction || 'No reaction details available'}</p>
                            </div>
                            <div className="detail-section">
                              <h4>Notes:</h4>
                              <p>{allergy.notes || 'No notes available'}</p>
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

export default Allergy;