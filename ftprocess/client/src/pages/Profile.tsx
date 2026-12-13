

// src/pages/Profile.tsx
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface User {
  id?: string;
  _id?: string;
  fullName?: string;
  name?: string;
  email: string;
  phone?: string;
  joinDate?: string;
  profileImage?: string | null;
  bio?: string;
  company?: string;
  designation?: string;
  city?: string;
}

export default function Profile() {
  const navigate = useNavigate();
  const { user: authUser, logout, isAuthenticated } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    bio: "",
    company: "",
    city: ""
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !authUser) {
      navigate("/login");
      return;
    }

    const userData: User = {
      id: authUser._id || authUser.id,
      fullName: authUser.fullName || authUser.name,
      name: authUser.name || authUser.fullName,
      email: authUser.email,
      phone: authUser.phone || "",
      joinDate: authUser.joinDate || new Date().toISOString(),
      profileImage: authUser.profileImage || null,
      bio: authUser.bio || "",
      company: authUser.company || "",
      city: authUser.city || ""
    };
    
    setUser(userData);
    setEditForm({
      fullName: userData.fullName || "",
      phone: userData.phone || "",
      email: userData.email || "",
      bio: userData.bio || "",
      company: userData.company || "",
      city: userData.city || ""
    });
    setPreviewImage(userData.profileImage || null);
  }, [authUser, isAuthenticated, navigate]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size should be less than 2MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        setPreviewImage(imageData);
        
        if (user) {
          const updatedUser = { ...user, profileImage: imageData };
          localStorage.setItem("userInfo", JSON.stringify(updatedUser));
          setUser(updatedUser);
          alert("✅ Profile picture updated!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = () => {
    if (user) {
      const updatedUser = { 
        ...user, 
        fullName: editForm.fullName, 
        name: editForm.fullName,
        phone: editForm.phone,
        email: editForm.email,
        bio: editForm.bio,
        company: editForm.company,
        city: editForm.city
      };
      
      localStorage.setItem("userInfo", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditing(false);
      alert("✅ Profile updated!");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const getInitials = () => {
    const name = user.fullName || user.name || "U";
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-orange-500 flex items-center justify-center overflow-hidden">
                {previewImage ? (
                  <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-white">{getInitials()}</span>
                )}
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-md"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                </svg>
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </div>
            
            {/* User Info */}
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{user.fullName || user.name}</h1>
              <p className="text-gray-500">{user.email}</p>
              <p className="text-sm text-gray-400 mt-1">
                Joined {user.joinDate ? new Date(user.joinDate).toLocaleDateString() : "2024"}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-6 py-2 font-medium transition ${
              activeTab === "profile" 
                ? "text-orange-500 border-b-2 border-orange-500" 
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab("logout")}
            className={`px-6 py-2 font-medium transition ${
              activeTab === "logout" 
                ? "text-orange-500 border-b-2 border-orange-500" 
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Settings
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            {isEditing ? (
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editForm.fullName}
                      onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                      className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                    <input
                      type="text"
                      value={editForm.company}
                      onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                      className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Tell us about yourself"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleUpdateProfile}
                    className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="text-sm text-gray-500">Full Name</label>
                    <p className="text-gray-800 font-medium">{user.fullName || user.name}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Phone</label>
                    <p className="text-gray-800">{user.phone || "Not added"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Email</label>
                    <p className="text-gray-800">{user.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">City</label>
                    <p className="text-gray-800">{user.city || "Not added"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Company</label>
                    <p className="text-gray-800">{user.company || "Not added"}</p>
                  </div>
                </div>
                {user.bio && (
                  <div className="mb-6">
                    <label className="text-sm text-gray-500">Bio</label>
                    <p className="text-gray-700 mt-1">{user.bio}</p>
                  </div>
                )}
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                >
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        )}

        {/* Settings/Logout Tab */}
        {activeTab === "logout" && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="text-center">
              <div className="text-5xl mb-4">👋</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Ready to leave?</h3>
              <p className="text-gray-500 mb-6">You can always come back and login again.</p>
              <button
                onClick={handleLogout}
                className="px-8 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}