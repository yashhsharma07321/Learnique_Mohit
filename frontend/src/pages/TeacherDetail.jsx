import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { teachersAPI, enquiriesAPI } from '../services/api';
import Loading from '../components/Loading';
import ClassCard from '../components/ClassCard';

const TeacherDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [enquiryData, setEnquiryData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  useEffect(() => {
    fetchTeacher();
    fetchClasses();
  }, [id]);

  const fetchTeacher = async () => {
    try {
      const response = await teachersAPI.getOne(id);
      setTeacher(response.data);
    } catch (error) {
      console.error('Error fetching teacher:', error);
      navigate('/teachers');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await teachersAPI.getClasses(id);
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleEnquiryChange = (e) => {
    setEnquiryData({
      ...enquiryData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryLoading(true);
    setEnquiryError('');

    try {
      await enquiriesAPI.create({
        ...enquiryData,
        teacher: id,
      });
      setEnquirySuccess(true);
      setTimeout(() => {
        setShowEnquiryForm(false);
        setEnquirySuccess(false);
        setEnquiryData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
        });
      }, 2000);
    } catch (err) {
      setEnquiryError(err.response?.data?.message || 'Failed to send enquiry. Please try again.');
    } finally {
      setEnquiryLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!teacher) {
    return null;
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="gradient-bg py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white"
          >
            <div className="flex items-center space-x-2 mb-4">
              <Link to="/teachers" className="hover:text-accent transition-colors">
                Teachers
              </Link>
              <span>/</span>
              <span>{teacher.name}</span>
            </div>
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-8">
              <div className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center text-white text-5xl font-bold">
                {teacher.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h1 className="text-4xl md:text-5xl font-heading font-bold mb-2">{teacher.name}</h1>
                <p className="text-2xl text-accent mb-2">{teacher.subject}</p>
                <p className="text-lg">{teacher.qualification}</p>
                <p className="text-lg">{teacher.experience} years of teaching experience</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-8"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About {teacher.name}</h2>
                <p className="text-gray-600 whitespace-pre-line">{teacher.bio}</p>
              </motion.div>

              {classes.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Classes by {teacher.name}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {classes.map((classItem, index) => (
                      <ClassCard key={classItem.id} classData={classItem} index={index} />
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="card p-8 sticky top-32"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Connect with {teacher.name.split(' ')[0]}</h3>

                {!showEnquiryForm ? (
                  <>
                    <p className="text-gray-600 mb-6">
                      Have questions about classes or teaching methods? Send an enquiry and get personalized guidance.
                    </p>
                    <button
                      onClick={() => setShowEnquiryForm(true)}
                      className="btn btn-primary w-full"
                    >
                      Send Enquiry
                    </button>
                  </>
                ) : enquirySuccess ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Enquiry Sent!</h3>
                    <p className="text-gray-600">The teacher will contact you shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={enquiryData.name}
                        onChange={handleEnquiryChange}
                        required
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={enquiryData.email}
                        onChange={handleEnquiryChange}
                        required
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={enquiryData.phone}
                        onChange={handleEnquiryChange}
                        required
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
                      <input
                        type="text"
                        name="subject"
                        value={enquiryData.subject}
                        onChange={handleEnquiryChange}
                        required
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
                      <textarea
                        name="message"
                        value={enquiryData.message}
                        onChange={handleEnquiryChange}
                        required
                        rows="4"
                        className="input-field"
                      />
                    </div>
                    {enquiryError && (
                      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                        {enquiryError}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowEnquiryForm(false)}
                        className="btn btn-outline flex-1"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={enquiryLoading}
                        className="btn btn-primary flex-1"
                      >
                        {enquiryLoading ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center space-x-2 text-gray-600 mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm">{teacher.email}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TeacherDetail;
