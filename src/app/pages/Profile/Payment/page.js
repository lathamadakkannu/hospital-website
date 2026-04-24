"use client";
import React, { useState, useEffect } from 'react'
import './Payment.scss'
import { CiSearch } from "react-icons/ci";
import Pagination from '@/app/Utils/Pagenation/Pagenation';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { fetchPaymentsByUserId } from '@/app/services/api';
import LoadingComman from '@/app/components/LoadingComman/LoadingComman';
import { FaCreditCard } from 'react-icons/fa';

function Payment() {
  const userId = useSelector((state) => state.auth.user?.userId || 0);
  const [allPayments, setAllPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const paymentsPerPage = 4;

  useEffect(() => {
  const loadPayments = async () => {
    try {
      setLoading(true);
      const payments = await fetchPaymentsByUserId({
        userId,
        paymentStatus: statusFilter || undefined
      });
      if (payments) {
        // Sort payments by paymentId in descending order (highest first)
        const sortedPayments = payments.sort((a, b) => 
          b.paymentId - a.paymentId
        );
        setAllPayments(sortedPayments);
      }
    } catch (err) {
      setError('Failed to load payment history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (userId) {
    loadPayments();
  }
}, [userId, statusFilter]);


  const filteredPayments = allPayments.filter(payment => {
    const paymentDate = payment.timestamp ? format(new Date(payment.timestamp), 'yyyy-MM-dd') : '';
    const matchesSearch = 
      paymentDate.includes(searchTerm) || 
      payment.amount.toString().includes(searchTerm) || 
      payment.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      payment.paymentStatus?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const pageCount = Math.ceil(filteredPayments.length / paymentsPerPage);
  const currentPayments = filteredPayments.slice(
    currentPage * paymentsPerPage,
    (currentPage + 1) * paymentsPerPage
  );

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0); 
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(0);
  };

   const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setCurrentPage(0);
  };

  const getStatusDisplay = (status) => {
    switch(status) {
      case 'SUCCESS':
        return 'Payment Successful';
      case 'FAILED':
        return 'Payment Failed';
      case 'REFUND_REQUEST':
        return 'Refund Requested';
      case 'REFUNDED':
        return 'Payment Refunded';
      default:
        return status;
    }
  };

  const getMethodIcon = (method) => {
    if (!method) return '💳';
    if (method.toLowerCase().includes('credit')) return '💳';
    if (method.toLowerCase().includes('paypal')) return '🔵';
    if (method.toLowerCase().includes('bank')) return '🏦';
    if (method.toLowerCase().includes('apple')) return '📱';
    return '💳';
  };

  const formatPaymentMethod = (method) => {
  if (!method) return 'Credit Card';

  return method
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};


  if (loading) {
    return <LoadingComman/>;
  }

  if (error) {
    return <div className="payment-container">{error}</div>;
  }

  return (
    <div className='payment-container'>
      <div className='payment-header'>
        <p className='payment-header__subtitle'>View your transaction details and receipts</p>
      </div>
      
      <div className='payment-content'>
        <div className='payment-filters'>
          <div className='payment-filters__search'>
            <input 
              type='text' 
              className='payment-filters__search-input' 
              placeholder='Search payments...'
              value={searchTerm}
              onChange={handleSearchChange}
            />
            <button className='payment-filters__search-button'>
              <i className='payment-filters__search-icon'><CiSearch/></i>
            </button>
          </div>
        
          <div className='payment-filters__controls'>

            <select 
              className='payment-filters__dropdown'
              value={statusFilter}
              onChange={handleStatusFilterChange}
            >
              <option value="">All / Select Status</option>
              <option value="PENDING">Payment Pending</option>
              <option value="SUCCESS">Payment Successful</option>
              <option value="FAILED">Payment Failed</option>
              <option value="REFUND_REQUEST">Refund Requested</option>
              <option value="REFUNDED">Payment Refunded</option>
            </select>

            <button 
              className="clear-filters-btn"
              onClick={handleClearFilters}
              disabled={!searchTerm && !statusFilter}
            >
              Clear Filters
            </button>

          </div>

        </div>

        <div className='payment-table-container'>
          <table className='payment-table'>
            <thead className='payment-table__header'>
              <tr className='payment-table__header-row'>
                <th className='payment-table__header-cell payment-table__header-cell--date'>Date</th>
                <th className='payment-table__header-cell payment-table__header-cell--amount'>Amount (₹)</th>
                <th className='payment-table__header-cell payment-table__header-cell--method'> 
                   Payment Method ( <FaCreditCard />)
                </th>
                <th className='payment-table__header-cell payment-table__header-cell--status'>Status</th>
              </tr>
            </thead>
            <tbody className='payment-table__body'>
              {currentPayments.length > 0 ? (
                currentPayments.map(payment => (
                  <tr key={payment.paymentId} className='payment-table__body-row'>
                    <td className='payment-table__body-cell payment-table__body-cell--date'>
                      {payment.timestamp ? format(new Date(payment.timestamp), 'dd-MM-yyyy') : 'N/A'}
                    </td>
                    <td className='payment-table__body-cell payment-table__body-cell--amount'>
                        {payment.amount?.toFixed(2) || '0.00'}
                    </td>
                    <td className='payment-table__body-cell payment-table__body-cell--method'>
                      <div className='payment-method'>
                       
                        {formatPaymentMethod(payment.paymentMethod)}

                      </div>
                    </td>
                    <td className='payment-table__body-cell payment-table__body-cell--status'>
                      <span className={`payment-status payment-status--${payment.paymentStatus?.toLowerCase()}`}>
                        {getStatusDisplay(payment.paymentStatus)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className='payment-table__body-row payment-table__body-row--empty'>
                  <td colSpan="4" className='payment-table__body-cell'>
                    No payments found matching your criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredPayments.length > paymentsPerPage && (
          <Pagination
            currentPage={currentPage}
            pageCount={pageCount}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>
    </div>
  )
}

export default Payment