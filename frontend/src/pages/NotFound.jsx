import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center gradient-bg py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center text-white px-4"
      >
        <h1 className="text-9xl font-bold mb-4">404</h1>
        <h2 className="text-4xl font-bold mb-4">Page Not Found</h2>
        <p className="text-xl mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. Let's get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/" className="btn bg-white text-primary hover:bg-gray-100">
            Back to Home
          </Link>
          <Link to="/classes" className="btn border-2 border-white text-white hover:bg-white hover:text-primary">
            Browse Classes
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
