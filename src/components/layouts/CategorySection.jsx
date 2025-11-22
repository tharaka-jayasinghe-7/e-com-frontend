import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { productApi } from "../../services/api";

const CategoriesSection = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategoriesWithCounts = async () => {
      try {
        setLoading(true);
        setError(null);
        const categoryData = await productApi.getCategoriesWithDetails();
        setCategories(categoryData);
      } catch (err) {
        setError("Failed to load categories");
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoriesWithCounts();
  }, []);

  if (loading) {
    return (
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
            <span className="ml-3 text-gray-600">Loading categories...</span>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-teal-600 hover:text-teal-700 font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Items by Categories
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover our wide range of products across different categories
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 lg:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/all-products?category=${encodeURIComponent(category.name)}`}
              className="group cursor-pointer bg-gray-50 hover:bg-teal-50 rounded-lg p-4 lg:p-6 text-center transition-colors duration-300 min-w-[120px] flex-shrink-0"
            >
              <div className="text-3xl lg:text-4xl mb-2 lg:mb-3 group-hover:scale-110 transition-transform duration-300">
                {category.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 text-sm lg:text-base">
                {category.name}
              </h3>
              <p className="text-xs lg:text-sm text-gray-600">
                {category.count} items
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
