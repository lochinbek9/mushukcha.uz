
import React, { useEffect, useState } from 'react';
import { calculateStats, addCat, getCats, updateCat, deleteCat } from '../services/catService';
import { login, isAuthenticated, updateCredentials, logout, getCurrentUsername } from '../services/authService';
import { Stats, Cat, UZB_REGIONS } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import { Plus, TrendingUp, TrendingDown, Package, Calendar, Activity, Upload, List, Search, Edit2, Trash2, Image as ImageIcon, Phone, X, MapPin, Settings, LogOut, Lock, User, Shield } from 'lucide-react';
import { useLanguage } from '../services/i18n';

const AdminPanel: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add' | 'list' | 'settings'>('dashboard');
  const { t } = useLanguage();
  
  // Login State
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Settings State
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  // List State
  const [cats, setCats] = useState<Cat[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  interface FormDataType {
    name: string;
    price: string;
    description: string;
    image: string;
    additionalImages: string[];
    phoneNumber: string;
    region: string;
    district: string;
  }

  const [formData, setFormData] = useState<FormDataType>({
    name: '',
    price: '',
    description: '',
    image: '',
    additionalImages: [],
    phoneNumber: '',
    region: '',
    district: ''
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const auth = isAuthenticated();
    setIsLoggedIn(auth);
    if (auth) {
        setStats(calculateStats());
        // Pre-fill username settings
        setNewUsername(getCurrentUsername());
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      setStats(calculateStats());
      if (activeTab === 'list') {
        setCats(getCats());
      }
    }
  }, [activeTab, isLoggedIn]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(loginUser, loginPass)) {
        setIsLoggedIn(true);
        setLoginError('');
        setNewUsername(getCurrentUsername());
    } else {
        setLoginError(t('loginError'));
    }
  };

  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    setLoginUser('');
    setLoginPass('');
  };

  const handleUpdateCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUsername && newPassword) {
        updateCredentials(newUsername, newPassword);
        setSettingsMsg(t('updateCredentialsSuccess'));
        setTimeout(() => setSettingsMsg(''), 3000);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'region') {
      setFormData(prev => ({
        ...prev,
        region: value,
        district: '' // Reset district when region changes
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert(t('sizeAlert'));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdditionalImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      
      const promises = files.map(file => {
        return new Promise<string>((resolve, reject) => {
          if (file.size > 2 * 1024 * 1024) {
            alert(`${file.name} hajmi juda katta! O'tkazib yuborilmoqda.`);
            resolve(''); // Skip large files
            return;
          }
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises).then(results => {
        const validImages = results.filter(img => img !== '');
        setFormData(prev => ({
          ...prev,
          additionalImages: [...prev.additionalImages, ...validImages]
        }));
      });
    }
  };

  const removeAdditionalImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      additionalImages: prev.additionalImages.filter((_, i) => i !== index)
    }));
  };

  const handleTabChange = (tab: 'dashboard' | 'add' | 'list' | 'settings') => {
    if (tab === 'add') {
      setEditingId(null);
      setFormData({ name: '', price: '', description: '', image: '', additionalImages: [], phoneNumber: '', region: '', district: '' });
    }
    setActiveTab(tab);
  };

  const handleEdit = (cat: Cat) => {
    setFormData({
      name: cat.name,
      price: cat.price.toString(),
      description: cat.description,
      image: cat.image,
      additionalImages: cat.additionalImages || [],
      phoneNumber: cat.phoneNumber || '',
      region: cat.region || '',
      district: cat.district || ''
    });
    setEditingId(cat.id);
    setActiveTab('add');
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      deleteCat(id);
      setCats(getCats());
      setStats(calculateStats());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate image
    if (!formData.image) {
       alert(t('uploadAlert'));
       setIsSubmitting(false);
       return;
    }

    setTimeout(() => {
      const catData = {
        name: formData.name,
        price: Number(formData.price),
        description: formData.description,
        image: formData.image,
        additionalImages: formData.additionalImages,
        phoneNumber: formData.phoneNumber,
        region: formData.region,
        district: formData.district
      };

      if (editingId) {
        updateCat(editingId, catData);
        setSuccessMsg(t('successUpdate'));
      } else {
        addCat(catData);
        setSuccessMsg(t('successAdd'));
      }
      
      setFormData({ name: '', price: '', description: '', image: '', additionalImages: [], phoneNumber: '', region: '', district: '' });
      setEditingId(null);
      setIsSubmitting(false);
      
      setTimeout(() => setSuccessMsg(''), 3000);
    }, 800);
  };

  const filteredCats = cats.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const chartData = [
    { name: t('addedToday'), count: stats?.addedToday || 0 },
    { name: 'Hafta', count: stats?.addedWeek || 0 },
    { name: 'Oy', count: stats?.addedMonth || 0 },
  ];

  const StatCard = ({ title, value, growth, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-2">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
      {growth !== undefined && (
        <div className="mt-4 flex items-center text-sm">
          {growth >= 0 ? (
            <span className="text-green-600 flex items-center font-semibold bg-green-50 px-2 py-0.5 rounded-lg">
              <TrendingUp size={14} className="mr-1" /> +{growth}%
            </span>
          ) : (
            <span className="text-red-600 flex items-center font-semibold bg-red-50 px-2 py-0.5 rounded-lg">
              <TrendingDown size={14} className="mr-1" /> {growth}%
            </span>
          )}
          <span className="text-gray-400 ml-2">o'tgan davrga nisbatan</span>
        </div>
      )}
    </div>
  );

  // ---------- LOGIN VIEW ----------
  if (!isLoggedIn) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">{t('loginTitle')}</h1>
                </div>

                {loginError && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm text-center font-medium">
                        {loginError}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('username')}</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={loginUser}
                                onChange={(e) => setLoginUser(e.target.value)}
                                className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                placeholder="admin"
                            />
                            <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('password')}</label>
                        <div className="relative">
                            <input 
                                type="password" 
                                value={loginPass}
                                onChange={(e) => setLoginPass(e.target.value)}
                                className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                placeholder="••••••"
                            />
                            <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        </div>
                    </div>
                    <button 
                        type="submit" 
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary-500/30"
                    >
                        {t('loginButton')}
                    </button>
                </form>
            </div>
        </div>
      );
  }

  // ---------- LOGGED IN ADMIN VIEW ----------
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Tabs */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('adminPanel')}</h1>
            <p className="text-gray-500">Do'koningizni boshqaring</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
             <div className="bg-white p-1 rounded-xl border border-gray-200 shadow-sm inline-flex overflow-x-auto">
                <button
                onClick={() => handleTabChange('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === 'dashboard' 
                    ? 'bg-gray-900 text-white shadow-md' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
                >
                {t('stats')}
                </button>
                <button
                onClick={() => handleTabChange('list')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                    activeTab === 'list' 
                    ? 'bg-gray-900 text-white shadow-md' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
                >
                <List size={16} /> {t('products')}
                </button>
                <button
                onClick={() => handleTabChange('add')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                    activeTab === 'add' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'text-gray-500 hover:text-primary-600 hover:bg-primary-50'
                }`}
                >
                <Plus size={16} /> {t('addNew')}
                </button>
                <button
                onClick={() => handleTabChange('settings')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                    activeTab === 'settings' 
                    ? 'bg-gray-900 text-white shadow-md' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
                >
                <Settings size={16} /> {t('settings')}
                </button>
            </div>
            
            <button 
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors flex items-center justify-center gap-2 font-medium shadow-sm"
            >
                <LogOut size={18} /> {t('logout')}
            </button>
          </div>
        </div>

        {activeTab === 'dashboard' && stats && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title={t('totalProducts')} 
                value={stats.total} 
                icon={Package} 
                color="bg-blue-500" 
              />
              <StatCard 
                title={t('addedToday')} 
                value={stats.addedToday} 
                icon={Activity} 
                color="bg-indigo-500" 
              />
              <StatCard 
                title={t('growthWeek')} 
                value={stats.addedWeek} 
                growth={stats.growth.week} 
                icon={Calendar} 
                color="bg-violet-500" 
              />
              <StatCard 
                title={t('growthMonth')} 
                value={stats.addedMonth} 
                growth={stats.growth.month} 
                icon={TrendingUp} 
                color="bg-primary-500" 
              />
            </div>

            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">{t('chartTitle')}</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#6b7280', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#6b7280', fontSize: 12 }} 
                    />
                    <Tooltip 
                      cursor={{ fill: '#f9fafb' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar 
                      dataKey="count" 
                      fill="#e11d48" 
                      radius={[6, 6, 0, 0]} 
                      barSize={60}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">{t('productList')}</h2>
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('search')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all w-full sm:w-64"
                />
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-4">{t('image')}</th>
                    <th className="px-6 py-4">{t('name')}</th>
                    <th className="px-6 py-4">{t('price')}</th>
                    <th className="px-6 py-4">{t('sellerPhone')}</th>
                    <th className="px-6 py-4">{t('location')}</th>
                    <th className="px-6 py-4">{t('date')}</th>
                    <th className="px-6 py-4 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredCats.length > 0 ? (
                    filteredCats.map((cat) => (
                      <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <img 
                            src={cat.image} 
                            alt={cat.name} 
                            className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/100/100?grayscale'; }}
                          />
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {cat.name}
                        </td>
                        <td className="px-6 py-4 text-primary-600 font-semibold">
                          {new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS' }).format(cat.price)}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm whitespace-nowrap">
                          {cat.phoneNumber}
                        </td>
                         <td className="px-6 py-4 text-gray-500 text-sm">
                          {cat.region ? `${cat.region}, ${cat.district}` : '-'}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(cat.createdAt).toLocaleDateString('uz-UZ', { 
                            year: 'numeric', 
                            month: '2-digit', 
                            day: '2-digit' 
                          })}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleEdit(cat)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title={t('edit')}
                            >
                              <Edit2 size={18} />
                            </button>
                            <button 
                              onClick={() => handleDelete(cat.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title={t('delete')}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                        {searchTerm ? t('notFound') : t('noResults')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'add' && (
          <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <div className="mb-6 pb-6 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{editingId ? t('editCat') : t('addCat')}</h2>
                  <p className="text-gray-500 text-sm mt-1">
                    {editingId ? t('editSubtitle') : t('addSubtitle')}
                  </p>
                </div>
                {editingId && (
                  <button 
                    onClick={() => handleTabChange('list')}
                    className="text-sm text-gray-500 hover:text-gray-900 underline"
                  >
                    {t('cancel')}
                  </button>
                )}
              </div>

              {successMsg && (
                <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl flex items-center gap-2">
                   <Package size={18} /> {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('catName')}</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t('catNamePlaceholder')}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('price')} (so'm)</label>
                    <input
                      type="number"
                      name="price"
                      required
                      min="0"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder={t('pricePlaceholder')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    />
                  </div>

                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('sellerPhone')}</label>
                    <div className="relative">
                      <input
                        type="tel"
                        name="phoneNumber"
                        required
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        placeholder="+998 90 123 45 67"
                        className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                      />
                      <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    </div>
                  </div>
                </div>

                {/* Region and District */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('region')}</label>
                    <div className="relative">
                      <select
                        name="region"
                        required
                        value={formData.region}
                        onChange={handleInputChange}
                        className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none bg-white"
                      >
                        <option value="">{t('selectRegion')}</option>
                        {Object.keys(UZB_REGIONS).map(region => (
                          <option key={region} value={region}>{region}</option>
                        ))}
                      </select>
                      <MapPin className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('district')}</label>
                    <div className="relative">
                      <select
                        name="district"
                        required
                        value={formData.district}
                        onChange={handleInputChange}
                        disabled={!formData.region}
                        className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none bg-white disabled:bg-gray-100 disabled:text-gray-400"
                      >
                        <option value="">{t('selectDistrict')}</option>
                        {formData.region && UZB_REGIONS[formData.region]?.map(dist => (
                          <option key={dist} value={dist}>{dist}</option>
                        ))}
                      </select>
                       <MapPin className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    </div>
                  </div>
                </div>

                {/* Main Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('mainImage')}</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      required={!editingId && !formData.image}
                    />
                    {formData.image ? (
                      <div className="relative w-full h-48 rounded-lg overflow-hidden">
                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <span className="text-white font-medium flex items-center gap-2"><ImageIcon size={20}/> {t('changeImage')}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-gray-500 py-4">
                        <Upload size={32} className="mb-2 text-primary-400" />
                        <span className="font-medium text-gray-900">{t('uploadImage')}</span>
                        <span className="text-xs mt-1">PNG, JPG (max 2MB)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Images Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('additionalImages')}</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                     {formData.additionalImages.map((img, index) => (
                       <div key={index} className="relative aspect-square rounded-xl overflow-hidden group border border-gray-200">
                         <img src={img} alt={`Additional ${index}`} className="w-full h-full object-cover" />
                         <button
                           type="button"
                           onClick={() => removeAdditionalImage(index)}
                           className="absolute top-1 right-1 bg-white/90 text-red-500 p-1 rounded-full shadow-sm hover:bg-red-50 transition-colors"
                         >
                           <X size={14} />
                         </button>
                       </div>
                     ))}
                     
                     <div className="relative aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleAdditionalImagesChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Plus size={24} className="text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500 font-medium">{t('addImage')}</span>
                     </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('description')}</label>
                  <textarea
                    name="description"
                    required
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder={t('descPlaceholder')}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none"
                  ></textarea>
                </div>

                <div className="flex gap-4">
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => handleTabChange('list')}
                      className="flex-1 py-4 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all"
                    >
                      {t('cancel')}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex-1 py-4 rounded-xl font-bold text-white transition-all shadow-lg shadow-primary-500/30 ${
                      isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'
                    }`}
                  >
                    {isSubmitting ? t('saving') : (editingId ? t('update') : t('publish'))}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
           <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                <div className="text-center mb-6">
                    <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-500">
                        <Shield size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">{t('manageAccess')}</h2>
                    <p className="text-gray-500 text-sm">{t('changeCredentials')}</p>
                </div>

                {settingsMsg && (
                    <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl flex items-center gap-2 justify-center">
                        <Package size={18} /> {settingsMsg}
                    </div>
                )}

                <form onSubmit={handleUpdateCredentials} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('newUsername')}</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={newUsername}
                                onChange={(e) => setNewUsername(e.target.value)}
                                className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                            />
                            <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('newPassword')}</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full pl-10 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                placeholder={t('newPassword')}
                            />
                            <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        </div>
                    </div>
                    <button 
                        type="submit" 
                        className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-gray-900/10 mt-2"
                    >
                        {t('update')}
                    </button>
                </form>
             </div>
           </div>
        )}

      </div>
    </div>
  );
};

export default AdminPanel;
