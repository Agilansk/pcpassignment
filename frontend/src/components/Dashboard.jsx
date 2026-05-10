import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { format } from 'date-fns'; // Wait, let's just use native date formatting
import { LogOut, PlusCircle, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Create Announcement State
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const fetchAnnouncements = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/announcements', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setAnnouncements(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [user.token]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/announcements', 
        { title, description, expiryDate },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setShowCreate(false);
      setTitle('');
      setDescription('');
      setExpiryDate('');
      fetchAnnouncements();
    } catch (err) {
      console.error(err);
      alert('Error creating announcement');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/announcements/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchAnnouncements();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">Announcement System</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            Welcome, <strong>{user.username}</strong> ({user.role})
          </span>
          <button onClick={handleLogout} className="flex items-center gap-2 text-red-600 hover:text-red-800 cursor-pointer">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Announcements</h2>
          {user.role === 'ADMIN' && (
            <button 
              onClick={() => setShowCreate(!showCreate)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition cursor-pointer"
            >
              <PlusCircle size={18} /> {showCreate ? 'Cancel' : 'Create New'}
            </button>
          )}
        </div>

        {showCreate && user.role === 'ADMIN' && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-100">
            <h3 className="text-lg font-bold mb-4">Create Announcement</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows="3"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
                <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" />
              </div>
              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer">
                Publish
              </button>
            </form>
          </div>
        )}

        <div className="space-y-4">
          {announcements.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-500">No active announcements to display.</p>
            </div>
          ) : (
            announcements.map((ann) => {
              const isExpired = new Date(ann.expiryDate) < new Date();
              return (
                <div key={ann._id} className={`bg-white p-6 rounded-lg shadow-sm border ${isExpired ? 'border-red-200 opacity-75' : 'border-gray-200'} relative`}>
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-semibold text-gray-800">{ann.title}</h3>
                    {user.role === 'ADMIN' && (
                      <button onClick={() => handleDelete(ann._id)} className="text-red-500 hover:text-red-700 p-1 cursor-pointer">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                  <p className="text-gray-600 mt-2 whitespace-pre-wrap">{ann.description}</p>
                  <div className="mt-4 flex gap-4 text-sm">
                    <span className="text-gray-500">
                      Posted: {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                    <span className={`${isExpired ? 'text-red-600 font-medium' : 'text-orange-500'}`}>
                      Expires: {new Date(ann.expiryDate).toLocaleDateString()}
                    </span>
                    {user.role === 'ADMIN' && isExpired && (
                      <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded text-xs font-semibold">
                        EXPIRED
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </main>
    </div>
  );
}
