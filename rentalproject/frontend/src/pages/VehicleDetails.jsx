import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Car, Bike, Upload, FileText, Image, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import './VehicleBooking.css';

const VehicleDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    vehicleType: 'car', // 'car' or 'bike'
    brand: '',
    model: '',
    year: '',
    vehicleNumber: '',
    pricePerDay: '',
    seats: '',
    fuelType: 'Petrol',
    transmission: 'Manual',
    address: ''
  });

  const [files, setFiles] = useState({
    vehiclePhoto: null,
    vehicleBookPhoto: null,
    pollutionCertificate: null,
    insurancePhoto: null
  });

  const [previews, setPreviews] = useState({
    vehiclePhoto: null,
    vehicleBookPhoto: null,
    pollutionCertificate: null,
    insurancePhoto: null
  });

  // Check if user is logged in and is part-time worker
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    
    if (!token) {
      toast.error('Please login first');
      navigate('/login');
    } else if (userRole !== 'part-time') {
      toast.error('Only part-time workers can register vehicles');
      navigate('/');
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const fieldName = e.target.name;
    
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${fieldName} must be less than 5MB`);
        return;
      }
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${fieldName} must be JPG, PNG, or PDF`);
        return;
      }
      
      setFiles({
        ...files,
        [fieldName]: file
      });
      
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews({
            ...previews,
            [fieldName]: reader.result
          });
        };
        reader.readAsDataURL(file);
      } else {
        // For PDF files, show a PDF icon preview
        setPreviews({
          ...previews,
          [fieldName]: '/pdf-icon.png' // You can add a PDF icon in public folder
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.vehicleNumber) {
      setError('Vehicle number is required');
      setLoading(false);
      return;
    }
    
    if (!files.vehiclePhoto) {
      setError('Vehicle photo is required');
      setLoading(false);
      return;
    }
    
    if (!files.vehicleBookPhoto) {
      setError('Vehicle book (RC) is required');
      setLoading(false);
      return;
    }
    
    if (!files.pollutionCertificate) {
      setError('Pollution certificate is required');
      setLoading(false);
      return;
    }
    
    if (!formData.address) {
      setError('Address is required');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    if (!token || !userId) {
      setError('User not found. Please login again.');
      setTimeout(() => navigate('/login'), 2000);
      setLoading(false);
      return;
    }

    // Create FormData for file upload
    const data = new FormData();
    data.append('userId', userId);
    data.append('vehicleType', formData.vehicleType);
    data.append('brand', formData.brand);
    data.append('model', formData.model);
    data.append('year', formData.year);
    data.append('vehicleNumber', formData.vehicleNumber);
    data.append('pricePerDay', formData.pricePerDay);
    data.append('seats', formData.seats);
    data.append('fuelType', formData.fuelType);
    data.append('transmission', formData.transmission);
    data.append('vehiclePhoto', files.vehiclePhoto);
    data.append('vehicleBookPhoto', files.vehicleBookPhoto);
    data.append('pollutionCertificate', files.pollutionCertificate);
    if (files.insurancePhoto) {
      data.append('insurancePhoto', files.insurancePhoto);
    }
    data.append('address', formData.address);

    try {
      console.log('Submitting vehicle details...');
      // Get coordinates for the given address
      const geoRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.address)}`);
      if (geoRes.data && geoRes.data.length > 0) {
        data.append('lat', geoRes.data[0].lat);
        data.append('lng', geoRes.data[0].lon);
      }
      
      const response = await axios.post('http://localhost:5000/api/vehicles/register', data, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('Submission response:', response.data);
      toast.success('Vehicle registered successfully! Waiting for admin approval.');
      
      // Clear form
      setFormData({
        vehicleType: 'car',
        brand: '',
        model: '',
        year: '',
        vehicleNumber: '',
        pricePerDay: '',
        seats: '',
        fuelType: 'Petrol',
        transmission: 'Manual',
        address: ''
      });
      setFiles({
        vehiclePhoto: null,
        vehicleBookPhoto: null,
        pollutionCertificate: null,
        insurancePhoto: null
      });
      
      // Redirect to dashboard or home after 2 seconds
      setTimeout(() => {
        navigate('/worker-dashboard');
      }, 2000);
      
    } catch (err) {
      console.error('Submission error:', err);
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vehicle-booking-container py-12 px-4 shadow-[inset_0_0_100px_rgba(255,255,255,0.5)]">
      <div className="max-w-3xl mx-auto pt-16">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-8 text-white">
            <h1 className="text-3xl font-bold">Vehicle Registration</h1>
            <p className="mt-2 opacity-90">Register your vehicle to start earning with RentRide</p>
          </div>
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-red-700">{error}</p>
                </div>
              </div>
            )}
            
            {/* Vehicle Type Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Vehicle Type *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, vehicleType: 'car'})}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    formData.vehicleType === 'car'
                      ? 'border-purple-600 bg-purple-50 text-purple-600'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <Car className="w-8 h-8 mx-auto mb-2" />
                  <span className="font-semibold">Car</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, vehicleType: 'bike'})}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    formData.vehicleType === 'bike'
                      ? 'border-purple-600 bg-purple-50 text-purple-600'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <Bike className="w-8 h-8 mx-auto mb-2" />
                  <span className="font-semibold">Bike</span>
                </button>
              </div>
            </div>
            
            {/* Vehicle Details Grid */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Brand *
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  placeholder="e.g., Toyota, Honda, BMW"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model *
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  placeholder="e.g., Camry, Civic, X5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year *
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  placeholder="e.g., 2020"
                  min="1990"
                  max="2026"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vehicle Number *
                </label>
                <input
                  type="text"
                  name="vehicleNumber"
                  value={formData.vehicleNumber}
                  onChange={handleInputChange}
                  placeholder="e.g., KA01AB1234"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent uppercase"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price Per Day (₹) *
                </label>
                <input
                  type="number"
                  name="pricePerDay"
                  value={formData.pricePerDay}
                  onChange={handleInputChange}
                  placeholder="e.g., 1500"
                  min="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Seats *
                </label>
                <input
                  type="number"
                  name="seats"
                  value={formData.seats}
                  onChange={handleInputChange}
                  placeholder="e.g., 4, 5, 7"
                  min="1"
                  max="15"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type *
                </label>
                <select
                  name="fuelType"
                  value={formData.fuelType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transmission *
                </label>
                <select
                  name="transmission"
                  value={formData.transmission}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Complete Vehicle Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="e.g., #123, Main Street, Koramangala 5th Block, Bangalore 560095"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent min-h-[80px]"
                  required
                />
              </div>
            </div>
            
            {/* File Uploads */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Image className="w-5 h-5" />
                Documents & Photos
              </h3>
              
              {/* Vehicle Photo */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Photo *
                </label>
                <input
                  type="file"
                  name="vehiclePhoto"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full"
                  required
                />
                {previews.vehiclePhoto && (
                  <img src={previews.vehiclePhoto} alt="Preview" className="mt-2 h-32 w-32 object-cover rounded" />
                )}
                <p className="text-xs text-gray-500 mt-1">Upload a clear photo of your vehicle (JPG, PNG)</p>
              </div>
              
              {/* Vehicle Book (RC) */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Book (RC) *
                </label>
                <input
                  type="file"
                  name="vehicleBookPhoto"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="w-full"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Upload Registration Certificate (PDF or Image)</p>
              </div>
              
              {/* Pollution Certificate */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pollution Certificate *
                </label>
                <input
                  type="file"
                  name="pollutionCertificate"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="w-full"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Upload valid Pollution Under Control Certificate</p>
              </div>
              
              {/* Insurance (Optional) */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Insurance Certificate (Optional)
                </label>
                <input
                  type="file"
                  name="insurancePhoto"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">Upload insurance certificate (Recommended)</p>
              </div>
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Register Vehicle'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;