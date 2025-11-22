// Use proxy in development, direct URL in production
const API_BASE_URL = import.meta.env.DEV
  ? "/api"
  : "https://m9txoctake.execute-api.us-east-1.amazonaws.com/Prod";

// Cache for API responses to avoid repeated calls
let productsCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper function to check if cache is valid
const isCacheValid = () => {
  return (
    productsCache &&
    cacheTimestamp &&
    Date.now() - cacheTimestamp < CACHE_DURATION
  );
};

// API service for products
export const productApi = {
  // Fetch all products with caching
  getAllProducts: async (useCache = true) => {
    try {
      // Return cached data if valid and useCache is true
      if (useCache && isCacheValid()) {
        return productsCache;
      }

      const response = await fetch(`${API_BASE_URL}/products`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Handle different possible response structures
      let productsArray;
      if (data && data.value && Array.isArray(data.value)) {
        // Original structure: { value: [...], Count: ... }
        productsArray = data.value;
      } else if (Array.isArray(data)) {
        // Direct array response: [...]
        productsArray = data;
      } else {
        throw new Error("Unexpected API response structure");
      }

      // Transform API data to match your frontend format
      const transformedProducts = productsArray.map((product) => ({
        id: parseInt(product.Id),
        name: product.Name,
        price: product.Price,
        originalPrice: product.OriginalPrice || product.Price,
        image: product.ImageUrl,
        category: product.Category,
        rating: product.Rating,
        reviews: product.Reviews,
        isNew: product.IsNew,
        sale: product.Sale,
        description: product.Description,
        features: product.Features || [],
      }));

      const result = {
        products: transformedProducts,
        count: data.Count || productsArray.length,
      };

      // Update cache
      productsCache = result;
      cacheTimestamp = Date.now();

      return result;
    } catch (error) {
      console.error("Error fetching products:", error);
      throw error;
    }
  },

  // Get product by ID
  getProductById: async (id) => {
    try {
      const { products } = await productApi.getAllProducts();
      return products.find((product) => product.id === parseInt(id));
    } catch (error) {
      console.error("Error fetching product:", error);
      throw error;
    }
  },

  // Get unique categories
  getCategories: async () => {
    try {
      const { products } = await productApi.getAllProducts();
      const categories = [
        "All",
        ...new Set(products.map((product) => product.category)),
      ];
      return categories;
    } catch (error) {
      console.error("Error fetching categories:", error);
      throw error;
    }
  },

  // Get categories with counts and icons
  getCategoriesWithDetails: async () => {
    try {
      const { products } = await productApi.getAllProducts();

      // Category icons mapping
      const categoryIcons = {
        Smartphones: "📱",
        Audio: "🎧",
        Laptops: "💻",
        Electronics: "📺",
        Gaming: "🎮",
        Cameras: "📸",
        Accessories: "🖱️",
        default: "📦",
      };

      // Count products per category and create category objects
      const categoryCounts = {};
      products.forEach((product) => {
        categoryCounts[product.category] =
          (categoryCounts[product.category] || 0) + 1;
      });

      const categoryData = Object.entries(categoryCounts)
        .filter(([category]) => category !== "All")
        .map(([name, count]) => ({
          id: name.toLowerCase().replace(/\s+/g, "-"),
          name,
          count,
          icon: categoryIcons[name] || categoryIcons.default,
        }));

      return categoryData;
    } catch (error) {
      console.error("Error fetching categories with details:", error);
      throw error;
    }
  },

  // Get featured products (assuming isNew or sale items are featured)
  getFeaturedProducts: async () => {
    try {
      const { products } = await productApi.getAllProducts();
      return products.filter((product) => product.isNew || product.sale);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      throw error;
    }
  },

  // Get new products
  getNewProducts: async () => {
    try {
      const { products } = await productApi.getAllProducts();
      return products.filter((product) => product.isNew);
    } catch (error) {
      console.error("Error fetching new products:", error);
      throw error;
    }
  },

  // Get products on sale
  getSaleProducts: async () => {
    try {
      const { products } = await productApi.getAllProducts();
      return products.filter((product) => product.sale);
    } catch (error) {
      console.error("Error fetching sale products:", error);
      throw error;
    }
  },

  // Get products by category
  getProductsByCategory: async (category) => {
    try {
      const { products } = await productApi.getAllProducts();
      if (category === "All") {
        return products;
      }
      return products.filter((product) => product.category === category);
    } catch (error) {
      console.error("Error fetching products by category:", error);
      throw error;
    }
  },

  // Search products
  searchProducts: async (searchTerm) => {
    try {
      const { products } = await productApi.getAllProducts();
      if (!searchTerm) return products;

      const term = searchTerm.toLowerCase();
      return products.filter(
        (product) =>
          product.name.toLowerCase().includes(term) ||
          product.description.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term)
      );
    } catch (error) {
      console.error("Error searching products:", error);
      throw error;
    }
  },

  // Clear cache (useful for force refresh)
  clearCache: () => {
    productsCache = null;
    cacheTimestamp = null;
  },
};
