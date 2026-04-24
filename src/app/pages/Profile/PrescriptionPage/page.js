"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { FaArrowLeft, FaFilePdf, FaPills, FaStethoscope, FaCalendarAlt, FaUserMd, FaPhone, FaIdCard, FaClock, FaStickyNote } from "react-icons/fa";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import "./Prescription.scss";

import {
  fetchPrescriptionPanelByAppointmentId,
  fetchAllPrescriptionItems,
  fetchAllFollowUpAppointments,
  fetchAllPatientVisitDetails,
} from "@/app/services/api";

import LoadingComman from "@/app/components/LoadingComman/LoadingComman";
import AlertMsg from "@/app/components/AlertMsg/AlertMsg";
import Pagination from "@/app/Utils/Pagenation/Pagenation";

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear()}`;
};

const getTimingDisplay = (timing) => {
  if (!timing) return "-";
  return timing
    .replace(/_/g, " ")
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

const displayValue = (v) => (v ? v : "-");

const DEFAULT_INSTRUCTION = "Take the medicine properly as advised by the doctor";

const getInstructionText = (itemInstruction, prescriptionInstruction) => {
  const isEmptyOrNull = (value) => {
    return value === null || value === undefined ||
      (typeof value === 'string' && value.trim() === "");
  };

  if (!isEmptyOrNull(itemInstruction) && itemInstruction !== "string") {
    return itemInstruction.trim();
  }

  if (!isEmptyOrNull(prescriptionInstruction) && prescriptionInstruction !== "string") {
    return prescriptionInstruction.trim();
  }

  return DEFAULT_INSTRUCTION;
};

const exportToPDF = async (prescription, items, visitDetails, followUps) => {
  if (!prescription) {
    alert("No data to export");
    return;
  }

  const formatFrequency = (frequency) => {
    if (!frequency) return "-";

    if (Array.isArray(frequency)) {
      return frequency
        .map(freq => {
          return freq.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
        })
        .join(", ");
    }

    return frequency
      .split(',')
      .map(freq => {
        return freq.trim().toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
      })
      .join(", ");
  };

  const formatRoute = (route) => {
    if (!route) return "Oral";
    return route
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase())
      .trim();
  };

  const getTimingDisplay = (timing) => {
    if (!timing) return "Before Meals";
    return timing
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase())
      .trim();
  };

  const doc = new jsPDF("p", "mm", "a4");

  doc.setFillColor(44, 95, 141);
  doc.rect(0, 0, 210, 35, "F");
  doc.setTextColor(255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Medical Prescription", 14, 22);

  const cardY = 45;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, cardY, 182, 60, 3, 3, "F");

  doc.setTextColor(0);
  doc.setFontSize(12);

  let y = cardY + 12;

  doc.setFont("helvetica", "bold");
  doc.text("Prescribed Date:", 18, y);
  doc.setFont("helvetica", "normal");
  doc.text(formatDate(prescription.prescribedDate), 55, y);

  doc.setFont("helvetica", "bold");
  const validUntilLabel = "Valid Until:";
  const validUntilValue = formatDate(prescription.validUntil);

  const labelWidth = doc.getTextWidth(validUntilLabel);
  const valueWidth = doc.getTextWidth(validUntilValue);

  const rightX = 196 - valueWidth;
  doc.text(validUntilLabel, rightX - labelWidth - 4, y);
  doc.setFont("helvetica", "normal");
  doc.text(validUntilValue, rightX, y);

  y += 10;
  doc.setFont("helvetica", "bold");
  doc.text(`Patient Name: ${prescription.userName || "-"}`, 18, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.text(`Age: ${prescription.age || "-"}`, 18, y);

  y += 8;
  doc.text(`Gender: ${prescription.gender || "-"}`, 18, y);

  y += 8;
  doc.text(`Contact: ${prescription.phone || "-"}`, 18, y);

  let currentY = cardY + 70;

  if (visitDetails?.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Diagnosis & Clinical Notes", 14, currentY);
    currentY += 8;

    visitDetails.forEach(v => {
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Diagnosis:", 14, currentY);
      doc.setFont("helvetica", "normal");
      doc.text(v.diagnosis || "-", 45, currentY);
      currentY += 7;

      if (v.visitDescription) {
        doc.setFont("helvetica", "bold");
        doc.text("Notes:", 14, currentY);
        doc.setFont("helvetica", "normal");
        const notes = doc.splitTextToSize(v.visitDescription || "-", 150);
        doc.text(notes, 35, currentY);
        currentY += notes.length * 5 + 6;
      }
    });

    currentY += 4;
  }

  if (items?.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Prescribed Medications", 14, currentY);
    currentY += 8;

    autoTable(doc, {
      startY: currentY,
      head: [[
        "Medicine",
        "Dosage",
        "Frequency",
        "Duration",
        "Timing",
        "Route"
      ]],
      body: items.map(i => [
        i.medicineName || "-",
        i.dosage || "-",
        formatFrequency(i.frequency), 
        i.duration || "-",
        getTimingDisplay(i.timing),
        formatRoute(i.route) 
      ]),
      theme: "striped",
      headStyles: {
        fillColor: [44, 95, 141],
        textColor: 255,
        fontStyle: "bold",
        fontSize: 10
      },
      styles: {
        fontSize: 9,
        cellPadding: 4
      },
      margin: { top: 10, bottom: 10 }
    });

    currentY = doc.lastAutoTable.finalY + 15;

    const instruction = getInstructionText(
      items[0]?.specialInstructions,
      prescription?.specialInstructions
    );

    if (instruction) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Instructions:", 14, currentY);
      currentY += 7;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      const instructionsText = doc.splitTextToSize(instruction, 180);
      doc.text(instructionsText, 14, currentY);
      currentY += instructionsText.length * 5 + 10;
    }
  }

  // Follow-up Section
  if (followUps?.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Follow-up Appointments", 14, currentY);
    currentY += 8;

    followUps.forEach(f => {
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Date:", 14, currentY);
      doc.setFont("helvetica", "normal");
      doc.text(formatDate(f.followUpDate), 35, currentY);
      currentY += 7;

      if (f.followUpReason) {
        doc.setFont("helvetica", "bold");
        doc.text("Reason:", 14, currentY);
        doc.setFont("helvetica", "normal");
        const reason = doc.splitTextToSize(f.followUpReason || "-", 150);
        doc.text(reason, 35, currentY);
        currentY += reason.length * 5 + 6;
      }
    });
  }

  const fileName = `Prescription_${prescription.userName || "Patient"}_${new Date()
    .toISOString()
    .split("T")[0]}.pdf`;

  doc.save(fileName);
};

const formatFrequencyForDisplay = (frequency) => {
  if (!frequency) return "-";

  if (Array.isArray(frequency)) {
    return frequency
      .map(freq => {
        return freq.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
      })
      .join(", ");
  }

  if (typeof frequency === 'string') {
    return frequency
      .split(',')
      .map(freq => {
        return freq.trim().toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
      })
      .join(", ");
  }

  return frequency;
};

export default function PrescriptionPage() {
  const [prescription, setPrescription] = useState(null);
  const [items, setItems] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [visitDetails, setVisitDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);

  const recordsPerPage = 6;
  const searchParams = useSearchParams();
  const router = useRouter();
  const appointmentId = searchParams.get("appointmentId");

  useEffect(() => {
    if (!appointmentId) {
      setError("Missing appointment id");
      setLoading(false);
      return;
    }

    Promise.all([
      fetchPrescriptionPanelByAppointmentId(appointmentId),
      fetchAllFollowUpAppointments(appointmentId),
      fetchAllPatientVisitDetails(appointmentId),
    ])
      .then(([p, f, v]) => {
        setPrescription(p);
        setFollowUps(f || []);
        setVisitDetails(v || []);
      })
      .catch(() => setError("Failed to load data"))
      .finally(() => setLoading(false));
  }, [appointmentId]);

  useEffect(() => {
    if (!prescription?.prescriptionId) return;
    fetchAllPrescriptionItems(prescription.prescriptionId)
      .then(res => setItems(Array.isArray(res) ? res : []));
  }, [prescription]);

  if (loading) return <LoadingComman fullscreen />;
  if (error) return <AlertMsg type="error" message={error} />;


  const currentItems = items.slice(
    currentPage * recordsPerPage,
    (currentPage + 1) * recordsPerPage
  );

  return (
    <div className="prescription-page">


      {/* Enhanced Header Banner */}
      <div className="prescription-banner">
        <div className="banner-content">
          <button className="banner-back-btn" onClick={() => router.push('/pages/Profile?tab=Appointments')}>
            <FaArrowLeft /> Back
          </button>
          <div className="banner-title-section">
            <h1 className="banner-title">Medical Prescription</h1>
            <p className="banner-subtitle">Complete prescription details and medication history</p>
          </div>
          <button
            className="export-btn"
            onClick={() => exportToPDF(prescription, items, visitDetails, followUps)}
          >
            <FaFilePdf /> Export PDF
          </button>
        </div>
      </div>

      <div className="prescription-wrapper">
        {/* Enhanced Patient Info Card */}
        <div className="patient-info-card">
          <div className="patient-header">

            <div className="patient-details">
              <h2 className="patient-name">{prescription?.userName || "Unknown Patient"}</h2>
              <div className="patient-meta-grid">

                <div className="meta-item">
                  <FaUserMd className="meta-icon" />
                  <span>{prescription?.age || "-"} yrs | {prescription?.gender || "-"}</span>
                </div>
                <div className="meta-item">
                  <FaPhone className="meta-icon" />
                  <span>{prescription?.phone || "-"}</span>
                </div>
                <div className="meta-item">
                  <FaClock className="meta-icon" />
                  <span>Prescribed Date: {formatDate(prescription?.prescribedDate)}</span>
                </div>

                <div className="meta-item">
                  <FaClock className="meta-icon" />
                  <span>Valid Until: {formatDate(prescription?.validUntil)}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Clinical Information Section */}
        {visitDetails.length > 0 && (
          <div className="clinical-section">
            <div className="section-header">
              <FaStethoscope className="section-icon" />
              <h3>Diagnosis & Clinical Notes</h3>
            </div>
            <div className="clinical-cards">
              {visitDetails.map((v, idx) => (
                <div key={v.visitDetailId || idx} className="clinical-card">
                  <div className="clinical-badge">Diagnosis {idx + 1}</div>
                  <div className="clinical-content">
                    <div className="diagnosis-label">Diagnosis</div>
                    <p className="diagnosis-text">{v.diagnosis}</p>
                    <div className="diagnosis-label">Clinical Notes</div>
                    <p className="notes-text">
                      {displayValue(v.visitDescription)}
                    </p>

                    <div className="date-stamp">
                      <FaCalendarAlt /> {formatDate(v.createdDate)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Medications Section */}
        <div className="medications-section">
          <div className="section-header">
            <FaPills className="section-icon" />
            <h3>Prescribed Medications</h3>
            <span className="medication-count">{items.length} {items.length === 1 ? 'Medication' : 'Medications'}</span>
          </div>

          {items.length === 0 ? (
            <div className="empty-state">
              <FaPills className="empty-icon" />
              <p className="empty-text">No medications prescribed</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="medications-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Timing</th>
                    <th>Route</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((i, idx) => (
                    <tr key={i.itemId || idx}>
                      <td className="med-name">

                        {i.medicineName}
                      </td>
                      <td>{i.dosage}</td>
                      <td>{formatFrequencyForDisplay(i.frequency)}</td>
                      <td>{i.duration}</td>
                      <td><span className="timing-badge">{getTimingDisplay(i.timing)}</span></td>
                      <td>{i.route}</td>

                    </tr>
                  ))}
                </tbody>
              </table>

              {currentItems.length > 0 && (
                <div className="instructions-container">
                  <div className="instructions-header">
                    <FaStickyNote className="instructions-icon" />
                    <span>Instructions</span>
                  </div>
                  <div className="instructions-content">
                    {getInstructionText(currentItems[0]?.specialInstructions, prescription?.specialInstructions)}
                  </div>
                </div>
              )}
            </div>
          )}


        </div>

        {/* Follow-up Section */}
        {followUps.length > 0 && (
          <div className="followup-section">
            <div className="section-header">
              <FaCalendarAlt className="section-icon" />
              <h3>Follow-up Appointments</h3>
            </div>
            <div className="followup-cards">
              {followUps.map((f, idx) => (
                <div key={f.followUpId || idx} className="followup-card">
                  <div className="followup-date">
                    <FaCalendarAlt />
                    <span>{formatDate(f.followUpDate)}</span>
                  </div>
                  <div className="followup-reason">
                    <strong>Reason:</strong> {displayValue(f.followUpReason)}

                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {items.length > recordsPerPage && (
        <Pagination
          currentPage={currentPage}
          pageCount={Math.ceil(items.length / recordsPerPage)}
          setCurrentPage={setCurrentPage}
        />
      )}
    </div>
  );
}
