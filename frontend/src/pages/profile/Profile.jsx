import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { 
  FiUser, FiMail, FiPhone, FiMapPin, 
  FiEdit2, FiSave, FiX, FiGlobe,
  FiFacebook, FiTwitter, FiInstagram, FiLinkedin
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../services/api/axiosConfig.js';
import { API_ENDPOINTS } from '../../services/api/endpoints.js';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
    },
    profile: {
      bio: '',
      website: '',
      socialLinks: {
        facebook: '',
        twitter: '',
        instagram: '',
        linkedin: '',
      },
    },
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.PROFILE.BASE);
      if (response.data.success) {
        setProfileData({
          name: response.data.profile.basicInfo.name || '',
          phone: response.data.profile.basicInfo.phone || '',
          address: response.data.profile.address || {},
          profile: response.data.profile.profile || {},
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      if (parent === 'address') {
        setProfileData(prev => ({
          ...prev,
          address: {
            ...prev.address,
            [child]: value,
          },
        }));
      } else if (parent === 'profile') {
        if (child.includes('.')) {
          const [subParent, subChild] = child.split('.');
          setProfileData(prev => ({
            ...prev,
            profile: {
              ...prev.profile,
              [subParent]: {
                ...prev.profile[subParent],
                [subChild]: value,
              },
            },
          }));
        } else {
          setProfileData(prev => ({
            ...prev,
            profile: {
              ...prev.profile,
              [child]: value,
            },
          }));
        }
      }
    } else {
      setProfileData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axiosInstance.put(
        API_ENDPOINTS.PROFILE.BASE,
        profileData
      );
      
      if (response.data.success) {
        toast.success('Profile updated successfully');
        setIsEditing(false);
        fetchProfile();
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const renderField = (label, value, icon, fieldName, type = 'text') => {
    return (
      <div className="space-y-2">
        <label className="flex items-center text-sm font-medium text-gray-700">
          {icon && <span className="mr-2">{icon}</span>}
          {label}
        </label>
        {isEditing ? (
          <input
            type={type}
            name={fieldName}
            value={value || ''}
            onChange={handleChange}
            className="input-field"
            placeholder={`Enter ${label.toLowerCase()}`}
          />
        ) : (
          <p className="px-4 py-2 bg-gray-50 rounded-lg">
            {value || <span className="text-gray-400">Not set</span>}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Your Profile</h1>
        <p className="text-gray-600">Manage your personal information and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Basic Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Personal Information Card */}
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Personal Information
              </h2>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
              >
                {isEditing ? (
                  <>
                    <FiX className="w-4 h-4" />
                    <span>Cancel</span>
                  </>
                ) : (
                  <>
                    <FiEdit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </>
                )}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderField('Full Name', profileData.name, <FiUser />, 'name')}
                {renderField('Email', user?.email, <FiMail />, 'email', 'email')}
                {renderField('Phone', profileData.phone, <FiPhone />, 'phone', 'tel')}
                {renderField('Website', profileData.profile.website, <FiGlobe />, 'profile.website', 'url')}
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-gray-900 flex items-center">
                  <FiMapPin className="w-4 h-4 mr-2" />
                  Address Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {renderField('Street', profileData.address.street, null, 'address.street')}
                  {renderField('City', profileData.address.city, null, 'address.city')}
                  {renderField('State', profileData.address.state, null, 'address.state')}
                  {renderField('Country', profileData.address.country, null, 'address.country')}
                  {renderField('ZIP Code', profileData.address.zipCode, null, 'address.zipCode')}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">Bio</h3>
                {isEditing ? (
                  <textarea
                    name="profile.bio"
                    value={profileData.profile.bio || ''}
                    onChange={handleChange}
                    className="input-field min-h-[120px]"
                    placeholder="Tell us about yourself..."
                    rows="4"
                  />
                ) : (
                  <p className="px-4 py-3 bg-gray-50 rounded-lg min-h-[120px]">
                    {profileData.profile.bio || (
                      <span className="text-gray-400">No bio added yet</span>
                    )}
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">Social Links</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <FiFacebook className="w-4 h-4 mr-2 text-blue-600" />
                      Facebook
                    </label>
                    {isEditing ? (
                      <input
                        type="url"
                        name="profile.socialLinks.facebook"
                        value={profileData.profile.socialLinks?.facebook || ''}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="https://facebook.com/username"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 rounded-lg">
                        {profileData.profile.socialLinks?.facebook || (
                          <span className="text-gray-400">Not connected</span>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <FiTwitter className="w-4 h-4 mr-2 text-blue-400" />
                      Twitter
                    </label>
                    {isEditing ? (
                      <input
                        type="url"
                        name="profile.socialLinks.twitter"
                        value={profileData.profile.socialLinks?.twitter || ''}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="https://twitter.com/username"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 rounded-lg">
                        {profileData.profile.socialLinks?.twitter || (
                          <span className="text-gray-400">Not connected</span>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <FiInstagram className="w-4 h-4 mr-2 text-pink-600" />
                      Instagram
                    </label>
                    {isEditing ? (
                      <input
                        type="url"
                        name="profile.socialLinks.instagram"
                        value={profileData.profile.socialLinks?.instagram || ''}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="https://instagram.com/username"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 rounded-lg">
                        {profileData.profile.socialLinks?.instagram || (
                          <span className="text-gray-400">Not connected</span>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <FiLinkedin className="w-4 h-4 mr-2 text-blue-700" />
                      LinkedIn
                    </label>
                    {isEditing ? (
                      <input
                        type="url"
                        name="profile.socialLinks.linkedin"
                        value={profileData.profile.socialLinks?.linkedin || ''}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="https://linkedin.com/in/username"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 rounded-lg">
                        {profileData.profile.socialLinks?.linkedin || (
                          <span className="text-gray-400">Not connected</span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <FiSave className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>


        <div className="space-y-8">
          {/* Account Summary Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Account Summary
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Account Type</span>
                <span className="font-medium capitalize">{user?.role}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            
            <div className="space-y-3">
              <button className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors">
                <div className="font-medium text-gray-900">Change Password</div>
                <div className="text-sm text-gray-600">Update your account password</div>
              </button>
              
              <button className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors">
                <div className="font-medium text-gray-900">Email Settings</div>
                <div className="text-sm text-gray-600">Manage email notifications</div>
              </button>
              
              <button className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors">
                <div className="font-medium text-gray-900">Privacy Settings</div>
                <div className="text-sm text-gray-600">Control your privacy options</div>
              </button>
              
              {user?.role === 'customer' && (
                <button className="w-full text-left px-4 py-3 border border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors">
                  <div className="font-medium text-blue-900">Become a Vendor</div>
                  <div className="text-sm text-blue-600">Start selling on MarketStack</div>
                </button>
              )}
            </div>
          </div>

          {/* Security Tips Card */}
          <div className="card bg-blue-50 border-blue-100">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              🔒 Security Tips
            </h3>
            
            <ul className="space-y-2 text-blue-700 text-sm">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use a strong, unique password</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Enable two-factor authentication</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Verify your email address</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Log out from shared devices</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Review login activity regularly</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;