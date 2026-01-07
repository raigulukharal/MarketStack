import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { toast } from 'react-toastify';

const VendorRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedRequest, setSelectedRequest] = useState(null); // ✅ NEW: For modal view

  useEffect(() => {
    fetchVendorRequests();
  }, [activeTab]);

  const fetchVendorRequests = async () => {
    try {
      setLoading(true);
      const data = await adminService.getVendorRequests(activeTab);
      setRequests(data.requests || []);
    } catch (error) {
      toast.error('Failed to fetch vendor requests');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to approve vendor request for ${userName}?`)) {
      try {
        await adminService.approveVendorRequest(userId);
        toast.success('Vendor request approved successfully');
        fetchVendorRequests();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to approve vendor request');
        console.error(error);
      }
    }
  };

  const handleReject = async (userId, userName) => {
    const reason = window.prompt(`Please enter a reason for rejecting ${userName}'s vendor request:`);
    if (reason === null) return;

    if (reason.trim() === '') {
      toast.error('Rejection reason is required');
      return;
    }

    try {
      await adminService.rejectVendorRequest(userId, reason);
      toast.success('Vendor request rejected');
      fetchVendorRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject vendor request');
      console.error(error);
    }
  };

  // ✅ NEW: View details modal
  const viewRequestDetails = (user) => {
    setSelectedRequest(user);
  };

  const closeModal = () => {
    setSelectedRequest(null);
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Vendor Requests</h1>
          <p className="text-gray-600 mt-2">
            Manage vendor applications and review requests
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {['pending', 'approved', 'rejected', 'all'].map((tab) => (
                <button
                  key={tab}
                  className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  <span className="ml-2 px-2 py-1 text-xs rounded-full bg-gray-100">
                    {tab === 'all' 
                      ? requests.length 
                      : requests.filter(r => r.vendorRequest?.status === tab).length
                    }
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading vendor requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No {activeTab} vendor requests
              </h3>
              <p className="text-gray-600">
                There are currently no {activeTab} vendor requests.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Request Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Business Information
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {requests.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            {user.avatar ? (
                              <img 
                                src={user.avatar} 
                                alt={user.name} 
                                className="h-10 w-10 rounded-full"
                              />
                            ) : (
                              <span className="text-lg font-medium">
                                {user.name?.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(user.vendorRequest?.submittedAt || user.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          <strong>Business:</strong> {user.vendorProfile?.businessName || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          <strong>Type:</strong> {user.vendorProfile?.businessType || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 truncate max-w-xs">
                          {user.vendorProfile?.description ? 
                            user.vendorProfile.description.substring(0, 60) + '...' : 
                            'No description'
                          }
                        </div>
                        <button
                          onClick={() => viewRequestDetails(user)}
                          className="mt-1 text-xs text-blue-600 hover:text-blue-800"
                        >
                          View Details
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          <strong>Email:</strong> {user.vendorProfile?.businessEmail || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          <strong>Phone:</strong> {user.vendorProfile?.businessPhone || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          <strong>Tax ID:</strong> {user.vendorProfile?.taxId || 'Not provided'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(user.vendorRequest?.status)}`}>
                          {user.vendorRequest?.status?.toUpperCase() || 'N/A'}
                        </span>
                        {user.vendorRequest?.rejectionReason && (
                          <div className="text-xs text-red-600 mt-1 max-w-xs">
                            <strong>Reason:</strong> {user.vendorRequest.rejectionReason}
                          </div>
                        )}
                        {user.vendorRequest?.reviewedAt && (
                          <div className="text-xs text-gray-500 mt-1">
                            Reviewed: {formatDate(user.vendorRequest.reviewedAt)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {user.vendorRequest?.status === 'pending' ? (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleApprove(user._id, user.name)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(user._id, user.name)}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="text-gray-500 text-sm">
                              Already {user.vendorRequest?.status}
                            </div>
                            {user.vendorRequest?.status === 'approved' && (
                              <div className="text-xs text-green-600">
                                ✅ Vendor activated
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ✅ NEW: Details Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  Vendor Request Details
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">User Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Name:</span>
                      <div className="font-medium">{selectedRequest.name}</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Email:</span>
                      <div className="font-medium">{selectedRequest.email}</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">User ID:</span>
                      <div className="font-mono text-sm">{selectedRequest._id}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Request Status</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Status:</span>
                      <div className={`inline-flex px-2 py-1 rounded-full text-xs ${getStatusBadge(selectedRequest.vendorRequest?.status)}`}>
                        {selectedRequest.vendorRequest?.status?.toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Submitted:</span>
                      <div className="font-medium">{formatDate(selectedRequest.vendorRequest?.submittedAt)}</div>
                    </div>
                    {selectedRequest.vendorRequest?.reviewedAt && (
                      <div>
                        <span className="text-sm text-gray-500">Reviewed:</span>
                        <div className="font-medium">{formatDate(selectedRequest.vendorRequest.reviewedAt)}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h4 className="font-medium text-blue-800 mb-3">Business Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-blue-600">Business Name:</span>
                    <div className="font-medium">{selectedRequest.vendorProfile?.businessName || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-sm text-blue-600">Business Type:</span>
                    <div className="font-medium">{selectedRequest.vendorProfile?.businessType || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-sm text-blue-600">Business Email:</span>
                    <div className="font-medium">{selectedRequest.vendorProfile?.businessEmail || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-sm text-blue-600">Business Phone:</span>
                    <div className="font-medium">{selectedRequest.vendorProfile?.businessPhone || 'N/A'}</div>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-sm text-blue-600">Business Address:</span>
                    <div className="font-medium">{selectedRequest.vendorProfile?.businessAddress || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-sm text-blue-600">Tax ID/GST:</span>
                    <div className="font-medium">{selectedRequest.vendorProfile?.taxId || 'Not provided'}</div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h4 className="font-medium text-gray-700 mb-3">Business Description</h4>
                <div className="text-gray-700 whitespace-pre-line">
                  {selectedRequest.vendorProfile?.description || 'No description provided'}
                </div>
              </div>

              {selectedRequest.vendorRequest?.rejectionReason && (
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-medium text-red-700 mb-2">Rejection Reason</h4>
                  <div className="text-red-600">
                    {selectedRequest.vendorRequest.rejectionReason}
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-6 border-t">
                {selectedRequest.vendorRequest?.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleApprove(selectedRequest._id, selectedRequest.name);
                        closeModal();
                      }}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Approve Request
                    </button>
                    <button
                      onClick={() => {
                        const reason = window.prompt('Enter rejection reason:');
                        if (reason) {
                          handleReject(selectedRequest._id, selectedRequest.name, reason);
                          closeModal();
                        }
                      }}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Reject Request
                    </button>
                  </>
                )}
                <button
                  onClick={closeModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorRequests;