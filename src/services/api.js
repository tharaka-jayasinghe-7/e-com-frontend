// Use proxy in development, direct URL in production
const API_BASE_URL = import.meta.env.DEV
  ? "/api"
  : "https://m9txoctake.execute-api.us-east-1.amazonaws.com/Prod";

// API service for products
export const productApi = {
  // Fetch all products
  getAllProducts: async () => {
    try {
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

      return {
        products: transformedProducts,
        count: data.Count || productsArray.length,
      };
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
};
