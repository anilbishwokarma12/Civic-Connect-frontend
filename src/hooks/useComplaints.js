import { useState, useCallback } from 'react';
import { complaintsAPI } from '../api/complaintsAPI';

export const useComplaints = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0,
  });

  const fetchComplaints = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await complaintsAPI.getMyComplaints(filters);
      setComplaints(response.data.complaints || []);
      setStats(response.data.stats || null);
      setPagination({
        page: response.data.pagination?.page || 0,
        size: response.data.pagination?.size || 10,
        totalPages: response.data.pagination?.totalPages || 0,
        totalElements: response.data.pagination?.totalElements || 0,
      });
      return response;
    } catch (err) {
      setError(err.message || 'Failed to fetch complaints');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitComplaint = useCallback(async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await complaintsAPI.create(formData);
      return response;
    } catch (err) {
      setError(err.message || 'Failed to submit complaint');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeImage = useCallback(async (imageFile) => {
    setLoading(true);
    setError(null);
    try {
      const response = await complaintsAPI.analyzeImage(imageFile);
      return response;
    } catch (err) {
      setError(err.message || 'Failed to analyze image');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getComplaintById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await complaintsAPI.getById(id);
      return response;
    } catch (err) {
      setError(err.message || 'Complaint not found');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    complaints,
    stats,
    pagination,
    fetchComplaints,
    submitComplaint,
    analyzeImage,
    getComplaintById,
    setError,
  };
};