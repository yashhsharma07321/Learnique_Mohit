import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { classesAPI } from '../services/api';
import ClassCard from '../components/ClassCard';
import Loading from '../components/Loading';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    grade_level: '',
  });
  const [subjects, setSubjects] = useState([]);
  const [gradeLevels, setGradeLevels] = useState([]);

  useEffect(() => {
    fetchFilters();
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [filters]);

  const fetchFilters = async () => {
    try {
      const [subjectsRes, gradeLevelsRes] = await Promise.all([
        classesAPI.getSubjects(),
        classesAPI.getGradeLevels(),
      ]);
      setSubjects(subjectsRes.data.subjects || []);
      setGradeLevels(gradeLevelsRes.data.grade_levels || []);
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.subject) params.subject = filters.subject;
      if (filters.grade_level) params.grade_level = filters.grade_level;

      const response = await classesAPI.getAll(params);
      setClasses(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="gradient-bg py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-white"
          >
            <h1 className="text-5xl md:text-6xl font-heading font-bold mb-6">Our Classes</h1>
            <p className="text-xl md:text-2xl max-w-3xl mx-auto">
              Find the perfect class to achieve your academic goals
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-white shadow-md sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search classes..."
                className="input-field"
              />
            </div>
            <div>
              <select
                name="subject"
                value={filters.subject}
                onChange={handleFilterChange}
                className="input-field"
              >
                <option value="">All Subjects</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <select
                name="grade_level"
                value={filters.grade_level}
                onChange={handleFilterChange}
                className="input-field"
              >
                <option value="">All Grade Levels</option>
                {gradeLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Classes Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <Loading />
          ) : classes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {classes.map((classItem, index) => (
                <ClassCard key={classItem.id} classData={classItem} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <svg
                className="w-24 h-24 mx-auto text-gray-400 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No classes found</h3>
              <p className="text-gray-600">Try adjusting your filters to see more results</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Classes;
